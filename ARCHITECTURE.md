# Application and Supabase Architecture

This document describes the architecture currently represented by this repository. It distinguishes implemented behavior from recommended production changes; it is not a claim that the system has been deployed, security-tested, or clinically validated.

## 1. System context

```mermaid
flowchart LR
  subgraph Clients
    Mobile[Expo / React Native app\nAuth + ward dashboard]
    Devices[Patient / room / ward devices\nor trusted gateway]
  end

  subgraph Supabase[Supabase project]
    Auth[Supabase Auth]
    DB[(Postgres tables + RLS)]
    RT[Supabase Realtime]
  end

  subgraph Ingestion[Express ingestion service]
    API[Device-key protected API\nZod validation]
    Admin[Supabase service-role client]
  end

  Mobile -->|email/password; persisted session| Auth
  Mobile -->|authenticated SELECT requests| DB
  DB --> RT
  RT -->|row-change events| Mobile
  Devices -->|HTTPS JSON + x-device-key| API
  API -->|upsert / insert| Admin
  Admin -->|service role; bypasses RLS| DB
```

**Important boundary:** The mobile app does not call the Express service in the reviewed implementation. It reads from Supabase using the configured public anon/publishable key plus the signed-in user's session. Devices or a gateway submit readings to Express, which writes with the service-role key.

## 2. Repository component map

| Concern | Current implementation |
| --- | --- |
| Expo bootstrap | [index.js](index.js) registers [App.tsx](App.tsx) as the root component. |
| Session gate and fonts | [App.tsx](App.tsx) loads fonts, restores the Supabase session, listens to auth state changes, and chooses login or dashboard. |
| Supabase client | [src/lib/supabase.ts](src/lib/supabase.ts) configures `@supabase/supabase-js`, URL polyfill, and AsyncStorage session persistence. Missing/invalid Expo variables result in a `null` client and a warning. |
| Authentication UI | [src/screens/VigilLoginScreen.tsx](src/screens/VigilLoginScreen.tsx) supports email/password sign-in and account creation. New account metadata includes a name and a `role` value. |
| Active dashboard | [src/screens/WardCommandDashboard.tsx](src/screens/WardCommandDashboard.tsx) loads ward memberships, fetches ward rows, subscribes to database changes, and renders dashboard tabs. |
| Shared row types | [src/server/ward.ts](src/server/ward.ts) and [src/server/fatigue.ts](src/server/fatigue.ts) define TypeScript data shapes consumed by screens and server routes. These are compile-time types, not runtime database guarantees. |
| Database definition | [supabase/schema.sql](supabase/schema.sql) creates the tables, constraints, indexes, RLS policies, grants, and Realtime publication. |
| Ingestion API | Root [server.ts](server.ts) mounts Express routers under `/api/*`, applies shared device-key middleware, and exposes `/health`. |
| Server writers | [src/server](src/server) contains node routes; [src/server/fatigueReadings.ts](src/server/fatigueReadings.ts) and [src/server/supabaseAdmin.ts](src/server/supabaseAdmin.ts) validate and persist incoming data using the service role. |
| Expo configuration | [app.json](app.json); npm scripts and runtime dependencies are in [package.json](package.json). |

Older dashboard/screen files in the repository include sample/static data. The active app path is [index.js](index.js) → [App.tsx](App.tsx) → `VigilLoginScreen` or `WardCommandDashboard`; do not treat mock screens as the active Supabase data path.

## 3. Supabase data model

The checked-in schema is [supabase/schema.sql](supabase/schema.sql). It is a SQL setup script intended to be run in the Supabase SQL Editor; it is not a migration runner, and `CREATE TABLE IF NOT EXISTS` will not reconcile a previously-created table whose columns or constraints differ.

