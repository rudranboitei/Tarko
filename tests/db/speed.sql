-- rules.sql leaves question 1 hidden after its report test; restore it first.
update questions set status = 'approved' where id = 1;
do $$
declare u uuid := gen_random_uuid(); a uuid; r jsonb;
begin
  insert into auth.users (id) values (u);
  insert into attempts (user_id, day, question_ids) values (u, current_date, array[1,2]) returning id into a;
  r := play_state(a); assert (r->>'total')::int = 2 and r->'next'->>'id' = '1', r::text;
  r := play_answer(a, u, 1, 'Bhubaneswar'); assert (r->>'correct')::bool and r->'state'->'next'->>'id' = '2', r::text;
  r := play_answer(a, u, 2, 'Puri'); assert not (r->>'correct')::bool and (r->'state'->>'finished')::bool and (r->'state'->>'score')::int = 1, r::text;
  update profiles set blocked = true where id = u;
  assert play_answer(a, u, 2, 'Puri')->>'error' = 'BLOCKED';
  raise notice 'SPEED SQL OK';
end $$;
