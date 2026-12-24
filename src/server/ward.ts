/** 
 * Mirrors the database schema and acts as the single source of truth 
 * for data models shared across server routes and app components.
 */

export interface PatientNode {
  id: string;
  ward_id: string;
  bed_id: string;
  patient_alias: string;
  hrv_suppression_index: number; // 0.0 (normal) .. 1.0 (severely suppressed)
  spo2_percentage: number;       // 0..100 %
  heart_rate_bpm: number;        // 0..250 bpm
  anomaly_score: number;         // 0..100 local QRB2210 inference score
  created_at?: string;
  updated_at?: string;
}

export interface EnvironmentalNode {
  id: string;
  ward_id: string;
  room_id: string;
  temperature_c: number;
  relative_humidity: number;     // 0..100 %
  air_quality_index: number;     // 0..500 AQI
  pathogen_survival_risk: number;// 0..100 %
  created_at?: string;
  updated_at?: string;
}

export interface WorkflowNode {
  id: string;
  ward_id: string;               // Unique per ward (one row per ward)
  aggregate_motion_density: number;
  call_bell_latency_sec: number; // in seconds
  staff_fatigue_index: number;   // 0..100
  created_at?: string;
  updated_at?: string;
}

export interface AlertEvent {
  id: string;
  ward_id: string;
  title: string;
  message: string;
  severity: 'normal' | 'elevated' | 'alert';
  source: string;
  patient_id?: string;
  created_at?: string;
  updated_at?: string;
}

export type Severity = 'normal' | 'watch' | 'critical';