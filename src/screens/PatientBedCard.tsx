import React from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import { color, font, space } from '../../theme/tokens';
import { severityColor, severityFromScore, severityFromSpo2, severityWord } from '../../theme/severity';
import type { PatientNode } from '../server/ward';

interface Props {
  node: PatientNode;
}

export default function PatientBedCard({ node }: Props) {
  const anomalySeverity = severityFromScore(node.anomaly_score);
  const spo2Severity = severityFromSpo2(node.spo2_percentage);
  const worst = rank(anomalySeverity) >= rank(spo2Severity) ? anomalySeverity : spo2Severity;
  const colors = severityColor(worst);

  return (
    <View style={[styles.card, { borderColor: colors.fg + '30' }]}>
      {/* Left Vertical Severity Indicator Bar */}
      <View style={[styles.accentBar, { backgroundColor: colors.fg }]} />

      <View style={styles.body}>
        {/* Header Row: Bed ID & Status Pill */}
        <View style={styles.headerRow}>
          <View style={styles.bedGroup}>
            <Text style={styles.bedLabel}>BED UNIT</Text>
            <Text style={styles.bed}>{node.bed_id}</Text>
          </View>
          <View style={[styles.severityBadge, { backgroundColor: colors.fg + '15', borderColor: colors.fg + '40' }]}>
            <View style={[styles.dot, { backgroundColor: colors.fg }]} />
            <Text style={[styles.severity, { color: colors.fg }]}>{severityWord(worst)}</Text>
          </View>
        </View>

        {/* Patient Alias */}
        <Text style={styles.alias}>{node.patient_alias}</Text>

        {/* Structured Metrics Grid */}
        <View style={styles.metricsRow}>
          <Metric label="HR" value={node.heart_rate_bpm.toString()} unit="bpm" />
          <Metric label="SpO2" value={node.spo2_percentage.toString()} unit="%" />
          <Metric label="HRV Supp." value={node.hrv_suppression_index.toFixed(2)} unit="" />
        </View>

        {/* Anomaly Score Progress Track */}
        <View style={styles.anomalyContainer}>
          <View style={styles.anomalyHeader}>
            <Text style={styles.anomalyLabel}>Anomaly Score</Text>
            <Text style={[styles.anomalyValue, { color: colors.fg }]}>{node.anomaly_score}%</Text>
          </View>
          <View style={styles.anomalyTrack}>
            <View
              style={[
                styles.anomalyFill,
                { width: `${Math.min(Math.max(node.anomaly_score, 0), 100)}%`, backgroundColor: colors.fg },
              ]}
            />
          </View>
        </View>
      </View>
    </View>
  );
}

function Metric({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <View style={styles.metricValRow}>
        <Text style={styles.metricValue}>{value}</Text>
        {unit ? <Text style={styles.metricUnit}>{unit}</Text> : null}
      </View>
    </View>
  );
}

function rank(s: 'normal' | 'watch' | 'critical') {
  return s === 'critical' ? 2 : s === 'watch' ? 1 : 0;
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: color.surface || '#111827',
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: space.md,
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.12,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  accentBar: {
    width: 5,
  },
  body: {
    flex: 1,
    padding: space.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.xs,
  },
  bedGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  bedLabel: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
    letterSpacing: 0.8,
  },
  bed: {
    fontFamily: font.mono,
    fontSize: 12,
    color: color.textSecondary,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    gap: 5,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  severity: {
    fontFamily: font.displaySemibold,
    fontSize: 10,
    textTransform: 'uppercase',
  },
  alias: {
    fontFamily: font.displaySemibold,
    fontSize: 17,
    color: color.textPrimary,
    marginBottom: space.md,
  },
  metricsRow: {
    flexDirection: 'row',
    gap: space.sm,
    marginBottom: space.md,
  },
  metricCard: {
    flex: 1,
    backgroundColor: color.background || '#090D16',
    borderRadius: 10,
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
  metricLabel: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textSecondary,
    marginBottom: 2,
    textTransform: 'uppercase',
  },
  metricValRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  metricValue: {
    fontFamily: font.monoSemibold,
    fontSize: 15,
    color: color.textPrimary,
  },
  metricUnit: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textTertiary,
    marginLeft: 3,
  },
  anomalyContainer: {
    backgroundColor: color.background || '#090D16',
    borderRadius: 10,
    padding: space.sm,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
  anomalyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  anomalyLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textSecondary,
    textTransform: 'uppercase',
  },
  anomalyTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: color.hairline || '#1F2937',
    overflow: 'hidden',
  },
  anomalyFill: {
    height: 6,
    borderRadius: 3,
  },
  anomalyValue: {
    fontFamily: font.monoSemibold,
    fontSize: 11,
  },
});