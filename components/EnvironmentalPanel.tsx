import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import { color, font, space } from '../theme/tokens';
import { severityColor, severityFromScore, severityWord } from '../theme/severity';
import type { EnvironmentalNode } from '../src/server/ward';

interface Props {
  nodes: EnvironmentalNode[];
  onSelectRoom?: (room: EnvironmentalNode) => void;
}

export default function EnvironmentalPanel({ nodes, onSelectRoom }: Props) {
  if (nodes.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.empty}>No environmental nodes reporting.</Text>
      </View>
    );
  }

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {nodes.map((n) => {
        const severity = severityFromScore(n.pathogen_survival_risk);
        const colors = severityColor(severity);

        return (
          <Pressable
            key={n.id}
            onPress={() => onSelectRoom?.(n)}
            style={({ pressed }) => [
              styles.tile,
              {
                borderColor: colors.fg + '50',
                opacity: pressed ? 0.96 : 1,
                shadowColor: colors.fg,
                shadowOpacity: 0.15,
                shadowRadius: 14,
              },
            ]}
          >
            <View style={[styles.glow, { backgroundColor: colors.fg + '12' }]} />
            <View style={[styles.accentBar, { backgroundColor: colors.fg }]} />

            <View style={styles.tileInner}>
              <View style={styles.headerRow}>
                <View>
                  <Text style={styles.roomSuper}>ROOM ZONE</Text>
                  <Text style={styles.room} numberOfLines={1}>{n.room_id}</Text>
                </View>
                <View style={[styles.pill, { backgroundColor: colors.fg + '14', borderColor: colors.fg + '40' }]}>
                  <View style={[styles.dot, { backgroundColor: colors.fg }]} />
                  <Text style={[styles.severity, { color: colors.fg }]}>{severityWord(severity).toUpperCase()}</Text>
                </View>
              </View>

              <View style={styles.metricsContainer}>
                <Row label="Temperature" value={`${n.temperature_c.toFixed(1)}°C`} />
                <Row label="Humidity" value={`${n.relative_humidity.toFixed(0)}%`} />
                <Row label="AQI" value={n.air_quality_index.toString()} isWarn={n.air_quality_index > 100} />
                <Row label="Pathogen Risk" value={`${n.pathogen_survival_risk}%`} isWarn={n.pathogen_survival_risk > 50} />
              </View>
            </View>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

function Row({ label, value, isWarn }: { label: string; value: string; isWarn?: boolean }) {
  return (
    <View style={styles.metricRow}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricValue, isWarn && styles.warnValue]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: space.lg,
    gap: space.md,
    paddingVertical: space.xs,
  },
  tile: {
    width: 210,
    backgroundColor: 'rgba(17,26,34,0.96)',
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.17,
        shadowRadius: 16,
      },
      android: {
        elevation: 6,
      },
    }),
  },
  glow: {
    position: 'absolute',
    inset: 0,
    borderRadius: 18,
  },
  accentBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  tileInner: {
    padding: space.md,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: space.sm,
  },
  roomSuper: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
    letterSpacing: 0.8,
    marginBottom: 2,
  },
  room: {
    fontFamily: font.monoSemibold,
    fontSize: 13,
    color: color.textPrimary,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 9,
    borderWidth: 1,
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
  metricsContainer: {
    backgroundColor: 'rgba(10,15,20,0.94)',
    borderRadius: 12,
    padding: space.sm,
    borderWidth: 1,
    borderColor: color.hairline,
    gap: 7,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
  metricValue: {
    fontFamily: font.mono,
    fontSize: 11,
    color: color.textPrimary,
  },
  warnValue: {
    color: color.elevated,
    fontFamily: font.monoSemibold,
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