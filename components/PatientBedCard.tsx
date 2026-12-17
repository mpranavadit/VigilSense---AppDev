import React from 'react';
import { Pressable, StyleSheet, Text, View, Platform } from 'react-native';
import { color, font, space } from '../theme/tokens';
import { severityColor, severityFromScore, severityFromSpo2, severityWord } from '../theme/severity';
import type { PatientNode } from '../src/server/ward';

interface Props {
  node: PatientNode;
  onPress?: (node: PatientNode) => void;
  isSelected?: boolean;
}

export default function PatientBedCard({ node, onPress, isSelected = false }: Props) {
  const anomalySeverity = severityFromScore(node.anomaly_score);
  const spo2Severity = severityFromSpo2(node.spo2_percentage);
  const worst = rank(anomalySeverity) >= rank(spo2Severity) ? anomalySeverity : spo2Severity;
  const { fg } = severityColor(worst);
  const isCritical = worst === 'critical';

  return (
    <Pressable
      onPress={() => onPress?.(node)}
      style={({ pressed }) => [
        styles.card,
        {
          borderColor: isSelected ? fg + '80' : fg + '55',
          opacity: pressed ? 0.96 : 1,
          shadowColor: fg,
          shadowOpacity: isSelected ? 0.22 : 0.18,
          shadowRadius: isSelected ? 18 : 14,
          transform: [{ scale: pressed ? 0.995 : 1 }],
        },
      ]}
    >
      <View style={[styles.glow, { backgroundColor: fg + '18' }]} />
      <View style={[styles.accentBar, { backgroundColor: fg }]} />

      <View style={styles.body}>
        <View style={styles.headerRow}>
          <View style={styles.bedBadge}>
            <Text style={styles.bedLabel}>BED</Text>
            <Text style={styles.bed}>{node.bed_id}</Text>
          </View>

          <View style={[styles.severityBadge, { backgroundColor: fg + '15', borderColor: fg + '45' }]}>
            <View style={[styles.dot, { backgroundColor: fg }]} />
            <Text style={[styles.severity, { color: fg }]}>{severityWord(worst).toUpperCase()}</Text>
          </View>
        </View>

        <Text style={styles.alias} numberOfLines={1}>{node.patient_alias}</Text>

        <View style={styles.metricsContainer}>
          <Metric label="HR" value={node.heart_rate_bpm.toString()} unit="bpm" isAlert={node.heart_rate_bpm > 120 || node.heart_rate_bpm < 50} />
          <View style={styles.statDivider} />
          <Metric label="SpO2" value={node.spo2_percentage.toString()} unit="%" isAlert={node.spo2_percentage < 92} />
          <View style={styles.statDivider} />
          <Metric label="HRV" value={node.hrv_suppression_index.toFixed(2)} unit="" isAlert={node.hrv_suppression_index > 0.75} />
        </View>

        <View style={styles.anomalyRow}>
          <Text style={styles.anomalyLabel}>Anomaly Score</Text>
          <View style={styles.anomalyTrack}>
            <View style={[styles.anomalyFill, { width: `${Math.min(node.anomaly_score, 100)}%`, backgroundColor: fg }]} />
          </View>
          <Text style={[styles.anomalyValue, { color: isCritical ? fg : color.textPrimary }]}>{node.anomaly_score}</Text>
        </View>

        <Pressable
          onPress={() => onPress?.(node)}
          style={({ pressed }) => [
            styles.viewButton,
            { backgroundColor: isSelected ? fg : 'rgba(19,29,38,0.95)', opacity: pressed ? 0.9 : 1 },
          ]}
        >
          <Text style={[styles.viewButtonText, { color: isSelected ? '#061519' : color.textPrimary }]}>
            {isSelected ? 'Viewing' : 'View patient'}
          </Text>
        </Pressable>
      </View>
    </Pressable>
  );
}

function Metric({ label, value, unit, isAlert }: { label: string; value: string; unit: string; isAlert?: boolean }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricValue, isAlert && styles.alertText]}>
        {value}
        {unit ? <Text style={styles.metricUnit}> {unit}</Text> : null}
      </Text>
    </View>
  );
}

function rank(s: 'normal' | 'watch' | 'critical') {
  return s === 'critical' ? 2 : s === 'watch' ? 1 : 0;
}

const styles = StyleSheet.create({
  card: {
    position: 'relative',
    flexDirection: 'row',
    backgroundColor: 'linear-gradient(180deg, rgba(17,26,34,0.98), rgba(11,17,22,0.98))',
    borderRadius: 20,
    overflow: 'hidden',
    marginBottom: space.md,
    borderWidth: 1,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.22,
        shadowRadius: 18,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  glow: {
    position: 'absolute',
    inset: 0,
    borderRadius: 20,
  },
  accentBar: {
    width: 5,
  },
  body: {
    flex: 1,
    padding: space.md,
    backgroundColor: 'rgba(10,15,20,0.78)',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.sm,
  },
  bedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(18,29,39,0.95)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.border,
    gap: 4,
  },
  bedLabel: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
    letterSpacing: 0.8,
  },
  bed: {
    fontFamily: font.monoSemibold,
    fontSize: 11,
    color: color.textSecondary,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 10,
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
    fontSize: 9,
    letterSpacing: 0.5,
  },
  alias: {
    fontFamily: font.displaySemibold,
    fontSize: 18,
    color: color.textPrimary,
    marginBottom: space.md,
    letterSpacing: 0.2,
  },
  metricsContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(13,20,27,0.96)',
    borderRadius: 14,
    paddingVertical: space.sm,
    paddingHorizontal: space.sm,
    borderWidth: 1,
    borderColor: color.hairline,
    marginBottom: space.md,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  metric: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    width: 1,
    height: 26,
    backgroundColor: color.hairline,
  },
  metricLabel: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textSecondary,
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
  },
  metricValue: {
    fontFamily: font.monoSemibold,
    fontSize: 15,
    color: color.textPrimary,
  },
  alertText: {
    color: color.alert,
  },
  metricUnit: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.textTertiary,
  },
  anomalyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  anomalyLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textSecondary,
    width: 82,
  },
  anomalyTrack: {
    flex: 1,
    height: 7,
    borderRadius: 4,
    backgroundColor: 'rgba(18,29,39,0.95)',
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: color.hairline,
  },
  anomalyFill: {
    height: 7,
    borderRadius: 4,
  },
  anomalyValue: {
    fontFamily: font.monoSemibold,
    fontSize: 12,
    minWidth: 24,
    textAlign: 'right',
  },
  viewButton: {
    marginTop: space.md,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
  },
  viewButtonText: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
});