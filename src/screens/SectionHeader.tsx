import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { color, font, space } from '../../theme/tokens';

interface Props {
  title: string;
  subtitle?: string;
  badgeCount?: number;
}

export default function SectionHeader({ title, subtitle, badgeCount }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={styles.titleRow}>
        {/* Decorative left accent pill */}
        <View style={styles.accentIndicator} />
        
        <Text style={styles.title}>{title}</Text>
        
        {badgeCount !== undefined ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{badgeCount}</Text>
          </View>
        ) : null}
      </View>
      
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingHorizontal: space.lg,
    paddingTop: space.lg,
    paddingBottom: space.sm,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  accentIndicator: {
    width: 3,
    height: 14,
    borderRadius: 1.5,
    backgroundColor: color.accent || '#3B82F6',
    marginRight: 4,
  },
  title: {
    fontFamily: font.displaySemibold,
    fontSize: 15,
    color: color.textPrimary,
    letterSpacing: 0.2,
  },
  badge: {
    backgroundColor: color.surface || '#111827',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: color.border || '#1F2937',
    marginLeft: 6,
  },
  badgeText: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.accent || '#3B82F6',
  },
  subtitle: {
    fontFamily: font.display,
    fontSize: 11,
    color: color.textTertiary,
    marginTop: 3,
    marginLeft: 13, // Aligns cleanly past the left accent indicator
  },
});