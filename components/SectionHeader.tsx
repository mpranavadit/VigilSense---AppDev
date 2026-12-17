import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { color, font, space } from '../theme/tokens';

interface Props {
  title: string;
  subtitle?: string;
  badgeCount?: number;
}

export default function SectionHeader({ title, subtitle, badgeCount }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.titleRow}>
        <View style={styles.leftGroup}>
          <View style={styles.accentIndicator} />
          <Text style={styles.title}>{title}</Text>
        </View>

        {badgeCount !== undefined && (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badgeCount}</Text>
          </View>
        )}
      </View>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.xs,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  accentIndicator: {
    width: 4,
    height: 16,
    borderRadius: 2,
    backgroundColor: color.accent,
    shadowColor: color.accent,
    shadowOpacity: 0.5,
    shadowRadius: 8,
  },
  title: {
    fontFamily: font.displaySemibold,
    fontSize: 15,
    color: color.textPrimary,
    letterSpacing: 0.2,
  },
  badge: {
    backgroundColor: 'rgba(18,29,39,0.95)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.border,
  },
  badgeText: {
    fontFamily: font.monoSemibold,
    fontSize: 10,
    color: color.textSecondary,
  },
  subtitle: {
    fontFamily: font.display,
    fontSize: 11,
    color: color.textTertiary,
    marginTop: 4,
    marginLeft: 10,
  },
});