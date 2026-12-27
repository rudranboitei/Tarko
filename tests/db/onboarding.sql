-- Rules added by supabase/onboarding.sql. Runs after the other checks.
do $$
declare u uuid := gen_random_uuid(); v uuid := gen_random_uuid(); q bigint; st text;
begin
  insert into auth.users (id, email) values (u, 'replay@test.in');
  select id into q from questions where status = 'approved' order by id limit 1;

  begin
    perform report_question(q, u);
    raise exception 'report without answering was accepted';
  exception when others then
    if sqlerrm <> 'NOT_ANSWERED' then raise; end if;
  end;
  insert into practice_answers values (u, q);
  perform report_question(q, u);
  select status into st from questions where id = q;
  assert st = 'approved', 'a report must not hide';

  update profiles set district = 'Puri' where id = u;
  insert into attempts (user_id, day, question_ids) values (u, date '2030-01-01', array[q]);
  update attempts set finished_at = now(), score = 1, seconds = 5 where user_id = u;
  update profiles set district = 'Cuttack' where id = u;
  assert (select district from district_battle(date '2030-01-01', date '2030-01-01')) = 'Puri', 'score moved';
  assert (select count(*) from leaderboard(date '2030-01-01', date '2030-01-01', 'Cuttack', null, 50)) = 0, 'score moved';

  delete from auth.users where id = u;
  insert into auth.users (id, email) values (v, 'Replay@test.in');
  begin
    insert into attempts (user_id, day, question_ids) values (v, date '2030-01-01', array[q]);
    raise exception 'replay was accepted';
  exception when others then
    if sqlerrm <> 'ALREADY_PLAYED' then raise; end if;
  end;
  insert into attempts (user_id, day, question_ids) values (v, date '2030-01-02', array[q]);
  raise notice 'ONBOARDING SQL OK';
end $$;
