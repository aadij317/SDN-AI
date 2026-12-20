create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  name text not null,
  email text not null,
  company text,
  service text,
  budget text,
  message text not null
);
-- RLS on with no policies: the public anon key cannot read or write.
-- Only the server-side service role key (used by api/contact.js) can insert.
alter table public.enquiries enable row level security;
