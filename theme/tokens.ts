/**
 * Design tokens for the ward digital twin dashboard.
 */

export const color = {
  ink: '#050B11',
  surface: '#0E1820',
  surfaceElevated: '#12202B',
  surfaceSoft: '#152A35',
  panel: '#0D1A22',
  panelStrong: '#09141A',
  hairline: '#294153',
  border: '#2E465A',
  background: '#050B11',
  textPrimary: '#ECF8FF',
  textSecondary: '#A7BFD1',
  textTertiary: '#6C8193',
  normal: '#5CE4B7',
  normalDim: '#123B38',
  elevated: '#F7C66C',
  elevatedDim: '#3C2D1C',
  alert: '#FF7187',
  alertDim: '#3F1E2B',
  live: '#6AE1C8',
  stale: '#8BA4B5',
  offline: '#51657A',
  accent: '#5CE4B7',
  accentSoft: '#A8F3DA',
  glow: '#6AC9FF',
  sigmaTeal: '#39D0B3',
  sigmaCyan: '#7BD9FF',
  sigmaSlate: '#0C1720',
  panelMuted: '#172B37',
  panelStrongest: '#0B141A',
  statusSuccess: '#4ADE80',
  statusWarning: '#F59E0B',
  statusDanger: '#FF7187',
  softSuccess: 'rgba(92, 228, 183, 0.14)',
  softWarning: 'rgba(247, 198, 108, 0.14)',
  softDanger: 'rgba(255, 113, 135, 0.14)',
} as const;

export type FatigueStatus = 'normal' | 'elevated' | 'alert';

export const statusColor = (status: FatigueStatus) => {
  switch (status) {
    case 'normal':
      return { fg: color.normal, bg: color.normalDim };
    case 'elevated':
      return { fg: color.elevated, bg: color.elevatedDim };
    case 'alert':
      return { fg: color.alert, bg: color.alertDim };
  }
};

export const statusCopy = (status: FatigueStatus) => {
  switch (status) {
    case 'normal':
      return { word: 'Normal', line: 'Readings are within your baseline range.' };
    case 'elevated':
      return { word: 'Elevated', line: 'Markers are trending up. Worth a short break soon.' };
    case 'alert':
      return { word: 'Alert', line: 'Consider a break now — readings are outside safe range.' };
  }
};

export const font = {
  display: 'Manrope_500Medium',
  displayRegular: 'Manrope_500Medium',
  displaySemibold: 'Manrope_600SemiBold',
  displayBold: 'Manrope_800ExtraBold',
  mono: 'IBMPlexMono_500Medium',
  monoSemibold: 'IBMPlexMono_600SemiBold',
} as const;

export const space = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;