import React from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import { color, font, space } from '../../theme/tokens';
import { severityColor, severityFromScore, severityWord } from '../../theme/severity';
import type { WorkflowNode } from '../server/ward';

interface Props {
  node: WorkflowNode | undefined;
}

export default function WorkflowPanel({ node }: Props) {
  if (!node) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.empty}>No workflow node reporting for this ward.</Text>
      </View>
    );
  }

  const severity = severityFromScore(node.staff_fatigue_index);
  const colors = severityColor(severity);

  return (
    <View style={[styles.wrap, { borderColor: colors.fg + '35' }]}>
      {/* Top Status Ambient Glow Bar */}
      <View style={[styles.accentBar, { backgroundColor: colors.fg }]} />

      <View style={styles.contentRow}>
        {/* Left Side: Staff Fatigue Index & Status Pill */}
        <View style={styles.left}>
          <Text style={styles.label}>STAFF FATIGUE INDEX</Text>
          
          <View style={styles.valueGroup}>
            <Text style={[styles.value, { color: colors.fg }]}>{node.staff_fatigue_index}</Text>
            <Text style={styles.maxLimit}>/100</Text>
          </View>

          <View style={[styles.severityBadge, { backgroundColor: colors.fg + '15', borderColor: colors.fg + '40' }]}>
            <View style={[styles.dot, { backgroundColor: colors.fg }]} />
            <Text style={[styles.severity, { color: colors.fg }]}>{severityWord(severity).toUpperCase()}</Text>
          </View>
        </View>

        {/* Right Side: Structured Operational Metrics Box */}
        <View style={styles.right}>
          <View style={styles.statsContainer}>
            <StatRow label="Call-bell Latency" value={`${node.call_bell_latency_sec}s`} />
            <View style={styles.divider} />
            <StatRow label="Motion Density" value={node.aggregate_motion_density.toFixed(1)} />
          </View>
        </View>
      </View>
    </View>
  );
}

function StatRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.statRow}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: space.lg,
    backgroundColor: color.surface || '#111827',
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.15,
        shadowRadius: 12,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  contentRow: {
    flexDirection: 'row',
    padding: space.md,
    alignItems: 'center',
    gap: space.md,
  },
  left: {
    flex: 1.1,
  },
  label: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  valueGroup: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 8,
  },
  value: {
    fontFamily: font.displayBold,
    fontSize: 34,
    lineHeight: 38,
  },
  maxLimit: {
    fontFamily: font.mono,
    fontSize: 11,
    color: color.textTertiary,
    marginLeft: 2,
  },
  severityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    gap: 5,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  severity: {
    fontFamily: font.displaySemibold,
    fontSize: 10,
    letterSpacing: 0.5,
  },
  right: {
    flex: 1.2,
  },
  statsContainer: {
    backgroundColor: color.ink || '#090D16',
    borderRadius: 12,
    padding: space.sm,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
    gap: space.xs,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textSecondary,
    textTransform: 'uppercase',
  },
  statValue: {
    fontFamily: font.monoSemibold,
    fontSize: 12,
    color: color.textPrimary,
  },
  divider: {
    height: 1,
    backgroundColor: color.hairline || '#1F2937',
    marginVertical: 2,
  },
  emptyContainer: {
    paddingHorizontal: space.lg,
    paddingVertical: space.sm,
  },
  empty: {
    fontFamily: font.display,
    fontSize: 12,
    color: color.textTertiary,
  },
});