| Table | Stored shape and intended write pattern | Authenticated client access defined in SQL |
| --- | --- | --- |
| `auth.users` | Supabase-managed identities; referenced by user-owned rows. | Managed by Supabase Auth, not created by this schema. |
| `ward_memberships` | `(user_id, ward_id)` composite primary key, `created_at`; user deletion cascades. It assigns staff to one or more wards. | SELECT only for rows where `auth.uid() = user_id`. No authenticated INSERT, UPDATE, or DELETE policy is defined. `ward_id` is text and is not a foreign key to a ward table. |
| `patient_nodes` | Latest row per bed: unique `bed_id`, ward, alias, HRV suppression, SpO2, heart rate, anomaly score, and `updated_at`. Server upserts on `bed_id`. | SELECT when a matching membership exists for the row's ward. No authenticated write policy. |
| `environmental_nodes` | Latest row per room: unique `room_id`, ward, temperature, humidity, air-quality index, pathogen-survival risk, and `updated_at`. Server upserts on `room_id`. | SELECT when a matching membership exists. No authenticated write policy. |
| `workflow_nodes` | Latest aggregate row per ward: unique `ward_id`, motion density, call-bell latency, staff fatigue index, and `updated_at`. Server upserts on `ward_id`. | SELECT when a matching membership exists. No authenticated write policy. |
| `alert_events` | Event history: ward, title/message, severity, source, optional patient ID, and timestamps. Server inserts; there is no deduplication key or retention rule in this schema. | SELECT when a matching membership exists. No authenticated write policy. |
| `fatigue_readings` | Intended append-only user reading: UUID, user UUID, timestamp, HRV RMSSD, HRV baseline percentage, calibrated EDA in µS, motion enum, and status enum. Index supports user/time lookup; deleting the Auth user cascades. | SELECT and INSERT only when `auth.uid() = user_id`. The Express API also inserts using service role, which bypasses RLS. |

The schema enables RLS on all six application tables. Membership checks in node/alert read policies are `EXISTS` checks against `ward_memberships`; the app's client-supplied ward filters are for query selection, not the authorization boundary. Constraints include bounded HR/SpO2/anomaly/HRV-suppression, humidity/AQI/pathogen-risk, nonnegative EDA/HRV RMSSD, and the declared motion/status/severity enums. Not every numeric field has a domain bound (for example `temperature_c` and `hrv_baseline_pct` are unconstrained apart from numeric type). The script grants the authenticated role SELECT on memberships/nodes/alerts and SELECT+INSERT on fatigue readings. It explicitly grants `service_role` broad access to node, alert, and membership tables, but does not include `fatigue_readings` in that explicit GRANT; verify the deployed project's effective SQL privileges for the server-side fatigue insert. A service-role key bypasses RLS but still requires SQL privileges. The script adds the five realtime-read tables (not `ward_memberships`) to `supabase_realtime` if the publication exists. It does not provision membership rows, define a ward catalog, set retention, or provide a comprehensive audit trail.

## 4. Request and data flows

### Staff sign-in and ward dashboard

