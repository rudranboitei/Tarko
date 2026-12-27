-- TARKO: district challenges and share cards.
-- Run once in the Supabase SQL Editor, after setup.sql and speed.sql. Safe to run again.

-- The district a finished attempt counts for, fixed at the moment it finishes.
alter table public.attempts add column if not exists district text;

create or replace function public.stamp_district() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.finished_at is not null and new.district is null then
    select p.district into new.district from profiles p where p.id = new.user_id;
  end if;
  return new;
end $$;
drop trigger if exists attempts_stamp_district on public.attempts;
create trigger attempts_stamp_district before insert or update of finished_at on public.attempts
  for each row execute function public.stamp_district();

-- Attempts finished before this migration take the player's current district.
update public.attempts a set district = p.district
from public.profiles p
where p.id = a.user_id and a.district is null and a.finished_at is not null and p.district is not null;

create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  challenger text not null,
  opponent text not null,
  days smallint not null check (days in (5, 7)),
  starts_on date not null,
  ends_on date not null,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  finalized_at timestamptz,
  result jsonb, -- frozen standings; holds ids, never names
  check (challenger <> opponent),
  check (ends_on = starts_on + days - 1)
);
alter table public.challenges enable row level security;
revoke all on public.challenges from anon, authenticated;
grant all on public.challenges to service_role;

-- Only one open challenge for a pair of districts, whichever side started it.
create unique index if not exists challenges_open_pair on public.challenges
  (least(challenger, opponent), greatest(challenger, opponent)) where finalized_at is null;
create index if not exists challenges_open_idx on public.challenges (ends_on) where finalized_at is null;
create index if not exists challenges_done_idx on public.challenges (ends_on desc) where finalized_at is not null;
create index if not exists challenges_creator_idx on public.challenges (created_by, created_at);
create index if not exists attempts_district_day_idx on public.attempts (district, day)
  include (user_id, score, seconds, finished_at) where finished_at is not null;
create index if not exists reports_question_idx on public.reports (question_id) where question_id is not null;

-- Consecutive days played, ending on p_day.
create or replace function public.streak_on(p_user uuid, p_day date) returns integer
language sql stable security definer set search_path = public as $$
  with d as (
    select day, day - (row_number() over (order by day))::int as grp
    from attempts where user_id = p_user and finished_at is not null and day <= p_day
  )
  select count(*)::int from d where grp = (select grp from d where day = p_day);
$$;

