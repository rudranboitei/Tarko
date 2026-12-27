-- Run once in the Supabase SQL Editor to allow Odia question text. Safe to run again.
alter table public.questions add column if not exists odia jsonb;