1. The app creates a Supabase client from `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (see [.env.example](.env.example)). AsyncStorage persists the auth session.
2. `VigilLoginScreen` calls Supabase Auth `signInWithPassword` or `signUp`. Signup submits `full_name` and `role: 'staff'` as user metadata; if email confirmation is required, the UI waits for confirmation before sign-in. Auth session restoration and auth-state events in [App.tsx](App.tsx) select the login or dashboard view.
3. On dashboard mount, `WardCommandDashboard` calls `auth.getUser()`, selects the current user's `ward_memberships`, then fetches `patient_nodes`, `environmental_nodes`, `workflow_nodes`, and `alert_events` for the resulting ward IDs. Alerts are ordered by `created_at` descending. Membership/query errors and an empty membership result currently return early without an explicit dashboard error state.
4. The dashboard subscribes to all row changes on the four ward tables without an explicit ward filter, then merges events into component state by row `id`. The initial SELECTs are ward-filtered and RLS is the database authorization boundary; client-supplied ward filters are not a security boundary by themselves. Verify actual Realtime behavior and cross-ward isolation against the deployed Supabase project.
5. The Staff tab gets the current user, subscribes to `INSERT` events filtered by `user_id`, and separately loads that user's latest reading ordered by `recorded_at`. RLS also restricts SELECT/INSERT to the owner. The active UI reads fatigue rows; it does not submit them directly from the app.
6. Profile fields and two preferences are read from and written to Supabase Auth `user_metadata` through `auth.updateUser`. User metadata is editable by the user and is profile/preferences data, not a trusted authorization source. The `role` metadata value must not be used to grant ward access.

**Configuration fallback:** when the Supabase variables are missing, the client is `null`. The sign-in screen has a development fallback that allows login without Supabase configuration; this only opens the local dashboard UI and does not create an authenticated Supabase session or load Supabase data. Do not treat that fallback as authentication or enable it in a production build.

### Device or gateway ingestion

1. A device/gateway sends JSON to the Express API with `x-device-key: <DEVICE_API_KEY>`.
2. `deviceAuth` compares the presented key against one shared environment variable. Zod schemas validate request bodies before database writes; JSON parsing is enabled by Express. The API also exposes unauthenticated `GET /health`.
3. `POST /api/patient-nodes`, `/api/environmental-nodes`, and `/api/workflow-nodes` upsert current values by `bed_id`, `room_id`, or `ward_id`; the patient/environment schemas default missing `ward_id` to `WARD-3B`. `POST /api/alert-nodes` inserts an alert. `GET /api/alert-nodes` returns every alert row using service role. `POST /api/fatigue-readings` inserts a reading after validating the submitted `user_id` is a UUID, but does not verify that user identity or its association with the device.
4. `supabaseAdmin` writes using `SUPABASE_SERVICE_ROLE_KEY`. This key bypasses RLS and must remain exclusively on the server.
5. Realtime publication events can then reach signed-in clients, subject to the client query and database/RLS behavior.

## 5. Configuration and local development

### Expo client variables

Set in a root `.env` file based on [.env.example](.env.example):

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

These are public client configuration values; access control must come from Supabase Auth and RLS, not from keeping the anon key secret.

### Ingestion service variables

The server expects:

- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `DEVICE_API_KEY`
- Optional `PORT` (defaults to `8787`)

Never use an `EXPO_PUBLIC_` prefix for the service-role or device key and never bundle either into the app. The root [server.ts](server.ts) imports `dotenv/config`. The repository's root [package.json](package.json) currently defines Expo scripts but no dedicated server `dev`/`start` script; the existing README's `cd server` setup path does not match the visible repository layout. Document and add a working server command before relying on that README procedure.

## 6. Current security and correctness limits

These are review findings from the checked-in code, not verified exploit reports:

1. **No membership onboarding path is visible.** Account creation does not create a `ward_memberships` row, while the dashboard returns early if no membership exists. A trusted administrative provisioning process is required for the dashboard to show ward data.
2. **One shared device key is used for every device and route.** It does not identify a device or constrain the wards/tables it may write. A compromised key has broad ingestion authority.
3. **Fatigue ingestion trusts the submitted `user_id`.** The route checks only that it is a UUID; it does not bind that UUID to a verified device, user session, or authorization claim. Since service role bypasses RLS, the database's user-owned-row policy does not constrain this server write.
4. **Alert GET uses service role and returns all alert rows.** It is mounted behind the shared device key, but has no ward-specific authorization. Avoid exposing this route to ordinary devices or replace it with user-authenticated, ward-scoped access.
5. **Realtime subscriptions have no explicit ward filter.** Initial SELECT queries are ward-filtered and RLS policies are intended to scope rows, but confirm the deployed Supabase Realtime/RLS behavior. Consider explicit filtered subscriptions and test cross-ward isolation using separate accounts.
6. **CORS is open and there is no visible rate limiting or request-size policy beyond JSON parsing.** Apply deployment-appropriate origin, rate, size, and transport controls.
7. **Membership, user profile and clinical data need operational controls.** Define trusted role assignment, audit logging, retention/deletion, backup, incident response, and applicable privacy/compliance requirements before real patient use.
8. **Dashboard settings are not all persisted in the same way.** Profile preferences are persisted in Auth metadata, but some top-level dashboard toggles initialize locally and are not the source of truth for access or clinical decisions.
9. **No clinical validation is represented here.** Sensor values and risk labels should not be treated as diagnostic or intervention rules without independent clinical and safety validation.
10. **Development auth fallback is not real authentication.** With missing Supabase configuration, the sign-in flow can advance into the local dashboard without a Supabase session. Keep this clearly separated from production builds and do not use UI state as proof of identity.
11. **Schema constraints and lifecycle are partial.** Several values have only type-level checks or no business-domain checks; there are no explicit retention/deletion workflows for alert or sensor history. The `CREATE TABLE IF NOT EXISTS` script is not sufficient to upgrade drifted existing tables; manage future schema changes with reviewed, ordered migrations and test them against a non-production project first.
12. **No operational Supabase configuration is checked in.** The repository describes client/server environment variables, but does not prove a project is provisioned, secrets are set, email confirmation is configured, Realtime publication is active in deployment, or policies have been tested against live roles.

## 7. Supabase setup and verification checklist

1. Create a Supabase project and run [supabase/schema.sql](supabase/schema.sql) in a non-production project first; review the SQL result and confirm all six application tables, indexes, policies, grants, and publication entries exist.
2. Configure the Expo app with the project URL and public anon/publishable key in root `.env`. Configure the server separately with `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `DEVICE_API_KEY`; do not commit real secrets or put server secrets in Expo variables.
3. Provision a test user and add a `ward_memberships` row through a trusted administrative process. Signup alone does not grant ward membership. Confirm a signed-in user without membership sees no ward records.
4. Test with at least two users assigned to different wards. Verify direct SELECTs for patient/environment/workflow/alerts and Realtime events cannot expose the other ward. Test fatigue SELECT/INSERT as owner and as a different authenticated user.
5. Verify the server endpoints reject missing/invalid device keys and malformed payloads, and verify device credentials cannot access the service-role key. Check that the alert GET endpoint is not exposed to untrusted devices because it returns all alerts.
6. Before real operational use, define trusted membership provisioning/revocation, individual device credentials or managed gateway identity, logging/monitoring, rate/size limits, retention/deletion, backup/recovery, privacy controls, and clinical validation.

