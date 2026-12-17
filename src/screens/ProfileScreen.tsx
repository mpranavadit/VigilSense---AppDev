import React, { useState } from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';

import SectionHeader from '../../components/SectionHeader';
import { color, font, space } from '../../theme/tokens';

export default function ProfileScreen() {
  const [notif1, setNotif1] = useState(true);
  const [notif2, setNotif2] = useState(true);
  const [notif3, setNotif3] = useState(false);
  const [notif4, setNotif4] = useState(true);

  const [safe1, setSafe1] = useState(true);
  const [safe2, setSafe2] = useState(true);

  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.profileCard}>
        <View style={styles.avatarBox}>
          <Text style={styles.avatarText}>AR</Text>
        </View>

        <View style={styles.profileInfo}>
          <View style={styles.nameRow}>
            <Text style={styles.doctorName}>Dr. Amara Reyes</Text>
            <View style={styles.onShiftBadge}>
              <View style={styles.shiftDot} />
              <Text style={styles.shiftText}>ON SHIFT</Text>
            </View>
          </View>
          <Text style={styles.doctorSub}>Attending physician · Internal medicine</Text>
          <Text style={styles.doctorSub}>North Campus · Ward 7 · API ending 1863</Text>
          <View style={styles.pillRow}>
            <Text style={styles.miniPill}>Telemetry passthrough</Text>
            <Text style={styles.miniPill}>Rapid response</Text>
            <Text style={styles.miniPill}>Ward admin</Text>
          </View>
        </View>

        <View style={styles.shiftTimerBox}>
          <Text style={styles.timerLabel}>CURRENT SHIFT</Text>
          <Text style={styles.timerValue}>04:42</Text>
          <Text style={styles.timerSub}>remaining</Text>
        </View>
      </View>

      <View style={styles.middleSplit}>
        <View style={styles.cardBox}>
          <SectionHeader title="Clinical identity" subtitle="Verified 28 Sep 2026" />
          <IdentityRow label="CLINICAL EMAIL" value="amara.reyes@northcampus.org" action="Edit" />
          <IdentityRow label="EMPLOYEE ID" value="NC-44721 · Physician staff" />
          <IdentityRow label="PRIMARY ASSIGNMENT" value="Ward 7 - Telemetry and step-down" action="Change" />
          <IdentityRow label="CLINICAL LICENSE" value="MD · State active through Aug 2028" />
        </View>

        <View style={styles.cardBox}>
          <SectionHeader title="Notification routing" subtitle="Ward 7" />
          <ToggleRow label="Priority clinical alerts" sub="Direct push through classify telemetry events" value={notif1} onValueChange={setNotif1} />
          <ToggleRow label="Patient deterioration" sub="Predictive risk changes and anomaly spikes" value={notif2} onValueChange={setNotif2} />
          <ToggleRow label="Environmental thresholds" sub="Air quality, noise, and isolation pressure" value={notif3} onValueChange={setNotif3} />
          <ToggleRow label="Team workload" sub="Fatigue safeguards and staffing updates" value={notif4} onValueChange={setNotif4} />
        </View>
      </View>

      <View style={styles.middleSplit}>
        <View style={styles.cardBox}>
          <SectionHeader title="Fatigue safeguards" subtitle="Personalized recommendations · LOW RISK" />
          <View style={styles.fatigueGrid}>
            <FatigueMetric label="TIME ASLEEP" value="7h 18m" sub="Within target" />
            <FatigueMetric label="WORKLOAD" value="63%" sub="Moderate demand" />
            <FatigueMetric label="RECOVERY SCORE" value="82" sub="Good recovery" />
          </View>
          <ToggleRow label="Protected break reminders" sub="Notify me 15 minutes before a scheduled break" value={safe1} onValueChange={setSafe1} />
          <ToggleRow label="Post-call recovery check" sub="Prompt a brief readiness check after overnight call" value={safe2} onValueChange={setSafe2} />
        </View>

        <View style={styles.cardBox}>
          <SectionHeader title="Security & access" subtitle="HIPAA audit enabled" />
          <View style={styles.secBox}>
            <Text style={styles.secTitle}>Account protected</Text>
            <Text style={styles.secSub}>Passkey and authenticator verified</Text>
            <Text style={styles.secureStatus}>SECURE</Text>
          </View>
          <IdentityRow label="LAST SIGN IN" value="Today · 05:47 · Workstation W7-03" />
          <IdentityRow label="SINGLE SIGN-ON" value="North Campus SAML 2.0" action="Manage" />
          <IdentityRow label="ACTIVE SESSIONS" value="2 trusted clinical workstations" action="Review" />
        </View>
      </View>
    </ScrollView>
  );
}

