import React from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import { color, font, space } from '../theme/tokens';
import { severityColor, severityFromScore, severityWord } from '../theme/severity';
import type { WorkflowNode } from '../src/server/ward';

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
  const isHighLatency = node.call_bell_latency_sec > 45;

  return (
    <View style={[styles.wrap, { borderColor: colors.fg + '50' }]}>
      <View style={[styles.glow, { backgroundColor: colors.fg + '12' }]} />
      <View style={[styles.accentBar, { backgroundColor: colors.fg }]} />

      <View style={styles.innerContainer}>
        <View style={styles.left}>
          <Text style={styles.label}>STAFF FATIGUE</Text>
          <Text style={[styles.value, { color: colors.fg }]}>{node.staff_fatigue_index}</Text>
          <View style={[styles.badge, { backgroundColor: colors.fg + '15', borderColor: colors.fg + '40' }]}>
            <View style={[styles.dot, { backgroundColor: colors.fg }]} />
            <Text style={[styles.severity, { color: colors.fg }]}>{severityWord(severity).toUpperCase()}</Text>
          </View>
        </View>

        <View style={styles.right}>
          <StatRow label="Call-bell Latency" value={`${node.call_bell_latency_sec}s`} subtext={isHighLatency ? 'Elevated delay' : 'Optimal'} isWarn={isHighLatency} />
          <View style={styles.divider} />
          <StatRow label="Motion Density" value={node.aggregate_motion_density.toFixed(1)} subtext="Active movement" />
        </View>
      </View>
    </View>
  );
}

function StatRow({ label, value, subtext, isWarn }: { label: string; value: string; subtext: string; isWarn?: boolean }) {
  return (
    <View style={styles.statRow}>
      <View style={styles.statTextGroup}>
        <Text style={styles.statLabel}>{label}</Text>
        <Text style={styles.statSub}>{subtext}</Text>
      </View>
      <Text style={[styles.statValue, isWarn && styles.warnValue]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginHorizontal: space.lg,
    backgroundColor: 'rgba(17,26,34,0.96)',
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.2,
        shadowRadius: 18,
      },
      android: {
        elevation: 7,
      },
    }),
  },
  glow: {
    position: 'absolute',
    inset: 0,
    borderRadius: 20,
  },
  accentBar: {
    height: 3,
    width: '100%',
  },
  innerContainer: {
    flexDirection: 'row',
    padding: space.md,
    alignItems: 'center',
  },
  left: {
    width: 120,
    alignItems: 'flex-start',
    paddingRight: space.sm,
  },
  label: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  value: {
    fontFamily: font.displayBold,
    fontSize: 32,
    lineHeight: 36,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9,
    borderWidth: 1,
    marginTop: 6,
    gap: 5,
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
  },
  severity: {
    fontFamily: font.displaySemibold,
    fontSize: 9,
    letterSpacing: 0.5,
  },
  right: {
    flex: 1,
    borderLeftWidth: 1,
    borderLeftColor: color.hairline,
    paddingLeft: space.md,
    gap: space.sm,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statTextGroup: {
    flex: 1,
    marginRight: space.xs,
  },
  statLabel: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: color.textPrimary,
  },
  statSub: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
    marginTop: 1,
  },
  statValue: {
    fontFamily: font.monoSemibold,
    fontSize: 14,
    color: color.textPrimary,
  },
  warnValue: {
    color: color.alert,
  },
  divider: {
    height: 1,
    backgroundColor: color.hairline,
    width: '100%',
  },
  emptyContainer: {
    paddingHorizontal: space.lg,
  },
  empty: {
    fontFamily: font.display,
    fontSize: 12,
    color: color.textTertiary,
  },
});