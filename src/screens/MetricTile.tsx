import React from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import { color, font, space } from '../../theme/tokens';

interface Props {
  label: string;
  value: string;
  unit: string;
  hint?: string;
  isLast?: boolean;
}

export default function MetricTile({ label, value, unit, hint, isLast }: Props) {
  return (
    <View style={[styles.tile, !isLast && styles.withDivider]}>
      {/* Top Accent Indicator */}
      <View style={styles.accentIndicator} />

      <View style={styles.contentContainer}>
        <Text style={styles.label} numberOfLines={1}>{label}</Text>
        
        <View style={styles.valueRow}>
          <Text style={styles.value} numberOfLines={1}>{value}</Text>
          <Text style={styles.unit}>{unit}</Text>
        </View>

        {hint ? (
          <View style={styles.hintBadge}>
            <Text style={styles.hint} numberOfLines={1}>{hint}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    flex: 1,
    backgroundColor: color.surface || '#111827',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.border || '#1F2937',
    padding: space.md,
    overflow: 'hidden',
    position: 'relative',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  withDivider: {
    // Replaced flat right hairline with individual card spacing separation
    marginRight: space.sm,
  },
  accentIndicator: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: color.accent || '#3B82F6',
    opacity: 0.8,
  },
  contentContainer: {
    justifyContent: 'space-between',
    flex: 1,
  },
  label: {
    fontFamily: font.display,
    fontSize: 11,
    color: color.textSecondary,
    marginBottom: space.xs,
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginVertical: 2,
  },
  value: {
    fontFamily: font.monoSemibold,
    fontSize: 20,
    color: color.textPrimary,
  },
  unit: {
    fontFamily: font.mono,
    fontSize: 11,
    color: color.textTertiary,
    marginLeft: 4,
  },
  hintBadge: {
    marginTop: space.xs,
    alignSelf: 'flex-start',
    backgroundColor: color.background || '#090D16',
    paddingVertical: 2,
    paddingHorizontal: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
  hint: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
  },
});