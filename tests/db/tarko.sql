-- District challenge rules. Run after setup.sql, speed.sql and tarko.sql.
\set ON_ERROR_STOP on

create or replace function public.t_play(u uuid, d date, s int, at timestamptz default now()) returns void
language sql as $$
  insert into attempts (user_id, day, question_ids, finished_at, score, seconds)
  values (u, d, array[1], at, s, 60);
$$;

create or replace function public.t_user(n int, dist text) returns uuid language plpgsql as $$
declare u uuid := ('20000000-0000-0000-0000-' || lpad(n::text, 12, '0'))::uuid;
begin
  insert into auth.users (id) values (u);
  update profiles set name = 'T' || n, district = dist where id = u;
  return u;
end $$;

do $$
declare
  today date := (now() at time zone 'Asia/Kolkata')::date;
  u uuid[]; i int; r jsonb; c uuid; v jsonb; old uuid;
begin
  for i in 1..6 loop u[i] := t_user(i, 'Angul'); end loop;
  for i in 7..12 loop u[i] := t_user(i, 'Boudh'); end loop;
  u[13] := t_user(13, 'Puri');

  assert create_challenge(u[1], 'Angul', 5)->>'error' = 'SAME';
  assert create_challenge(u[1], 'Boudh', 6)->>'error' = 'DAYS';
  r := create_challenge(u[1], 'Boudh', 5); c := (r->>'id')::uuid; assert c is not null, r::text;
  assert create_challenge(u[7], 'Angul', 7)->>'error' = 'EXISTS', 'the reverse pair is the same challenge';
  assert create_challenge(u[1], 'Puri', 5)->>'id' is not null;
  assert create_challenge(u[1], 'Koraput', 5)->>'error' = 'LIMIT';

  -- Finished before the challenge began: does not count.
  perform t_play(u[6], today, 25, now() - interval '1 hour');
  for i in 1..5 loop perform t_play(u[i], today, 20); end loop;
  for i in 7..10 loop perform t_play(u[i], today, 10); end loop;
  perform t_play(u[13], today, 25); -- an outsider
  v := challenge_board(c);
  assert (v->'sides'->0->>'players')::int = 5 and (v->'sides'->0->>'average')::numeric = 20, v::text;
  assert (v->'sides'->1->>'players')::int = 4, v::text;
  assert (v->'top'->>'score')::int = 20 and (v->'top'->>'streak')::int = 1, v::text;
  assert (select district from attempts where user_id = u[1]) = 'Angul';

  assert (v->'creator'->>'streak')::int = 1, v::text;

  -- Changing district later does not move a finished score, and a switcher cannot play both sides.
  update profiles set district = 'Boudh' where id = u[1];
  assert (challenge_board(c)->'sides'->0->>'players')::int = 5;
  update profiles set blocked = true where id = u[2];
  assert (challenge_board(c)->'sides'->0->>'players')::int = 4, 'blocked players drop out';
  update profiles set blocked = false where id = u[2];

  -- An ended challenge: 6 days ago to 2 days ago, played by switching sides.
  insert into challenges (challenger, opponent, days, starts_on, ends_on, created_by, created_at)
    values ('Cuttack', 'Ganjam', 5, today - 6, today - 2, u[13], now() - interval '7 days') returning id into old;
  for i in 1..5 loop
    update profiles set district = 'Cuttack' where id = u[i];
    perform t_play(u[i], today - 4, 20, ((today - 4)::timestamp + interval '10 hours') at time zone 'Asia/Kolkata');
  end loop;
  for i in 7..11 loop
    update profiles set district = 'Ganjam' where id = u[i];
    perform t_play(u[i], today - 4, 12, ((today - 4)::timestamp + interval '10 hours') at time zone 'Asia/Kolkata');
  end loop;
  -- u1 now switches to Ganjam and scores 25: ignored, because u1 already played for Cuttack.
  update profiles set district = 'Ganjam' where id = u[1];
  perform t_play(u[1], today - 3, 25, ((today - 3)::timestamp + interval '10 hours') at time zone 'Asia/Kolkata');
  -- Finished a day late: ignored.
  perform t_play(u[2], today - 5, 25, ((today - 3)::timestamp) at time zone 'Asia/Kolkata');
  v := challenge_board(old);
  assert (v->>'final')::boolean and v->>'outcome' = 'won' and v->>'winner' = 'Cuttack', v::text;
  assert (v->'sides'->0->>'average')::numeric = 20 and (v->'sides'->1->>'average')::numeric = 12, v::text;

  -- The result stays frozen.
  update attempts set score = 0 where district = 'Cuttack';
  assert (challenge_board(old)->'sides'->0->>'average')::numeric = 20;

  -- Fewer than five players on a side: no winner.
  insert into challenges (challenger, opponent, days, starts_on, ends_on, created_at)
    values ('Jajpur', 'Nuapada', 5, today - 20, today - 16, now() - interval '21 days') returning id into old;
  assert challenge_board(old)->>'outcome' = 'short' and challenge_board(old)->>'winner' is null;

  r := result_card((select id from attempts where user_id = u[3] and day = today));
  assert r->>'name' = 'T3' and (r->>'score')::int = 20 and (r->>'streak')::int = 1, r::text;
  assert jsonb_array_length(challenge_board()->'running') = 2;
  assert jsonb_array_length(challenge_board()->'ended') = 2;

  delete from auth.users where id = u[1];
  assert challenge_board(c)->>'creator' is null, 'a deleted account leaves no name';
end $$;

set role anon;
select expect_error('select * from public.challenges', 'permission denied');
select expect_error('select public.challenge_board()', 'permission denied');
select expect_error('select public.create_challenge(gen_random_uuid(), ''Puri'', 5)', 'permission denied');
reset role;
drop function public.t_play(uuid, date, int, timestamptz), public.t_user(int, text);
select 'TARKO SQL OK' as result;
