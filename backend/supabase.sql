-- Run this once in Supabase: SQL Editor -> New query -> paste -> Run
create table if not exists public.messages (
  id         bigint generated always as identity primary key,
  name       text not null,
  email      text not null,
  project    text,
  message    text not null,
  created_at timestamptz not null default now()
);

-- Lock the table: nobody can read/write from the browser.
-- Only your Vercel backend (service_role key) can insert.
alter table public.messages enable row level security;
