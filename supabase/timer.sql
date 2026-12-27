-- 15-SECOND TIMER for the ranked daily quiz. Practice rounds are not timed.
-- Run once in the Supabase SQL Editor, after speed.sql and tarko.sql. Safe to run again.
--
-- The server notes when each question is first shown, so reloading or leaving the page
-- does not give the time back. An answer that arrives too late counts as wrong.

alter table public.attempts add column if not exists asked_question bigint;
alter table public.attempts add column if not exists asked_at timestamptz;

-- Change the time limit here, and only here. 3 extra seconds are allowed for a slow network.
create or replace function public.question_limit() returns integer language sql immutable as $$ select 15 $$;
create or replace function public.question_grace() returns integer language sql immutable as $$ select 3 $$;

-- Marks the current question as missed. The empty choice means "time ran out".
create or replace function public.miss_question(p_attempt uuid, p_question bigint) returns void
language plpgsql security definer set search_path = public as $$
begin
  insert into answers (attempt_id, question_id, choice, correct)
    values (p_attempt, p_question, '', false) on conflict do nothing;
  perform finish_if_complete(p_attempt);
end $$;

-- play_state, plus the clock: starts it for a new question and reports the seconds left.
create or replace function public.timed_state(p_attempt uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
declare a attempts; s jsonb; shown bigint; remaining numeric;
begin
  select * into a from attempts where id = p_attempt for update;

  -- A question whose time ran out while the player was away is closed first.
  if a.finished_at is null
     and a.asked_at < now() - make_interval(secs => question_limit() + question_grace())
     and exists (select 1 from questions q where q.id = a.asked_question and q.status = 'approved') then
    perform miss_question(a.id, a.asked_question);
  end if;

  s := play_state(p_attempt);
  shown := (s->'next'->>'id')::bigint;
  if shown is null then return s; end if;

  if a.asked_question is distinct from shown then
    update attempts set asked_question = shown, asked_at = now() where id = p_attempt;
    remaining := question_limit();
  else
    remaining := greatest(0, question_limit() - extract(epoch from now() - a.asked_at));
  end if;
  return s || jsonb_build_object('secondsLeft', round(remaining, 2), 'limit', question_limit());
end $$;

-- The next question for the player's own unfinished attempt.
create or replace function public.timed_next(p_attempt uuid, p_user uuid) returns jsonb
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from profiles where id = p_user and not blocked) then
    return jsonb_build_object('error', 'BLOCKED');
  end if;
  if not hit_rate_limit('next:' || p_user, 60, 60) then
    return jsonb_build_object('error', 'RATE_LIMIT');
  end if;
  if not exists (select 1 from attempts where id = p_attempt and user_id = p_user) then
    return jsonb_build_object('error', 'ATTEMPT_NOT_FOUND');
  end if;
  return timed_state(p_attempt);
end $$;

-- Like play_answer, but checks the clock. The next question is not sent back:
-- its time must not start while the player is still reading this answer.
create or replace function public.timed_answer(p_attempt uuid, p_user uuid, p_question bigint, p_choice text)
returns jsonb language plpgsql security definer set search_path = public as $$
declare a attempts; q questions; prior answers; r jsonb; late boolean := false; right_answer boolean;
begin
  if not exists (select 1 from profiles where id = p_user and not blocked) then
    return jsonb_build_object('error', 'BLOCKED');
  end if;
  if not hit_rate_limit('answer:' || p_user, 60, 60) then
    return jsonb_build_object('error', 'RATE_LIMIT');
  end if;

  select * into a from attempts where id = p_attempt and user_id = p_user for update;
  if not found then raise exception 'ATTEMPT_NOT_FOUND'; end if;
  select * into q from questions where id = p_question;

  select * into prior from answers where attempt_id = a.id and question_id = p_question;
  if found then
    -- A repeated request gets the same verdict again.
    right_answer := prior.correct;
    late := prior.choice = '';
  else
    if a.finished_at is not null then raise exception 'ATTEMPT_FINISHED'; end if;
    -- Only a question that has actually been shown can be answered.
    if a.asked_question is distinct from p_question or q.status is distinct from 'approved' then
      raise exception 'NOT_CURRENT_QUESTION';
    end if;
    late := p_choice = '' or now() > a.asked_at + make_interval(secs => question_limit() + question_grace());
    if late then
      perform miss_question(a.id, p_question);
      right_answer := false;
    else
      r := submit_answer(p_attempt, p_user, p_question, p_choice);
      right_answer := (r->>'correct')::boolean;
    end if;
  end if;

  return jsonb_build_object('correct', right_answer, 'timedOut', late, 'row', to_jsonb(q),
    'state', play_state(p_attempt) || jsonb_build_object('next', null));
end $$;

revoke execute on function public.miss_question(uuid, bigint), public.timed_state(uuid),
  public.timed_next(uuid, uuid), public.timed_answer(uuid, uuid, bigint, text)
  from public, anon, authenticated;
grant execute on function public.miss_question(uuid, bigint), public.timed_state(uuid),
  public.timed_next(uuid, uuid), public.timed_answer(uuid, uuid, bigint, text),
  public.question_limit(), public.question_grace() to service_role;
