export type FatigueStatus = 'normal' | 'elevated' | 'alert';

export interface FatigueReading {
  id: string;
  user_id: string;
  recorded_at: string;
  hrv_rmssd_ms: number;
  hrv_baseline_pct: number; // % change vs personal baseline, negative = suppressed
  eda_microsiemens: number; // calibrated skin conductance from GSR/EDA sensor, measured in µS
  motion_variability: 'low' | 'normal' | 'high';
  status: FatigueStatus;
}