## 8. Recommended production target

Keep the current division of responsibilities, but harden its trust boundaries:

- Have a trusted admin workflow create/revoke ward memberships; never allow a user to grant themselves access by editing user metadata.
- Authenticate devices individually (or through a managed gateway with per-device credentials), scope their authorized ward and data types, rotate credentials, and record ingestion provenance.
- For fatigue readings, derive `user_id` from a verified staff identity or a trusted device-to-user assignment rather than accepting arbitrary client input. Validate the assignment server-side before using service role.
- Restrict service-role routes to required operations. Do not serve unrestricted alert data from a device-authenticated endpoint.
- Keep authenticated SELECT policies ward-scoped; keep device writes out of direct anon access. Test RLS and Realtime isolation across users/wards in the deployed project.
- Add operational monitoring, idempotency/replay handling where appropriate, request limits, audit records, backup/retention policies, and a documented server deployment process.
- Add automated tests for auth, membership provisioning, RLS, ingestion validation, cross-ward access, and realtime behavior before production use.

## 9. Source of truth

 App startup/auth: [index.js](index.js), [App.tsx](App.tsx), [src/screens/VigilLoginScreen.tsx](src/screens/VigilLoginScreen.tsx)
 Active dashboard and Supabase subscriptions: [src/screens/WardCommandDashboard.tsx](src/screens/WardCommandDashboard.tsx)
 Mobile Supabase client: [src/lib/supabase.ts](src/lib/supabase.ts)
 Schema and RLS: [supabase/schema.sql](supabase/schema.sql)
 API mounting and device authentication: [server.ts](server.ts), [src/server/deviceAuth.ts](src/server/deviceAuth.ts)
 Ingestion persistence: [src/server/patientNodes.ts](src/server/patientNodes.ts), [src/server/environmentalNodes.ts](src/server/environmentalNodes.ts), [src/server/workflowNodes.ts](src/server/workflowNodes.ts), [src/server/alertNodes.ts](src/server/alertNodes.ts), [src/server/fatigueReadings.ts](src/server/fatigueReadings.ts), [src/server/supabaseAdmin.ts](src/server/supabaseAdmin.ts)
 Environment template: [.env.example](.env.example)