-- Live standings. A player counts once per day, for one side only (the first one they played for),
-- only for attempts finished after the challenge began and within 30 minutes of that day ending.
create or replace function public.challenge_stats(p_id uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  with c as (select * from challenges where id = p_id),
  played as (
    select a.user_id, a.score, a.seconds, a.day, a.district,
      first_value(a.district) over (partition by a.user_id order by a.day) as home
    from c
    join attempts a on a.district in (c.challenger, c.opponent)
      and a.day between c.starts_on and c.ends_on
      and a.finished_at >= c.created_at
      and a.finished_at < ((a.day + 1)::timestamp at time zone 'Asia/Kolkata') + interval '30 minutes'
    join profiles p on p.id = a.user_id and not p.blocked
  ),
  mine as (select * from played where district = home),
  side as (
    select d.n, d.district, count(distinct m.user_id)::int as players, coalesce(round(avg(m.score), 2), 0) as average
    from c
    cross join lateral (values (1, c.challenger), (2, c.opponent)) d (n, district)
    left join mine m on m.district = d.district
    group by d.n, d.district
  ),
  best as (
    select user_id, district, score, seconds, day from mine order by score desc, seconds, day, user_id limit 1
  )
  select jsonb_build_object(
    'sides', (select jsonb_agg(jsonb_build_object('district', district, 'players', players, 'average', average) order by n) from side),
    'top', (select jsonb_build_object('userId', user_id, 'district', district, 'score', score,
              'streak', streak_on(user_id, day)) from best));
$$;

-- Freezes ended challenges. Both sides need 5 players, otherwise there is no winner.
create or replace function public.finalize_challenges() returns void
language sql security definer set search_path = public as $$
  update challenges c set finalized_at = now(), result = (
    select s.stats || jsonb_build_object(
      'outcome', case
        when (s.stats->'sides'->0->>'players')::int < 5 or (s.stats->'sides'->1->>'players')::int < 5 then 'short'
        when (s.stats->'sides'->0->>'average')::numeric = (s.stats->'sides'->1->>'average')::numeric then 'draw'
        else 'won' end,
      'winner', case
        when (s.stats->'sides'->0->>'players')::int < 5 or (s.stats->'sides'->1->>'players')::int < 5 then null
        when (s.stats->'sides'->0->>'average')::numeric > (s.stats->'sides'->1->>'average')::numeric then c.challenger
        when (s.stats->'sides'->0->>'average')::numeric < (s.stats->'sides'->1->>'average')::numeric then c.opponent
        end)
    from (select challenge_stats(c.id) as stats) s)
  where c.finalized_at is null
    and now() >= ((c.ends_on + 1)::timestamp at time zone 'Asia/Kolkata') + interval '30 minutes';
$$;

-- One challenge with names filled in at read time, so a deleted account leaves no name behind.
create or replace function public.challenge_view(c public.challenges) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare s jsonb; top jsonb; creator jsonb;
begin
  s := case when c.finalized_at is null then challenge_stats(c.id) else c.result end;
  select (s->'top') || jsonb_build_object('name', coalesce(p.name, 'Player')) into top
    from profiles p where p.id = (s->'top'->>'userId')::uuid and not p.blocked;
  select jsonb_build_object('name', coalesce(p.name, 'Player'), 'district', coalesce(a.district, p.district),
      'score', a.score, 'streak', case when a.day >= (now() at time zone 'Asia/Kolkata')::date - 1 then streak_on(p.id, a.day) else 0 end)
    into creator
    from profiles p
    left join lateral (
      select x.day, x.score, x.district from attempts x
      where x.user_id = p.id and x.finished_at is not null order by x.day desc limit 1) a on true
    where p.id = c.created_by and not p.blocked;
  return jsonb_build_object('id', c.id, 'challenger', c.challenger, 'opponent', c.opponent, 'days', c.days,
    'startsOn', c.starts_on, 'endsOn', c.ends_on, 'final', c.finalized_at is not null,
    'sides', s->'sides', 'outcome', s->>'outcome', 'winner', s->>'winner', 'top', top, 'creator', creator);
end $$;

-- Everything the challenge pages need, in one round trip.
create or replace function public.challenge_board(p_id uuid default null) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  perform finalize_challenges();
  if p_id is not null then
    return (select challenge_view(c) from challenges c where c.id = p_id);
  end if;
  return jsonb_build_object(
    'running', coalesce((select jsonb_agg(challenge_view(c) order by c.ends_on, c.created_at desc)
      from challenges c where c.finalized_at is null), '[]'::jsonb),
    'ended', coalesce((select jsonb_agg(challenge_view(c) order by c.ends_on desc, c.created_at desc)
      from (select * from challenges where finalized_at is not null order by ends_on desc, created_at desc limit 12) c), '[]'::jsonb));
end $$;

-- A player starts a challenge for their own district. It begins today (India time).
create or replace function public.create_challenge(p_user uuid, p_opponent text, p_days integer) returns jsonb
language plpgsql security definer set search_path = public as $$
declare me profiles; today date := (now() at time zone 'Asia/Kolkata')::date; made uuid;
begin
  select * into me from profiles where id = p_user for update; -- serialises one player's requests
  if not found or me.blocked then return jsonb_build_object('error', 'BLOCKED'); end if;
  if me.name is null or me.district is null then return jsonb_build_object('error', 'PROFILE'); end if;
  if me.district = p_opponent then return jsonb_build_object('error', 'SAME'); end if;
  if p_days not in (5, 7) then return jsonb_build_object('error', 'DAYS'); end if;
  perform finalize_challenges();
  select id into made from challenges where finalized_at is null
    and least(challenger, opponent) = least(me.district, p_opponent)
    and greatest(challenger, opponent) = greatest(me.district, p_opponent);
  if made is not null then return jsonb_build_object('error', 'EXISTS', 'id', made); end if;
  if (select count(*) from challenges where created_by = p_user and created_at > now() - interval '24 hours') >= 2 then
    return jsonb_build_object('error', 'LIMIT');
  end if;
  insert into challenges (challenger, opponent, days, starts_on, ends_on, created_by)
    values (me.district, p_opponent, p_days, today, today + p_days - 1, p_user)
    on conflict do nothing returning id into made;
  if made is null then return jsonb_build_object('error', 'BUSY'); end if;
  return jsonb_build_object('id', made);
end $$;

-- A finished daily attempt with rank and streak, for result pages and share cards.
create or replace function public.result_card(p_id uuid) returns jsonb
language sql stable security definer set search_path = public as $$
  select jsonb_build_object(
    'id', a.id, 'userId', p.id, 'name', coalesce(p.name, 'Player'), 'district', coalesce(a.district, p.district, ''),
    'day', a.day, 'score', a.score, 'seconds', a.seconds, 'streak', streak_on(p.id, a.day),
    'total', (select count(*) from answers s join questions q on q.id = s.question_id
              where s.attempt_id = a.id and q.status = 'approved'),
    'rank', 1 + (select count(*) from attempts b join profiles o on o.id = b.user_id and not o.blocked
                 where b.day = a.day and b.finished_at is not null
                   and (b.score > a.score or (b.score = a.score and b.seconds < a.seconds))))
  from attempts a join profiles p on p.id = a.user_id and not p.blocked
  where a.id = p_id and a.finished_at is not null;
$$;

revoke execute on function public.stamp_district(), public.streak_on(uuid, date), public.challenge_stats(uuid),
  public.finalize_challenges(), public.challenge_view(public.challenges), public.challenge_board(uuid),
  public.create_challenge(uuid, text, integer), public.result_card(uuid)
  from public, anon, authenticated;
grant execute on function public.streak_on(uuid, date), public.challenge_stats(uuid), public.finalize_challenges(),
  public.challenge_view(public.challenges), public.challenge_board(uuid),
  public.create_challenge(uuid, text, integer), public.result_card(uuid) to service_role;
