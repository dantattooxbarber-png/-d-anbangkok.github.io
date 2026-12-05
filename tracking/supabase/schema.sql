create table if not exists public.events (
  id bigint generated always as identity primary key,
  event text not null check (event in ('page_view','service_interest','whatsapp_click','line_click','phone_click','directions_click','instagram_click','generate_lead')),
  service text not null default '',
  page_path text not null default '/',
  session_id text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists events_created_at_idx on public.events (created_at);
create index if not exists events_event_created_at_idx on public.events (event, created_at);

alter table public.events enable row level security;
-- No anon/authenticated policies: only the Edge Function's server-side service role accesses this table.
