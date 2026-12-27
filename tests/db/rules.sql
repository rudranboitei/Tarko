\set ON_ERROR_STOP on
create or replace function public.expect_error(sql text, wanted text) returns void language plpgsql as $$
begin
  execute sql;
  raise exception 'EXPECTED FAILURE DID NOT HAPPEN: %', sql;
exception when others then
  if sqlerrm not like '%' || wanted || '%' then raise; end if;
end $$;
grant execute on function public.expect_error(text,text) to anon, authenticated;

insert into auth.users (id) select ('00000000-0000-0000-0000-00000000000' || n)::uuid from generate_series(1,4) n;
update profiles set name = 'Player ' || right(id::text,1), district = case when right(id::text,1) in ('1','2') then 'Puri' else 'Cuttack' end;
insert into attempts (id, user_id, day, question_ids) select ('10000000-0000-0000-0000-00000000000' || n)::uuid,
  ('00000000-0000-0000-0000-00000000000' || n)::uuid, '2026-12-24', array[1,2] from generate_series(1,2) n;

-- A browser (anon or signed-in) cannot read answers, write scores or call functions.
set role anon;
select expect_error('select answer from public.questions', 'permission denied');
select expect_error('select * from public.profiles', 'permission denied');
set role authenticated;
select set_config('request.jwt.claims', '{"sub":"00000000-0000-0000-0000-000000000001"}', false);
select expect_error('select answer from public.questions', 'permission denied');
select expect_error('update public.attempts set score = 99', 'permission denied');
select expect_error('insert into public.answers values (gen_random_uuid(),1,''x'',true)', 'permission denied');
select expect_error('update public.profiles set blocked = false', 'permission denied');
select expect_error('select public.submit_answer(gen_random_uuid(), gen_random_uuid(), 1, ''x'')', 'permission denied');
select expect_error('select * from public.leaderboard(''2026-01-01'',''2027-01-01'',null,null,5)', 'permission denied');
do $$ begin assert (select count(*) from public.profiles) = 1, 'sees only own profile'; end $$;
reset role;

select expect_error($q$select submit_answer('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000002',1,'Bhubaneswar')$q$, 'ATTEMPT_NOT_FOUND');
select expect_error($q$select submit_answer('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001',2,'Konark')$q$, 'NOT_CURRENT_QUESTION');
select expect_error($q$select submit_answer('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001',1,'Delhi')$q$, 'BAD_CHOICE');
select submit_answer('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001',1,'Bhubaneswar');
-- Answering again returns the first answer and changes nothing.
do $$ begin assert (submit_answer('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001',1,'Puri')->>'choice') = 'Bhubaneswar'; end $$;
select submit_answer('10000000-0000-0000-0000-000000000001','00000000-0000-0000-0000-000000000001',2,'Konark');
select submit_answer('10000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002',1,'Puri');
select submit_answer('10000000-0000-0000-0000-000000000002','00000000-0000-0000-0000-000000000002',2,'Konark');
do $$ begin
  assert (select score from attempts where id='10000000-0000-0000-0000-000000000001') = 2;
  assert (select score from attempts where id='10000000-0000-0000-0000-000000000002') = 1;
  assert (select user_id from leaderboard('2026-12-24','2026-12-24',null,null,10) limit 1) = '00000000-0000-0000-0000-000000000001';
  assert (select count(*) from leaderboard('2026-12-24','2026-12-24','Cuttack',null,10)) = 0;
  assert (select average from district_battle('2026-12-24','2026-12-24') where district='Puri') = 1.5;
end $$;
select expect_error($q$insert into attempts (user_id, day, question_ids) values ('00000000-0000-0000-0000-000000000001','2026-12-24',array[1])$q$, 'duplicate key');

-- Repeat reports from one user count once; the third user hides the question and scores are recounted.
select report_question(1,'00000000-0000-0000-0000-000000000001');
select report_question(1,'00000000-0000-0000-0000-000000000001');
select report_question(1,'00000000-0000-0000-0000-000000000002');
do $$ begin assert (select status from questions where id=1) = 'approved'; end $$;
select report_question(1,'00000000-0000-0000-0000-000000000003');
do $$ begin
  assert (select status from questions where id=1) = 'hidden';
  assert (select score from attempts where id='10000000-0000-0000-0000-000000000001') = 1;
end $$;

do $$ begin
  assert hit_rate_limit('k',2,60) and hit_rate_limit('k',2,60);
  assert not hit_rate_limit('k',2,60);
  delete from auth.users where id='00000000-0000-0000-0000-000000000001';
  assert (select count(*) from attempts) = 1, 'deleting an account removes its data';
end $$;
select 'DATABASE RULES OK' as result;
