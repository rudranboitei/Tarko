-- Public profiles: a "hide my profile" switch and each player's best daily rank. Safe to run again.
alter table public.profiles add column if not exists hidden boolean not null default false;

create or replace function public.player_best_rank(p_user uuid) returns bigint
language sql security definer set search_path = public as $$
  with mine as (
    select day from attempts where user_id = p_user and finished_at is not null
  ), ranked as (
    select a.user_id, rank() over (partition by a.day order by a.score desc, a.seconds asc) as rank
    from attempts a join profiles p on p.id = a.user_id
    where a.finished_at is not null and not p.blocked and a.day in (select day from mine)
  )
  select min(rank) from ranked where user_id = p_user;
$$;
revoke execute on function public.player_best_rank(uuid) from public, anon, authenticated;
grant execute on function public.player_best_rank(uuid) to service_role;
