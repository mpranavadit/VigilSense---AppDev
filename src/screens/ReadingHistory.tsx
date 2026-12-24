import React from 'react';
import { ScrollView, StyleSheet, Text, View, Platform } from 'react-native';
import { color, font, space, statusColor } from '../../theme/tokens';
import type { FatigueReading } from '../server/fatigue';

interface Props {
  readings: FatigueReading[];
}

export default function ReadingHistory({ readings }: Props) {
  if (readings.length === 0) {
    return (
      <View style={styles.wrap}>
        <Text style={styles.title}>RECENT READINGS</Text>
        <View style={styles.emptyContainer}>
          <Text style={styles.empty}>Nothing recorded yet this shift.</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.headerRow}>
        <Text style={styles.title}>RECENT READINGS</Text>
        <Text style={styles.countBadge}>{readings.length} entries</Text>
      </View>

      <View style={styles.cardContainer}>
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false} 
          contentContainerStyle={styles.row}
        >
          {readings.map((r, index) => {
            const { fg } = statusColor(r.status);
            const time = new Date(r.recorded_at).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            });
            const isLatest = index === 0;

            return (
              <View 
                key={r.id || index} 
                style={[styles.itemCard, isLatest && styles.latestItemCard]}
              >
                {/* Top status aura dot */}
                <View style={[styles.statusGlowContainer, { backgroundColor: fg + '15', borderColor: fg + '40' }]}>
                  <View style={[styles.statusDot, { backgroundColor: fg }]} />
                </View>

                {/* Variable indicator pill / bar representing metric intensity */}
                <View style={styles.trackContainer}>
                  <View style={[styles.bar, { backgroundColor: fg }]} />
                </View>

                <Text style={styles.time} numberOfLines={1}>{time}</Text>
                {isLatest && <Text style={styles.latestLabel}>Latest</Text>}
              </View>
            );
          })}
        </ScrollView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.xl,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.sm,
  },
  title: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  countBadge: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textSecondary,
    backgroundColor: color.background || '#090D16',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
  cardContainer: {
    backgroundColor: color.surface || '#111827',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: color.border || '#1F2937',
    paddingVertical: space.md,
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
  row: {
    gap: space.sm,
    paddingHorizontal: space.md,
    alignItems: 'center',
  },
  itemCard: {
    alignItems: 'center',
    backgroundColor: color.background || '#090D16',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
    paddingVertical: space.sm,
    paddingHorizontal: 10,
    width: 58,
    justifyContent: 'space-between',
    minHeight: 110,
  },
  latestItemCard: {
    borderColor: color.accent || '#3B82F6',
    backgroundColor: (color.accent || '#3B82F6') + '08',
  },
  statusGlowContainer: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  trackContainer: {
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 6,
  },
  bar: {
    width: 5,
    height: 30,
    borderRadius: 2.5,
  },
  time: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.textSecondary,
    textAlign: 'center',
  },
  latestLabel: {
    fontFamily: font.display,
    fontSize: 8,
    color: color.accent || '#3B82F6',
    marginTop: 2,
    textTransform: 'uppercase',
  },
  emptyContainer: {
    backgroundColor: color.surface || '#111827',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: color.border || '#1F2937',
    padding: space.lg,
    alignItems: 'center',
  },
  empty: {
    fontFamily: font.display,
    fontSize: 12,
    color: color.textTertiary,
  },
});