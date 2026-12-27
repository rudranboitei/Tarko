-- Run once in the Supabase SQL Editor, after setup.sql. Safe to run again.
create index if not exists answers_question_idx on public.answers (question_id);
create index if not exists questions_status_idx on public.questions (status, used_on);
create index if not exists attempts_questions_idx on public.attempts using gin (question_ids);
create index if not exists profiles_created_idx on public.profiles (created_at desc);

create or replace function public.recalc_scores(p_question bigint) returns void
language sql security definer set search_path = public as $$
  update attempts a set score =
    (select count(*) from answers s join questions q on q.id = s.question_id
     where s.attempt_id = a.id and s.correct and q.status = 'approved')
  where a.finished_at is not null and a.question_ids @> array[p_question];
$$;

-- Everything the quiz screen needs, in one round trip.
create or replace function public.play_state(p_attempt uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a attempts; n jsonb; total int; done int; score int;
begin
  perform finish_if_complete(p_attempt);
  select * into a from attempts where id = p_attempt;
  select count(*), count(s.question_id), count(*) filter (where s.correct)
    into total, done, score
    from questions q left join answers s on s.attempt_id = a.id and s.question_id = q.id
    where q.id = any (a.question_ids) and q.status = 'approved';
  if a.finished_at is null then
    select to_jsonb(q) into n from unnest(a.question_ids) with ordinality u(qid, o)
      join questions q on q.id = u.qid and q.status = 'approved'
      where not exists (select 1 from answers s where s.attempt_id = a.id and s.question_id = q.id)
      order by u.o limit 1;
  end if;
  return jsonb_build_object('attemptId', a.id, 'total', total, 'index', done, 'score', score,
    'finished', a.finished_at is not null, 'next', n);
end $$;

-- Block check, rate limit, answer and next question in one call.
create or replace function public.play_answer(p_attempt uuid, p_user uuid, p_question bigint, p_choice text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare r jsonb; q jsonb;
begin
  if not exists (select 1 from profiles where id = p_user and not blocked) then
    return jsonb_build_object('error', 'BLOCKED');
  end if;
  if not hit_rate_limit('answer:' || p_user, 60, 60) then
    return jsonb_build_object('error', 'RATE_LIMIT');
  end if;
  r := submit_answer(p_attempt, p_user, p_question, p_choice);
  select to_jsonb(x) into q from questions x where x.id = p_question;
  return jsonb_build_object('correct', r->'correct', 'row', q, 'state', play_state(p_attempt));
end $$;

revoke execute on function public.play_state(uuid), public.play_answer(uuid, uuid, bigint, text)
  from public, anon, authenticated;
grant execute on function public.play_state(uuid), public.play_answer(uuid, uuid, bigint, text) to service_role;
