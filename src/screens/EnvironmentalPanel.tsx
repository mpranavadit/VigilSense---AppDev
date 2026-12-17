import React from 'react';
import { ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import { color, font, space } from '../../theme/tokens';
import { severityColor, severityFromScore, severityWord } from '../../theme/severity';
import type { EnvironmentalNode } from '../server/ward';

interface Props {
  nodes: EnvironmentalNode[];
}

export default function EnvironmentalPanel({ nodes }: Props) {
  if (nodes.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.empty}>No environmental nodes reporting.</Text>
      </View>
    );
  }

  return (
    <ScrollView 
      horizontal 
      showsHorizontalScrollIndicator={false} 
      contentContainerStyle={styles.row}
    >
      {nodes.map((n) => {
        const severity = severityFromScore(n.pathogen_survival_risk);
        const colors = severityColor(severity);
        
        return (
          <View key={n.id} style={[styles.tile, { borderColor: colors.fg + '30' }]}>
            {/* Top Accent Glow Bar */}
            <View style={[styles.glowBar, { backgroundColor: colors.fg }]} />

            {/* Header: Room & Severity Pill */}
            <View style={styles.headerRow}>
              <View>
                <Text style={styles.nodeLabel}>ZONE NODE</Text>
                <Text style={styles.room}>{n.room_id}</Text>
              </View>
              <View style={[styles.severityBadge, { backgroundColor: colors.fg + '15', borderColor: colors.fg + '40' }]}>
                <View style={[styles.dot, { backgroundColor: colors.fg }]} />
                <Text style={[styles.severity, { color: colors.fg }]}>{severityWord(severity)}</Text>
              </View>
            </View>

            {/* Metrics Breakdown Grid */}
            <View style={styles.metricsGrid}>
              <MetricRow label="Temperature" value={`${n.temperature_c.toFixed(1)}°C`} />
              <MetricRow label="Humidity" value={`${n.relative_humidity.toFixed(0)}%`} />
              <MetricRow label="Air Quality (AQI)" value={n.air_quality_index.toString()} />
              <View style={styles.divider} />
              <MetricRow label="Pathogen Risk" value={n.pathogen_survival_risk.toString()} isHighlight />
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

function MetricRow({ label, value, isHighlight = false }: { label: string; value: string; isHighlight?: boolean }) {
  return (
    <View style={styles.metricRow}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={[styles.metricValue, isHighlight && styles.highlightValue]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    paddingHorizontal: space.lg,
    paddingVertical: space.xs,
    gap: space.md,
  },
  tile: {
    width: 210,
    borderRadius: 16,
    borderWidth: 1,
    backgroundColor: color.surface || '#111827', // Fallback or token background
    padding: space.md,
    overflow: 'hidden',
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
  glowBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: space.md,
  },
  nodeLabel: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
    letterSpacing: 0.8,
  },
  room: {
    fontFamily: font.mono,
    fontSize: 14,
    color: color.textPrimary,
    marginTop: 1,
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
  },
  metricsGrid: {
    gap: 6,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  metricLabel: {
    fontFamily: font.display,
    fontSize: 11,
    color: color.textSecondary,
  },
  metricValue: {
    fontFamily: font.mono,
    fontSize: 12,
    color: color.textPrimary,
  },
  highlightValue: {
    fontFamily: font.displaySemibold,
  },
  divider: {
    height: 1,
    backgroundColor: color.border || '#2A3441',
    marginVertical: 4,
  },
  emptyContainer: {
    paddingHorizontal: space.lg,
    paddingVertical: space.md,
  },
  empty: {
    fontFamily: font.display,
    fontSize: 13,
    color: color.textTertiary,
  },
});