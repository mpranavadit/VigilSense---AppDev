# Ward Digital Twin — ingestion server

Small Express API that the per-bed / per-room / per-ward hardware nodes
(Arduino Uno Q + QRB2210) POST their computed readings to. It holds the
Supabase **service-role** key so that key never has to live on a device —
devices only ever know a shared `DEVICE_API_KEY`, which is far cheaper to
rotate if a unit is lost or compromised.

The Expo app never talks to this server. It reads `patient_nodes`,
`environmental_nodes`, and `workflow_nodes` directly via Supabase realtime
using the public anon key (read-only).

## Setup

```bash
cd server
npm install
cp .env.example .env
```

Fill in:
- `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` — Project Settings → API
- `DEVICE_API_KEY` — any long random string; give it to every node for now

```bash
npm run dev
```

## Endpoints

All ingestion endpoints require header `x-device-key: <DEVICE_API_KEY>`.

### `POST /api/patient-nodes`
Upserts on `bed_id`.
```json
{
  "ward_id": "WARD-3B",
  "bed_id": "BED-101",
  "patient_alias": "Patient Alpha",
  "hrv_suppression_index": 0.15,
  "spo2_percentage": 98,
  "heart_rate_bpm": 72,
  "anomaly_score": 12
}
```

### `POST /api/environmental-nodes`
Upserts on `room_id`.
```json
{
  "ward_id": "WARD-3B",
  "room_id": "ROOM-302",
  "temperature_c": 24.8,
  "relative_humidity": 68.5,
  "air_quality_index": 85,
  "pathogen_survival_risk": 72
}
```

### `POST /api/workflow-nodes`
Upserts on `ward_id` (one row per ward).
```json
{
  "ward_id": "WARD-3B",
  "aggregate_motion_density": 28.4,
  "call_bell_latency_sec": 195,
  "staff_fatigue_index": 68
}
```

### `POST /api/fatigue-readings`
Appends one processed staff fatigue reading. The associated signed-in Supabase
user's UUID must be supplied as `user_id`. `eda_microsiemens` is the GSR/EDA
sensor's **calibrated skin-conductance value in µS**, not raw ADC counts. The
sensor or gateway is responsible for calibration and converting its output to
microsiemens before posting.

```json
{
  "user_id": "00000000-0000-4000-8000-000000000000",
  "recorded_at": "2026-12-19T14:32:00Z",
  "hrv_rmssd_ms": 54.2,
  "hrv_baseline_pct": -4.5,
  "eda_microsiemens": 4.82,
  "motion_variability": "normal",
  "status": "normal"
}
```

`recorded_at` is optional; when omitted, Supabase uses the insert time. GSR/EDA
changes can be associated with sweat-gland activity and arousal, but should be
interpreted over time against a personal baseline and context—not as a
standalone stress or fatigue diagnosis.

`GET /health` — plain liveness check, no auth.

## About the schema's RLS policies

`supabase/schema.sql` currently grants the **anon** key `INSERT`/`UPDATE` on
all three tables (`USING (true)` / `WITH CHECK (true)`). That was fine while
devices wrote straight to Supabase, but now that this server is the only
writer, it's worth tightening those policies to anon **read-only** — writes
go through `supabaseAdmin` here, which uses the service-role key and bypasses
RLS entirely, so removing the anon write policies costs nothing functionally
and closes off public write access to patient data:

```sql
DROP POLICY "Allow anon insert patient_nodes" ON public.patient_nodes;
DROP POLICY "Allow anon update patient_nodes" ON public.patient_nodes;
DROP POLICY "Allow anon insert environmental_nodes" ON public.environmental_nodes;
DROP POLICY "Allow anon update environmental_nodes" ON public.environmental_nodes;
DROP POLICY "Allow anon insert workflow_nodes" ON public.workflow_nodes;
DROP POLICY "Allow anon update workflow_nodes" ON public.workflow_nodes;
```
