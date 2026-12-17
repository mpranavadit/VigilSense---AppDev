import React from 'react';
import { ScrollView, StatusBar, StyleSheet, Text, View } from 'react-native';

import { color, font, space } from '../../theme/tokens';

export default function WardCommandScreen() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" hidden />

      <View style={styles.contentLayout}>
        <View style={styles.leftColumn}>
          <View style={styles.sectionHeader}>
            <View style={styles.greenIndicator} />
            <Text style={styles.sectionTitle}>Priority alerts</Text>
          </View>

          <ScrollView style={styles.alertCardList} contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
            <View style={styles.alertCard}>
              <View style={styles.alertFooter}>
                <View style={styles.badgeWarning}>
                  <Text style={styles.badgeIcon}>⚠️</Text>
                </View>
                <Text style={styles.timestamp}>10:39:04  •  Acknowledge</Text>
              </View>
            </View>

            <View style={styles.alertCard}>
              <View style={styles.alertFooter}>
                <View style={styles.badgeWarning}>
                  <Text style={styles.badgeIcon}>⚠️</Text>
                </View>
                <Text style={styles.timestamp}>10:31:17  •  Review</Text>
              </View>
            </View>

            <View style={styles.alertCard}>
              <View style={styles.alertFooter}>
                <View style={styles.badgeSuccess}>
                  <Text style={styles.badgeIcon}>✓</Text>
                </View>
                <Text style={styles.timestamp}>09:54:42  •  Resolved</Text>
              </View>
            </View>
          </ScrollView>
        </View>

        <View style={styles.rightColumn}>
          <View style={styles.wardHeaderRow}>
            <View style={styles.greenIndicator} />
            <Text style={styles.wardTitle}>Ward risk overview</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countText}>3</Text>
            </View>
          </View>

          <Text style={styles.predictiveSubtext}>Predictive signals • next 6 hours</Text>

          <View style={styles.metricList}>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>DETERIORATION</Text>
              <Text style={styles.metricValue}>1</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>SEPSIS</Text>
              <Text style={styles.metricValue}>3</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>FALLS</Text>
              <Text style={styles.metricValue}>4</Text>
            </View>
            <View style={styles.metricRow}>
              <Text style={styles.metricLabel}>PRESSURE ULCER</Text>
              <Text style={styles.metricValue}>1</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.bottomBanner}>
        <View style={styles.bannerHeaderRow}>
          <View style={styles.redDot} />
          <Text style={styles.bannerAlertTitle}>ALERT</Text>
          <Text style={styles.bannerSystemStatus}>SYSTEM STATUS</Text>
        </View>
        <Text style={styles.bannerDescription}>
          1 patient(s) require immediate clinical intervention due to elevated risk triggers.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.background,
    paddingHorizontal: space.md,
    paddingTop: space.md,
  },
  contentLayout: {
    flex: 1,
    flexDirection: 'row',
    gap: space.md,
    marginBottom: 70,
  },
  greenIndicator: {
    width: 4,
    height: 14,
    backgroundColor: color.accent,
    borderRadius: 2,
    marginRight: space.xs,
  },
  leftColumn: {
    flex: 1.4,
    backgroundColor: color.background,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: space.sm,
  },
  sectionTitle: {
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.textPrimary,
  },
  alertCardList: {
    flex: 1,
  },
  scrollContainer: {
    gap: space.md,
    paddingBottom: space.md,
  },
  alertCard: {
    height: 140,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: color.surface,
    backgroundColor: 'transparent',
    padding: space.md,
    justifyContent: 'flex-end',
  },
  alertFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  badgeWarning: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: space.sm,
  },
  badgeSuccess: {
    width: 24,
    height: 24,
    borderRadius: 6,
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: space.sm,
  },
  badgeIcon: {
    fontSize: 10,
  },
  timestamp: {
    fontFamily: font.mono,
    fontSize: 12,
    color: color.textSecondary,
  },
  rightColumn: {
    flex: 1,
    backgroundColor: color.surface,
    borderRadius: 20,
    padding: space.lg,
    borderWidth: 1,
    borderColor: '#1F2937',
  },
  wardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: space.xs,
  },
  wardTitle: {
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.textPrimary,
    flex: 1,
  },
  countBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#374151',
    alignItems: 'center',
    justifyContent: 'center',
  },
  countText: {
    fontFamily: font.displayBold,
    fontSize: 12,
    color: color.textPrimary,
  },
  predictiveSubtext: {
    fontFamily: font.displayRegular,
    fontSize: 12,
    color: color.textSecondary,
    marginBottom: space.xl,
    lineHeight: 16,
  },
  metricList: {
    gap: space.lg,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
    paddingBottom: space.md,
  },
  metricLabel: {
    fontFamily: font.mono,
    fontSize: 12,
    color: color.textSecondary,
    letterSpacing: 0.5,
  },
  metricValue: {
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.textPrimary,
  },
  bottomBanner: {
    position: 'absolute',
    bottom: 10,
    left: space.md,
    right: space.md,
    backgroundColor: '#1E141D',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#4C222D',
    padding: space.md,
  },
  bannerHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: space.xs,
  },
  redDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
    marginRight: space.xs,
  },
  bannerAlertTitle: {
    fontFamily: font.displayBold,
    fontSize: 11,
    color: '#EF4444',
    letterSpacing: 1,
    flex: 1,
  },
  bannerSystemStatus: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textSecondary,
    letterSpacing: 1,
  },
  bannerDescription: {
    fontFamily: font.displayRegular,
    fontSize: 12,
    color: color.textPrimary,
  },
});
