 import { color } from './tokens';

// Define the Severity type so it can be imported across all components
export type Severity = 'normal' | 'watch' | 'critical';

export function severityFromScore(score: number): Severity {
  if (score >= 70) return 'critical';
  if (score >= 40) return 'watch';
  return 'normal';
}

export function severityColor(severity: Severity): { fg: string; bg: string } {
  switch (severity) {
    case 'normal':
      return { fg: color.normal, bg: color.normalDim };
    case 'watch':
      return { fg: color.elevated, bg: color.elevatedDim };
    case 'critical':
      return { fg: color.alert, bg: color.alertDim };
    default:
      return { fg: color.normal, bg: color.normalDim };
  }
}

export function severityWord(severity: Severity): string {
  switch (severity) {
    case 'normal':
      return 'Normal';
    case 'watch':
      return 'Watch';
    case 'critical':
      return 'Critical';
    default:
      return 'Normal';
  }
}

export function severityFromSpo2(spo2: number): Severity {
  if (spo2 < 92) return 'critical';
  if (spo2 < 95) return 'watch';
  return 'normal';
}