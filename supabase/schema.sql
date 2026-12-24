-- Run in Supabase Dashboard > SQL Editor.
-- Tables used by the fatigue dashboard and /api/* node endpoints.

create table if not exists public.fatigue_readings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  recorded_at timestamptz not null default now(),
  hrv_rmssd_ms numeric not null check (hrv_rmssd_ms >= 0),
  hrv_baseline_pct numeric not null,
  eda_microsiemens numeric not null check (eda_microsiemens >= 0),
  motion_variability text not null check (motion_variability in ('low', 'normal', 'high')),
  status text not null check (status in ('normal', 'elevated', 'alert'))
);

comment on column public.fatigue_readings.eda_microsiemens is
  'Calibrated GSR/EDA skin conductance value in microsiemens (µS); not raw sensor ADC counts.';

create index if not exists fatigue_readings_user_time_idx
  on public.fatigue_readings (user_id, recorded_at desc);

alter table public.fatigue_readings enable row level security;
drop policy if exists "Users can read their own readings" on public.fatigue_readings;
create policy "Users can read their own readings"
  on public.fatigue_readings for select to authenticated
  using (auth.uid() = user_id);
drop policy if exists "Users can insert their own readings" on public.fatigue_readings;
create policy "Users can insert their own readings"
  on public.fatigue_readings for insert to authenticated
  with check (auth.uid() = user_id);
grant select, insert on public.fatigue_readings to authenticated;

-- One current patient-node record per bed (the API upserts on bed_id).
create table if not exists public.patient_nodes (
  id uuid primary key default gen_random_uuid(),
  ward_id text not null,
  bed_id text not null unique,
  patient_alias text not null,
  hrv_suppression_index numeric not null check (hrv_suppression_index between 0 and 1),
  spo2_percentage integer not null check (spo2_percentage between 0 and 100),
  heart_rate_bpm integer not null check (heart_rate_bpm between 0 and 250),
  anomaly_score integer not null check (anomaly_score between 0 and 100),
  updated_at timestamptz not null default now()
);

create index if not exists patient_nodes_ward_idx
  on public.patient_nodes (ward_id);

-- One current workflow-node record per ward (the API upserts on ward_id).
create table if not exists public.workflow_nodes (
  id uuid primary key default gen_random_uuid(),
  ward_id text not null unique,
  aggregate_motion_density numeric not null check (aggregate_motion_density >= 0),
  call_bell_latency_sec integer not null check (call_bell_latency_sec >= 0),
  staff_fatigue_index integer not null check (staff_fatigue_index between 0 and 100),
  updated_at timestamptz not null default now()
);

-- One current environmental-node record per room (the API upserts on room_id).
create table if not exists public.environmental_nodes (
  id uuid primary key default gen_random_uuid(),
  ward_id text not null,
  room_id text not null unique,
  temperature_c numeric not null,
  relative_humidity numeric not null check (relative_humidity between 0 and 100),
  air_quality_index integer not null check (air_quality_index between 0 and 500),
  pathogen_survival_risk integer not null check (pathogen_survival_risk between 0 and 100),
  updated_at timestamptz not null default now()
);

create index if not exists environmental_nodes_ward_idx
  on public.environmental_nodes (ward_id);

-- These node tables are accessed by the trusted Express API, not directly by the app.
alter table public.patient_nodes enable row level security;
alter table public.workflow_nodes enable row level security;
alter table public.environmental_nodes enable row level security;

-- Authenticated dashboard readers must be assigned to a ward explicitly.
create table if not exists public.ward_memberships (
  user_id uuid not null references auth.users (id) on delete cascade,
  ward_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, ward_id)
);

alter table public.ward_memberships enable row level security;
drop policy if exists "Users can read their own ward memberships"
  on public.ward_memberships;
create policy "Users can read their own ward memberships"
  on public.ward_memberships for select to authenticated
  using (auth.uid() = user_id);
grant select on public.ward_memberships to authenticated;

drop policy if exists "Ward members can read patient nodes" on public.patient_nodes;
create policy "Ward members can read patient nodes"
  on public.patient_nodes for select to authenticated
  using (exists (
    select 1 from public.ward_memberships membership
    where membership.user_id = auth.uid()
      and membership.ward_id = patient_nodes.ward_id
  ));

drop policy if exists "Ward members can read workflow nodes" on public.workflow_nodes;
create policy "Ward members can read workflow nodes"
  on public.workflow_nodes for select to authenticated
  using (exists (
    select 1 from public.ward_memberships membership
    where membership.user_id = auth.uid()
      and membership.ward_id = workflow_nodes.ward_id
  ));

drop policy if exists "Ward members can read environmental nodes" on public.environmental_nodes;
create policy "Ward members can read environmental nodes"
  on public.environmental_nodes for select to authenticated
  using (exists (
    select 1 from public.ward_memberships membership
    where membership.user_id = auth.uid()
      and membership.ward_id = environmental_nodes.ward_id
  ));
grant select on public.patient_nodes, public.workflow_nodes,
  public.environmental_nodes to authenticated;

create table if not exists public.alert_events (
  id uuid primary key default gen_random_uuid(),
  ward_id text not null,
  title text not null,
  message text not null,
  severity text not null check (severity in ('normal', 'elevated', 'alert')),
  source text not null,
  patient_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists alert_events_ward_time_idx
  on public.alert_events (ward_id, created_at desc);

-- Client access is read-only and requires a signed-in Supabase user.
-- The Express API should use a server-side service-role key for writes.
alter table public.alert_events enable row level security;
drop policy if exists "Ward alerts are readable by authenticated clinicians" on public.alert_events;
create policy "Ward alerts are readable by authenticated clinicians"
  on public.alert_events for select to authenticated
  using (exists (
    select 1 from public.ward_memberships membership
    where membership.user_id = auth.uid()
      and membership.ward_id = alert_events.ward_id
  ));
grant select on public.alert_events to authenticated;

-- Node/alert tables are written by the trusted server using service_role.
-- Keep service_role credentials on the server only; never put them in the app.
grant all on public.patient_nodes, public.workflow_nodes,
  public.environmental_nodes, public.alert_events,
  public.ward_memberships to service_role;

-- Publish live rows consumed by the Expo dashboard.
do $$
declare
  table_name text;
begin
  foreach table_name in array array[
    'fatigue_readings',
    'patient_nodes',
    'environmental_nodes',
    'workflow_nodes',
    'alert_events'
  ] loop
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime'
        and schemaname = 'public'
        and tablename = table_name
    ) then
      execute format('alter publication supabase_realtime add table public.%I', table_name);
    end if;
  end loop;
end
$$;