function IdentityRow({ label, value, action }: { label: string; value: string; action?: string }) {
  return (
    <View style={styles.idRow}>
      <View style={styles.idTextWrap}>
        <Text style={styles.idLabel}>{label}</Text>
        <Text style={styles.idValue}>{value}</Text>
      </View>
      {action ? <Text style={styles.actionText}>{action}</Text> : null}
    </View>
  );
}

function ToggleRow({ label, sub, value, onValueChange }: { label: string; sub: string; value: boolean; onValueChange: (v: boolean) => void }) {
  return (
    <View style={styles.toggleRow}>
      <View style={styles.toggleTextWrap}>
        <Text style={styles.toggleTitle}>{label}</Text>
        <Text style={styles.toggleSub}>{sub}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#262C38', true: '#10B981' }}
        thumbColor="#fff"
      />
    </View>
  );
}

function FatigueMetric({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <View style={styles.fatigueCard}>
      <Text style={styles.fLabel}>{label}</Text>
      <Text style={styles.fValue}>{value}</Text>
      <Text style={styles.fSub}>{sub}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: space.lg,
    backgroundColor: color.background || '#090D16',
    gap: space.lg,
  },
  profileCard: {
    flexDirection: 'row',
    backgroundColor: color.surface || '#111827',
    borderRadius: 16,
    padding: space.lg,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
    gap: space.lg,
  },
  avatarBox: {
    width: 64,
    height: 64,
    borderRadius: 16,
    backgroundColor: '#1E293B',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#334155',
  },
  avatarText: {
    fontFamily: font.displayBold,
    fontSize: 20,
    color: '#10B981',
  },
  profileInfo: {
    flex: 1,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginBottom: 4,
  },
  doctorName: {
    fontFamily: font.displayBold,
    fontSize: 20,
    color: color.textPrimary,
  },
  onShiftBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.15)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    gap: 4,
  },
  shiftDot: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    backgroundColor: '#10B981',
  },
  shiftText: {
    fontFamily: font.displaySemibold,
    fontSize: 9,
    color: '#10B981',
  },
  doctorSub: {
    fontFamily: font.display,
    fontSize: 11,
    color: color.textTertiary,
  },
  pillRow: {
    flexDirection: 'row',
    gap: space.xs,
    marginTop: space.sm,
    flexWrap: 'wrap',
  },
  miniPill: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.textSecondary,
    backgroundColor: 'rgba(255,255,255,0.040)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
  shiftTimerBox: {
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: space.md,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
  timerLabel: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
  },
  timerValue: {
    fontFamily: font.monoSemibold,
    fontSize: 22,
    color: color.textPrimary,
  },
  timerSub: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textSecondary,
  },
  middleSplit: {
    flexDirection: 'row',
    gap: space.md,
  },
  cardBox: {
    flex: 1,
    backgroundColor: color.surface || '#111827',
    borderRadius: 16,
    padding: space.md,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
    gap: space.sm,
  },
  idRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: space.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
  idTextWrap: {
    flex: 1,
  },
  idLabel: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
  },
  idValue: {
    fontFamily: font.monoSemibold,
    fontSize: 11,
    color: color.textPrimary,
    marginTop: 2,
  },
  actionText: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: '#10B981',
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: space.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
  toggleTextWrap: {
    flex: 1,
  },
  toggleTitle: {
    fontFamily: font.displaySemibold,
    fontSize: 12,
    color: color.textPrimary,
  },
  toggleSub: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
  },
  fatigueGrid: {
    flexDirection: 'row',
    gap: space.sm,
    marginBottom: space.sm,
  },
  fatigueCard: {
    flex: 1,
    backgroundColor: 'rgba(255,255,255,0.02)',
    padding: space.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.hairline || '#1F2937',
  },
  fLabel: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
  },
  fValue: {
    fontFamily: font.monoSemibold,
    fontSize: 16,
    color: color.textPrimary,
  },
  fSub: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textSecondary,
  },
  secBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'rgba(16, 185, 129, 0.05)',
    padding: space.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.2)',
  },
  secTitle: {
    fontFamily: font.displaySemibold,
    fontSize: 12,
    color: color.textPrimary,
  },
  secSub: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
  },
  secureStatus: {
    fontFamily: font.displayBold,
    fontSize: 10,
    color: '#10B981',
  },
});
