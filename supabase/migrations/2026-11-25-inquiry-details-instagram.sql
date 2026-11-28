-- ===========================================================================
-- Tailored Taste — inquiry details for the redesigned form, and a place to
-- keep the self-refreshing Instagram token.
-- Additive. Idempotent: safe to run more than once.
-- Run this in the Supabase SQL Editor BEFORE deploying the redesign: the
-- contact route writes the new columns, and an insert against the old table
-- would fail (the inquiry would still be emailed, but not saved).
-- ===========================================================================

-- The form now asks where, and tailors "when" to the service:
--   event_date  a party date, a retreat's first day, or a free-text answer
--   end_date    a retreat's last day
--   frequency   how often, for weekly cooking and meal prep
alter table public.inquiries add column if not exists location  text;
alter table public.inquiries add column if not exists end_date  text;
alter table public.inquiries add column if not exists frequency text;

-- The note about the food or occasion is optional now.
alter table public.inquiries alter column message drop not null;

-- Long-lived third-party tokens the server refreshes on its own. Today that
-- is one row, key = 'instagram'. RLS on with zero policies, like every other
-- table: reachable only with the service-role key.
create table if not exists public.integration_tokens (
  key        text primary key,
  value      text not null,
  updated_at timestamptz not null default now()
);

alter table public.integration_tokens enable row level security;
