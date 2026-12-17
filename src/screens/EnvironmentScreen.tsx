import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import EnvironmentalPanel from '../../components/EnvironmentalPanel';
import SectionHeader from '../../components/SectionHeader';
import { color, font, space } from '../../theme/tokens';

const ENV_NODES = [
  { id: '1', ward_id: 'ward-7', room_id: 'Bay 7A', temperature_c: 21.2, relative_humidity: 41, air_quality_index: 524, pathogen_survival_risk: 18 },
  { id: '2', ward_id: 'ward-7', room_id: "Nurses' station", temperature_c: 21.8, relative_humidity: 43, air_quality_index: 612, pathogen_survival_risk: 24 },
  { id: '3', ward_id: 'ward-7', room_id: 'Bay 7B', temperature_c: 22.6, relative_humidity: 46, air_quality_index: 781, pathogen_survival_risk: 42 },
  { id: '4', ward_id: 'ward-7', room_id: 'Isolation 7C', temperature_c: 20.9, relative_humidity: 40, air_quality_index: 498, pathogen_survival_risk: 12 },
  { id: '5', ward_id: 'ward-7', room_id: 'Family lounge', temperature_c: 22.2, relative_humidity: 44, air_quality_index: 640, pathogen_survival_risk: 30 },
];

export default function EnvironmentScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.metricsBar}>
        <EnvMetricCard label="TEMPERATURE" value="21.7 °C" sub="Within range" />
        <EnvMetricCard label="RELATIVE HUMIDITY" value="43 %" sub="Target 40-50%" />
        <EnvMetricCard label="CO2 MEDIAN" value="604 ppm" sub="Day driving" />
        <EnvMetricCard label="AMBIENT NOISE" value="46 dBA" sub="Peak 68 dBA" />
      </View>

      <View style={styles.mapCard}>
        <SectionHeader title="Ward condition map" subtitle="Zone comfort and air quality by zone." />
        <EnvironmentalPanel nodes={ENV_NODES} />
      </View>
    </ScrollView>
  );
}

function EnvMetricCard({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <View style={styles.metricCard}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricSub}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: space.lg,
    backgroundColor: color.background || '#090D16',
    gap: space.lg,
  },
  metricsBar: {
    flexDirection: 'row',
    gap: space.md,
  },
  metricCard: {
    flex: 1,
    backgroundColor: color.surface || '#111827',
    borderRadius: 16,
    padding: space.md,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
  metricLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
    letterSpacing: 0.8,
    marginBottom: 4,
  },
  metricValue: {
    fontFamily: font.displayBold,
    fontSize: 26,
    color: color.textPrimary,
  },
  metricSub: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textSecondary,
    marginTop: 2,
  },
  mapCard: {
    backgroundColor: color.surface || '#111827',
    borderRadius: 16,
    paddingBottom: space.md,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
});
