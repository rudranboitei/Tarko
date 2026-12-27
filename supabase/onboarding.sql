-- Onboarding details, reports, district scores and replay protection.
-- Run in the Supabase SQL Editor after timer.sql, BEFORE deploying this code. Safe to run again.
-- If you ever run setup.sql again, run this file again after it.

alter table public.profiles add column if not exists age smallint check (age between 10 and 100);
alter table public.profiles add column if not exists gender text check (gender in ('male','female'));

-- Questions a signed-in player answered in practice, so they may report them.
create table if not exists public.practice_answers (
  user_id uuid not null references public.profiles (id) on delete cascade,
  question_id bigint not null references public.questions (id) on delete cascade,
  primary key (user_id, question_id)
);

-- Who has played each day, as a hash of the email. Stays after an account is deleted.
create table if not exists public.played_days (
  day date not null,
  player text not null,
  user_id uuid not null,
  primary key (day, player)
);

alter table public.practice_answers enable row level security;
alter table public.played_days enable row level security;
revoke all on public.practice_answers, public.played_days from anon, authenticated;
grant all on public.practice_answers, public.played_days to service_role;

create or replace function public.guard_replay() returns trigger
language plpgsql security definer set search_path = public as $$
declare mail text; h text; owner uuid;
begin
  select lower(email) into mail from auth.users where id = new.user_id;
  if coalesce(mail, '') = '' then return new; end if;
  h := encode(sha256(convert_to(mail, 'UTF8')), 'hex');
  insert into played_days (day, player, user_id) values (new.day, h, new.user_id) on conflict do nothing;
  select user_id into owner from played_days where day = new.day and player = h;
  if owner <> new.user_id then raise exception 'ALREADY_PLAYED'; end if;
  return new;
end $$;
drop trigger if exists attempts_guard_replay on public.attempts;
create trigger attempts_guard_replay before insert on public.attempts
  for each row execute function public.guard_replay();

insert into public.played_days (day, player, user_id)
select a.day, encode(sha256(convert_to(lower(u.email), 'UTF8')), 'hex'), a.user_id
from public.attempts a join auth.users u on u.id = a.user_id
where coalesce(u.email, '') <> ''
on conflict do nothing;

-- A report only goes to the admin. It never hides a question, and needs an answer first.
create or replace function public.report_question(p_question bigint, p_user uuid) returns integer
language plpgsql security definer set search_path = public as $$
declare total integer;
begin
  if not exists (select 1 from answers s join attempts a on a.id = s.attempt_id
                 where a.user_id = p_user and s.question_id = p_question)
     and not exists (select 1 from practice_answers where user_id = p_user and question_id = p_question) then
    raise exception 'NOT_ANSWERED';
  end if;
  insert into reports (kind, question_id, reporter) values ('question', p_question, p_user)
    on conflict do nothing;
  select count(distinct reporter) into total from reports where kind = 'question' and question_id = p_question;
  return total;
end $$;

-- Scores stay with the district they were earned for (attempts.district), not the player's current one.
create or replace function public.leaderboard(p_from date, p_to date, p_district text, p_me uuid, p_limit integer)
returns table (rank bigint, user_id uuid, name text, district text, photo_path text, score bigint, seconds bigint)
language sql security definer set search_path = public as $$
  with totals as (
    select a.user_id, sum(a.score)::bigint score, sum(a.seconds)::bigint seconds
    from attempts a where a.day between p_from and p_to and a.finished_at is not null
      and (p_district is null or a.district = p_district)
    group by a.user_id
  ), ranked as (
    select rank() over (order by t.score desc, t.seconds asc) as rank,
      p.id as user_id, p.name, coalesce(p_district, p.district) as district, p.photo_path, t.score, t.seconds
    from totals t join profiles p on p.id = t.user_id
    where not p.blocked
  )
  select * from ranked r where r.rank <= p_limit or r.user_id = p_me order by r.rank, r.user_id;
$$;

create or replace function public.district_battle(p_from date, p_to date)
returns table (district text, players bigint, average numeric)
language sql security definer set search_path = public as $$
  select a.district, count(distinct a.user_id), round(avg(a.score), 1)
  from attempts a join profiles p on p.id = a.user_id
  where a.day between p_from and p_to and a.finished_at is not null
    and not p.blocked and a.district is not null
  group by a.district order by 3 desc, 2 desc, 1;
$$;

revoke execute on function public.guard_replay() from public, anon, authenticated;
