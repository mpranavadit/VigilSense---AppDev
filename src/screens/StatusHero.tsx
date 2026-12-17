 import React from 'react';
import { StyleSheet, Text, View, Platform } from 'react-native';
import { color, font, space, statusColor, statusCopy, FatigueStatus } from '../../theme/tokens';

interface Props {
  status: FatigueStatus;
  title?: string;
  customMessage?: string;
}

export default function StatusHero({ status, title, customMessage }: Props) {
  const { fg, bg } = statusColor(status);
  const copy = statusCopy(status);

  return (
    <View style={[styles.container, { backgroundColor: bg, borderColor: fg + '40' }]}>
      {/* Top Accent Edge Glow */}
      <View style={[styles.accentGlowBar, { backgroundColor: fg }]} />

      <View style={styles.contentInner}>
        <View style={styles.headerRow}>
          {/* Pulsing Status Aura Pill */}
          <View style={[styles.badge, { backgroundColor: fg + '20', borderColor: fg + '40' }]}>
            <View style={styles.dotContainer}>
              <View style={[styles.pulseRing, { backgroundColor: fg + '30' }]} />
              <View style={[styles.dot, { backgroundColor: fg }]} />
            </View>
            <Text style={[styles.badgeText, { color: fg }]}>{copy.word.toUpperCase()}</Text>
          </View>

          {title ? <Text style={styles.heroTitle}>{title}</Text> : null}
        </View>

        <Text style={styles.message}>
          {customMessage || copy.line}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: space.lg,
    marginVertical: space.md,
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
  accentGlowBar: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 3,
  },
  contentInner: {
    padding: space.md,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.xs,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    gap: 6,
  },
  dotContainer: {
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseRing: {
    position: 'absolute',
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  badgeText: {
    fontFamily: font.displayBold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  heroTitle: {
    fontFamily: font.monoSemibold,
    fontSize: 11,
    color: color.textSecondary,
    textTransform: 'uppercase',
  },
  message: {
    fontFamily: font.display,
    fontSize: 13,
    color: color.textPrimary,
    lineHeight: 19,
    marginTop: 4,
  },
});