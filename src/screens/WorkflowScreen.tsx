import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import SectionHeader from '../../components/SectionHeader';
import WorkflowPanel from '../../components/WorkflowPanel';
import { color, font, space } from '../../theme/tokens';

export default function WorkflowScreen() {
  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.metricsBar}>
        <WorkMetricCard label="MEDIAN RESPONSE" value="2:18" sub="-18 sec vs target" />
        <WorkMetricCard label="ALERT ACKNOWLEDGEMENT" value="96 %" sub="% within 5 min" />
        <WorkMetricCard label="OPEN TASKS" value="27" sub="6 due in 30 min" />
        <WorkMetricCard label="FATIGUE RISK" value="2" sub="Clinicians elevated" statusColor="#F0555E" />
      </View>

      <WorkflowPanel
        node={{
          id: 'ward-7-workflow',
          ward_id: 'ward-7',
          staff_fatigue_index: 68,
          call_bell_latency_sec: 42,
          aggregate_motion_density: 3.4,
        }}
      />

      <View style={styles.lowerSplit}>
        <View style={styles.teamBox}>
          <SectionHeader title="Team workload & fatigue" subtitle="Open staffing view" />
          <TeamRow name="Priya Nair, RN" role="Charge Nurse · Ward 7" workload="72%" status="LOW" time="Break 11:30" />
          <TeamRow name="Mateo Silva, RN" role="Registered Nurse · Beds 01-08" workload="92%" status="ELEVATED" time="Break 12:00" warn />
          <TeamRow name="Leah Chen, RN" role="Registered Nurse · Beds 09-16" workload="64%" status="MODERATE" time="Break 11:30" />
          <TeamRow name="Owen Patel, CNA" role="Care Assistant · Ward Support" workload="64%" status="LOW" time="Break 12:00" />
        </View>

        <View style={styles.actionsBox}>
          <SectionHeader title="Recommended actions" />
          <ActionRow title="Rotate high-load assignment" sub="Move Bed 05-08 to Priya after 11:00" />
          <ActionRow title="Protect overdue break" sub="Mateo has been active 4.5h without break." alert />
          <ActionRow title="Batch low-priority tasks" sub="14 tasks can be grouped into the 11:30 round." />
        </View>
      </View>
    </ScrollView>
  );
}

function WorkMetricCard({ label, value, sub, statusColor }: { label: string; value: string; sub: string; statusColor?: string }) {
  return (
    <View style={styles.metricCard}>
      <View style={styles.metricHeaderRow}>
        <Text style={styles.metricLabel}>{label}</Text>
        {statusColor ? <View style={[styles.statusDot, { backgroundColor: statusColor }]} /> : null}
      </View>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricSub}>{sub}</Text>
    </View>
  );
}

function TeamRow({ name, role, workload, status, time, warn = false }: { name: string; role: string; workload: string; status: string; time: string; warn?: boolean }) {
  return (
    <View style={styles.teamRow}>
      <View style={styles.teamTextWrap}>
        <Text style={styles.teamName}>{name}</Text>
        <Text style={styles.teamRole}>{role}</Text>
      </View>
      <View style={styles.teamMeta}>
        <Text style={styles.workloadText}>WORKLOAD {workload}</Text>
        <View style={[styles.statusPill, warn && styles.warnPill]}>
          <Text style={[styles.statusText, warn && styles.warnText]}>{status}</Text>
        </View>
        <Text style={styles.breakText}>{time}</Text>
      </View>
    </View>
  );
}

function ActionRow({ title, sub, alert = false }: { title: string; sub: string; alert?: boolean }) {
  return (
    <View style={[styles.actionRow, alert && styles.alertActionRow]}>
      <Text style={styles.actionIcon}>{alert ? '🚨' : '⚡'}</Text>
      <View style={styles.actionTextWrap}>
        <Text style={styles.actionTitle}>{title}</Text>
        <Text style={styles.actionSub}>{sub}</Text>
      </View>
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
  metricHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  metricLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
    letterSpacing: 0.8,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  metricValue: {
    fontFamily: font.displayBold,
    fontSize: 28,
    color: color.textPrimary,
  },
  metricSub: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textSecondary,
    marginTop: 2,
  },
  lowerSplit: {
    flexDirection: 'row',
    gap: space.md,
  },
  teamBox: {
    flex: 1.5,
    backgroundColor: color.surface || '#111827',
    borderRadius: 16,
    padding: space.md,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
    gap: space.sm,
  },
  actionsBox: {
    flex: 1,
    backgroundColor: color.surface || '#111827',
    borderRadius: 16,
    padding: space.md,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
    gap: space.sm,
  },
  teamRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: space.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
  teamTextWrap: {
    flex: 1,
  },
  teamName: {
    fontFamily: font.displaySemibold,
    fontSize: 13,
    color: color.textPrimary,
  },
  teamRole: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
  },
  teamMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  workloadText: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textSecondary,
  },
  statusPill: {
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  warnPill: {
    backgroundColor: 'rgba(240, 85, 94, 0.15)',
  },
  statusText: {
    fontFamily: font.displaySemibold,
    fontSize: 9,
    color: '#10B981',
  },
  warnText: {
    color: '#F0555E',
  },
  breakText: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textTertiary,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: space.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
    gap: space.sm,
  },
  alertActionRow: {
    borderColor: 'rgba(240, 85, 94, 0.3)',
    backgroundColor: 'rgba(240, 85, 94, 0.05)',
  },
  actionIcon: {
    fontSize: 14,
  },
  actionTextWrap: {
    flex: 1,
  },
  actionTitle: {
    fontFamily: font.displaySemibold,
    fontSize: 12,
    color: color.textPrimary,
  },
  actionSub: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
  },
});
