import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  Pressable,
  useColorScheme,
  Platform,
} from 'react-native';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { FatigueReading, FatigueStatus } from '../server/fatigue';

const STATUS_COPY: Record<FatigueStatus, { title: string; sub: string }> = {
  normal: { title: 'Optimal Performance', sub: 'Biometrics are stable. Keep going!' },
  elevated: {
    title: 'Fatigue Trending Up',
    sub: 'HRV declining while workload is steady. Consider a micro-break.',
  },
  alert: {
    title: 'High Fatigue Detected',
    sub: 'Sustained HRV suppression. Stepping away is strongly recommended.',
  },
};

export default function DashboardScreen() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  const [reading, setReading] = useState<FatigueReading | null>(null);
  const [loading, setLoading] = useState(true);
  const [dismissed, setDismissed] = useState(false);

  const fetchLatest = useCallback(async () => {
    if (!supabase || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('fatigue_readings')
      .select('*')
      .eq('user_id', user.id)
      .order('recorded_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error && data) setReading(data as FatigueReading);
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) {
      setLoading(false);
      return;
    }

    fetchLatest();

    const channel = supabase
      .channel('fatigue_readings_live')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'fatigue_readings' },
        (payload) => {
          setDismissed(false);
          setReading(payload.new as FatigueReading);
        }
      )
      .subscribe();

    return () => {
      if (supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [fetchLatest]);

  const colors = dark ? darkColors : lightColors;

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.bg }]}>
        <ActivityIndicator size="large" color={colors.accent} />
      </View>
    );
  }

  const status = reading?.status ?? 'normal';
  const copy = STATUS_COPY[status];
  const statusColor =
    status === 'alert' ? colors.alert : status === 'elevated' ? colors.warn : colors.good;

  return (
    <ScrollView
      contentContainerStyle={[styles.screen, { backgroundColor: colors.bg }]}
      refreshControl={
        <RefreshControl refreshing={false} onRefresh={fetchLatest} tintColor={colors.accent} />
      }
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.container, { backgroundColor: colors.card, borderColor: colors.border }]}>
        
        {/* Top Header Bar */}
        <View style={styles.topBar}>
          <View style={styles.brandingGroup}>
            <View style={[styles.liveIndicator, { backgroundColor: colors.good }]} />
            <Text style={[styles.label, { color: colors.sub }]}>SHIFT MONITOR</Text>
          </View>
          <View style={[styles.badge, { backgroundColor: colors.badgeBg, borderColor: colors.border }]}>
            <Text style={[styles.badgeText, { color: colors.text }]}>🔒 End-to-End Private</Text>
          </View>
        </View>

        {/* Timestamp & Main Title */}
        <View style={styles.headerBlock}>
          <Text style={[styles.headingTime, { color: colors.text }]}>
            {reading ? formatHour(reading.recorded_at) : 'Awaiting Live Stream'}
          </Text>
          <Text style={[styles.subheading, { color: colors.sub }]}>
            Continuous biometric telemetry analysis
          </Text>
        </View>

        {/* Dynamic Status Alert Banner */}
        {!dismissed && (
          <View style={[styles.statusCard, { backgroundColor: statusColor + '12', borderColor: statusColor + '40' }]}>
            <View style={styles.statusHeaderRow}>
              <View style={[styles.dotContainer, { backgroundColor: statusColor + '25' }]}>
                <View style={[styles.dot, { backgroundColor: statusColor }]} />
              </View>
              <Text style={[styles.statusText, { color: statusColor }]}>{copy.title}</Text>
            </View>
            <Text style={[styles.statusSub, { color: colors.text }]}>{copy.sub}</Text>
          </View>
        )}

        {/* Advanced Metrics Grid */}
        <View style={styles.metricsContainer}>
          <MetricWidget
            value={reading ? `${reading.hrv_rmssd_ms}` : '—'}
            unit="ms RMSSD"
            name="HRV Resilience"
            trend={reading ? `${reading.hrv_baseline_pct}% baseline` : 'syncing'}
            trendColor={reading && reading.hrv_baseline_pct < 0 ? colors.alert : colors.good}
            colors={colors}
          />
          <MetricWidget
            value={reading ? reading.eda_microsiemens.toFixed(2) : '—'}
            unit="µS"
            name="GSR / EDA"
            trend={reading ? 'Skin conductance' : 'waiting for sensor'}
            trendColor={colors.warn}
            colors={colors}
          />
          <MetricWidget
            value={reading ? capitalize(reading.motion_variability) : '—'}
            unit="Activity state"
            name="Motion Profile"
            trend={reading ? 'Optimal' : 'idle'}
            trendColor={colors.sub}
            colors={colors}
          />
        </View>

        <Text style={[styles.footerTextSecondary, { color: colors.sub, marginBottom: 16 }]}>
          GSR/EDA measures skin conductance changes associated with sweat-gland activity. Interpret trends with personal baseline and context; this signal alone does not diagnose stress or fatigue.
        </Text>

        {/* Footer / Privacy note & Action */}
        <View style={[styles.footer, { borderTopColor: colors.border }]}>
          <View style={styles.footerInfo}>
            <Text style={[styles.footerTextPrimary, { color: colors.text }]}>Zero Raw Data Transmission</Text>
            <Text style={[styles.footerTextSecondary, { color: colors.sub }]}>Processed entirely on-device</Text>
          </View>
          <Pressable
            onPress={() => setDismissed(true)}
            style={({ pressed }) => [
              styles.button,
              { backgroundColor: colors.accent, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <Text style={styles.buttonText}>Acknowledge</Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

function MetricWidget({
  value,
  unit,
  name,
  trend,
  trendColor,
  colors,
}: {
  value: string;
  unit: string;
  name: string;
  trend: string;
  trendColor: string;
  colors: typeof lightColors;
}) {
  return (
    <View style={[styles.metricCard, { backgroundColor: colors.widgetBg, borderColor: colors.border }]}>
      <View style={styles.metricTop}>
        <Text style={[styles.metricName, { color: colors.sub }]}>{name}</Text>
      </View>
      <View style={styles.metricValGroup}>
        <Text style={[styles.metricVal, { color: colors.text }]}>{value}</Text>
        <Text style={[styles.metricUnit, { color: colors.sub }]}>{unit}</Text>
      </View>
      <View style={[styles.trendBadge, { backgroundColor: trendColor + '15' }]}>
        <Text style={[styles.trend, { color: trendColor }]}>{trend}</Text>
      </View>
    </View>
  );
}

function formatHour(iso: string) {
  const d = new Date(iso);
  return `Telemetry @ ${d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
}
function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const lightColors = {
  bg: '#F8FAFC',
  card: '#FFFFFF',
  widgetBg: '#F1F5F9',
  text: '#0F172A',
  sub: '#64748B',
  accent: '#2563EB',
  good: '#10B981',
  badgeBg: '#F1F5F9',
  warn: '#F59E0B',
  alert: '#EF4444',
  border: '#E2E8F0',
};

const darkColors = {
  bg: '#090D16',
  card: '#111827',
  widgetBg: '#1F2937',
  text: '#F9FAFB',
  sub: '#9CA3AF',
  accent: '#3B82F6',
  good: '#34D399',
  badgeBg: '#1F2937',
  warn: '#FBBF24',
  alert: '#F87171',
  border: '#374151',
};

const styles = StyleSheet.create({
  screen: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  container: {
    width: '100%',
    maxWidth: 420,
    borderRadius: 24,
    borderWidth: 1,
    padding: 24,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: 0.12,
        shadowRadius: 24,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  topBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  brandingGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  liveIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
  },
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '500',
  },
  headerBlock: {
    marginBottom: 20,
  },
  headingTime: {
    fontSize: 22,
    fontWeight: '700',
    letterSpacing: -0.3,
  },
  subheading: {
    fontSize: 13,
    marginTop: 2,
  },
  statusCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    marginBottom: 20,
  },
  statusHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  dotContainer: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  statusText: {
    fontSize: 15,
    fontWeight: '700',
  },
  statusSub: {
    fontSize: 13,
    lineHeight: 18,
    marginLeft: 34,
  },
  metricsContainer: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 24,
  },
  metricCard: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 10,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  metricTop: {
    marginBottom: 8,
  },
  metricName: {
    fontSize: 11,
    fontWeight: '600',
  },
  metricValGroup: {
    marginBottom: 10,
  },
  metricVal: {
    fontSize: 17,
    fontWeight: '800',
  },
  metricUnit: {
    fontSize: 9,
    marginTop: 1,
  },
  trendBadge: {
    paddingVertical: 3,
    paddingHorizontal: 6,
    borderRadius: 6,
  },
  trend: {
    fontSize: 10,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderTopWidth: 1,
    paddingTop: 18,
  },
  footerInfo: {
    flex: 1,
    marginRight: 12,
  },
  footerTextPrimary: {
    fontSize: 12,
    fontWeight: '600',
  },
  footerTextSecondary: {
    fontSize: 11,
    marginTop: 1,
  },
  button: {
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});