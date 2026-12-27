update questions set status = 'approved' where id in (1, 2, 3);
do $$
declare
  u uuid := gen_random_uuid(); other uuid := gen_random_uuid(); a uuid; r jsonb;
begin
  insert into auth.users (id) values (u), (other);
  insert into attempts (user_id, day, question_ids) values (u, current_date, array[1,2,3]) returning id into a;

  -- Nothing can be answered before it has been shown.
  begin
    perform timed_answer(a, u, 1, 'Bhubaneswar');
    raise exception 'answered an unseen question';
  exception when others then assert sqlerrm like '%NOT_CURRENT_QUESTION%', sqlerrm; end;

  r := timed_state(a);
  assert (r->>'secondsLeft')::numeric = 15 and (r->>'limit')::int = 15, r::text;

  -- Reloading does not give the time back. (now() is fixed inside a transaction, so move the clock.)
  update attempts set asked_at = now() - interval '9 seconds' where id = a;
  r := timed_state(a);
  assert (r->>'secondsLeft')::numeric = 6 and r->'next'->>'id' = '1', r::text;

  -- In time: counted. The next question is not sent with the verdict.
  r := timed_answer(a, u, 1, 'Bhubaneswar');
  assert (r->>'correct')::bool and not (r->>'timedOut')::bool and r->'state'->'next' = 'null'::jsonb, r::text;
  assert (select asked_question from attempts where id = a) = 1, 'clock moved on too early';

  -- Another player cannot fetch or answer this attempt.
  assert timed_next(a, other)->>'error' = 'ATTEMPT_NOT_FOUND';

  -- Reading the explanation costs nothing: the clock for question 2 starts when it is fetched.
  r := timed_next(a, u);
  assert r->'next'->>'id' = '2' and (r->>'secondsLeft')::numeric = 15, r::text;

  -- A correct answer that arrives after limit + grace counts as wrong.
  update attempts set asked_at = now() - interval '19 seconds' where id = a;
  r := timed_answer(a, u, 2, (select answer from questions where id = 2));
  assert not (r->>'correct')::bool and (r->>'timedOut')::bool, r::text;
  assert (select choice from answers where attempt_id = a and question_id = 2) = '';
  r := timed_answer(a, u, 2, (select answer from questions where id = 2));
  assert not (r->>'correct')::bool and (r->>'timedOut')::bool, 'retry changed the verdict';

  -- Leaving on question 3 and returning later closes it and finishes the quiz.
  r := timed_next(a, u);
  update attempts set asked_at = now() - interval '1 hour' where id = a;
  r := timed_state(a);
  assert (r->>'finished')::bool and (r->>'score')::int = 1 and (r->>'index')::int = 3, r::text;

  update profiles set blocked = true where id = u;
  assert timed_answer(a, u, 3, 'x')->>'error' = 'BLOCKED';
  assert timed_next(a, u)->>'error' = 'BLOCKED';
  assert not has_function_privilege('authenticated', 'timed_answer(uuid,uuid,bigint,text)', 'execute');
  assert not has_function_privilege('anon', 'timed_state(uuid)', 'execute');
  raise notice 'TIMER SQL OK';
end $$;
