-- Run in the Supabase SQL editor for your project

create table if not exists public.fatigue_readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  recorded_at timestamptz not null default now(),
  hrv_rmssd_ms numeric not null,
  hrv_baseline_pct numeric not null,       -- e.g. -22 means 22% below personal baseline
  eda_microsiemens numeric not null,
  motion_variability text not null check (motion_variability in ('low','normal','high')),
  status text not null check (status in ('normal','elevated','alert'))
);

create index if not exists fatigue_readings_user_time_idx
  on public.fatigue_readings (user_id, recorded_at desc);

-- Row Level Security: each clinician can only ever see their own readings
alter table public.fatigue_readings enable row level security;

create policy "Users can read their own readings"
  on public.fatigue_readings for select
  using (auth.uid() = user_id);

create policy "Users can insert their own readings"
  on public.fatigue_readings for insert
  with check (auth.uid() = user_id);

-- Enable realtime for the live "consider a break" push to the app
alter publication supabase_realtime add table public.fatigue_readings;

create table if not exists public.alert_events (
  id uuid primary key default gen_random_uuid(),
  ward_id text not null,
  title text not null,
  message text not null,
  severity text not null check (severity in ('normal','elevated','alert')),
  source text not null,
  patient_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists alert_events_ward_time_idx
  on public.alert_events (ward_id, created_at desc);

alter table public.alert_events enable row level security;

create policy "Ward alerts are readable by authenticated clinicians"
  on public.alert_events for select
  using (auth.role() = 'authenticated');

create policy "Ward alerts can be inserted by authenticated clinicians"
  on public.alert_events for insert
  with check (auth.role() = 'authenticated');
