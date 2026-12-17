import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Platform,
  TextInput,
} from 'react-native';

import { color, font, space, FatigueStatus } from '../../theme/tokens';
import StatusHero from './StatusHero';
import SectionHeader from '../../components/SectionHeader';
import PatientBedCard from '../../components/PatientBedCard';
import EnvironmentalPanel from '../../components/EnvironmentalPanel';
import WorkflowPanel from '../../components/WorkflowPanel';
import type { AlertEvent, EnvironmentalNode, PatientNode, WorkflowNode } from '../server/ward';
import WardCommandScreen from './WardCommandScreen';
import EnvironmentScreen from './EnvironmentScreen';
import WorkflowScreen from './WorkflowScreen';
import ProfileScreen from './ProfileScreen';

// --- Types ---
export interface PatientBed {
  id: string;
  bedNumber: string;
  patientName: string;
  score: number; // 0 - 100
  heartRate: number;
  spo2: number;
  status: FatigueStatus;
}

type DashboardTab = 'overview' | 'patients' | 'environment' | 'workflow' | 'alerts' | 'profile';
type PatientFilter = 'all' | 'critical' | 'watch' | 'normal';

const MOCK_USER = {
  name: 'Dr. Sarah Nguyen',
  role: 'Lead Clinician',
  department: 'Critical Care Unit',
  hospitalName: 'North Valley General Hospital',
  gender: 'Female' as 'Male' | 'Female',
  email: 'sarah.nguyen@ward3b.med',
  phone: '+1 (415) 555-0192',
  initials: 'SN',
};

// --- Sample Ward Data ---
const MOCK_PATIENTS: PatientNode[] = [
  {
    id: 'p-101',
    ward_id: 'ward-3b',
    bed_id: 'Bed 101',
    patient_alias: 'John Doe',
    hrv_suppression_index: 0.83,
    spo2_percentage: 91,
    heart_rate_bpm: 115,
    anomaly_score: 82,
  },
  {
    id: 'p-102',
    ward_id: 'ward-3b',
    bed_id: 'Bed 102',
    patient_alias: 'Jane Smith',
    hrv_suppression_index: 0.62,
    spo2_percentage: 94,
    heart_rate_bpm: 88,
    anomaly_score: 55,
  },
  {
    id: 'p-103',
    ward_id: 'ward-3b',
    bed_id: 'Bed 103',
    patient_alias: 'Robert Johnson',
    hrv_suppression_index: 0.18,
    spo2_percentage: 98,
    heart_rate_bpm: 72,
    anomaly_score: 18,
  },
  {
    id: 'p-104',
    ward_id: 'ward-3b',
    bed_id: 'Bed 104',
    patient_alias: 'Emily Davis',
    hrv_suppression_index: 0.09,
    spo2_percentage: 99,
    heart_rate_bpm: 68,
    anomaly_score: 12,
  },
];

const MOCK_ENVIRONMENT: EnvironmentalNode[] = [
  {
    id: 'env-101',
    ward_id: 'ward-3b',
    room_id: 'Room 3A',
    temperature_c: 25.9,
    relative_humidity: 62,
    air_quality_index: 118,
    pathogen_survival_risk: 64,
  },
  {
    id: 'env-102',
    ward_id: 'ward-3b',
    room_id: 'Room 3B',
    temperature_c: 23.5,
    relative_humidity: 48,
    air_quality_index: 72,
    pathogen_survival_risk: 28,
  },
  {
    id: 'env-103',
    ward_id: 'ward-3b',
    room_id: 'Room 3C',
    temperature_c: 26.6,
    relative_humidity: 69,
    air_quality_index: 126,
    pathogen_survival_risk: 78,
  },
];

const MOCK_WORKFLOW: WorkflowNode = {
  id: 'wf-3b',
  ward_id: 'ward-3b',
  aggregate_motion_density: 4.6,
  call_bell_latency_sec: 52,
  staff_fatigue_index: 73,
};

const MOCK_ALERTS: AlertEvent[] = [
  {
    id: 'alert-101',
    ward_id: 'ward-3b',
    title: 'High fatigue risk',
    message: 'Patient in Bed 101 shows elevated HRV suppression and delayed oxygen recovery.',
    severity: 'alert',
    source: 'Bed 101 telemetry',
    patient_id: 'p-101',
  },
  {
    id: 'alert-102',
    ward_id: 'ward-3b',
    title: 'Room air quality warning',
    message: 'Room 3C remains above target AQI threshold and requires ventilation review.',
    severity: 'elevated',
    source: 'Environmental sensor',
  },
  {
    id: 'alert-103',
    ward_id: 'ward-3b',
    title: 'Staff response delay',
    message: 'Call-bell latency increased above the configured safeguard threshold.',
    severity: 'normal',
    source: 'Workflow monitor',
  },
];

export default function WardDashboardScreen() {
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [selectedPatientId, setSelectedPatientId] = useState<string | null>(MOCK_PATIENTS[0]?.id ?? null);
  const [profile, setProfile] = useState(MOCK_USER);
  const [patientSearch, setPatientSearch] = useState('');
  const [patientFilter, setPatientFilter] = useState<PatientFilter>('all');

  const selectedPatient = MOCK_PATIENTS.find((patient) => patient.id === selectedPatientId) ?? MOCK_PATIENTS[0];

  const filteredPatients = MOCK_PATIENTS.filter((patient) => {
    const matchesSearch = patient.patient_alias.toLowerCase().includes(patientSearch.toLowerCase());
    const status = getPatientStatus(patient.anomaly_score);
    const matchesFilter = patientFilter === 'all' || status === patientFilter;
    return matchesSearch && matchesFilter;
  });

  const criticalPatients = filteredPatients.filter((patient) => getPatientStatus(patient.anomaly_score) === 'critical');
  const normalPatients = filteredPatients.filter((patient) => getPatientStatus(patient.anomaly_score) === 'normal');

  const visiblePatients = filteredPatients.length > 0 ? filteredPatients : MOCK_PATIENTS;

  const criticalCount = MOCK_PATIENTS.filter((p) => p.anomaly_score >= 70).length;
  const envRiskCount = MOCK_ENVIRONMENT.filter(
    (room) => room.pathogen_survival_risk > 50 || room.air_quality_index > 100
  ).length;
  const overallStatus: FatigueStatus = criticalCount > 0 ? 'alert' : 'normal';

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 600);
  };

  const tabs: { key: DashboardTab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'patients', label: 'Patients' },
    { key: 'environment', label: 'Environment' },
    { key: 'workflow', label: 'Workflow' },
    { key: 'alerts', label: 'Alerts' },
    { key: 'profile', label: 'Profile' },
  ];

  const alertCount = MOCK_ALERTS.filter((alert) => alert.severity !== 'normal').length;

  const handleAlertsPress = () => setActiveTab('alerts');

  const handlePatientFilterChange = (filter: PatientFilter) => {
    setPatientFilter(filter);
    setPatientSearch('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.backgroundGlowA} />
      <View style={styles.backgroundGlowB} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={color.accent} />}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <View style={styles.headerBadgeRow}>
            <View style={styles.liveIndicatorDot} />
            <Text style={styles.headerSuperTag}>DIGITAL TWIN TELEMETRY</Text>
          </View>
          <View style={styles.headerRow}>
            <View style={styles.headerTitleBlock}>
              <Text style={styles.headerTitle}>Ward 3B Command</Text>
              <Text style={styles.headerSub}>Live patient & facility monitoring array</Text>
            </View>
            <TouchableOpacity activeOpacity={0.9} onPress={handleAlertsPress} style={styles.alertButton}>
              <Text style={styles.alertButtonText}>Alerts</Text>
              <View style={styles.alertButtonBadge}>
                <Text style={styles.alertButtonBadgeText}>{alertCount}</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.tabRow}>
          {tabs.map((tab) => {
            const selected = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                activeOpacity={0.8}
                onPress={() => setActiveTab(tab.key)}
                style={[styles.tab, selected && styles.tabActive]}
              >
                <Text style={[styles.tabText, selected && styles.tabTextActive]}>{tab.label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={styles.selectorStrip}>
          <Text style={styles.selectorLabel}>Active view</Text>
          <Text style={styles.selectorValue}>{tabs.find((tab) => tab.key === activeTab)?.label ?? 'Overview'}</Text>
        </View>

        {activeTab === 'overview' && (
          <WardCommandScreen />
        )}

        {activeTab === 'alerts' && (
          <>
            <SectionHeader title="Alert Feed" subtitle="Incoming ward issues, intervention triggers, and staffing escalations" badgeCount={alertCount} />

            <View style={styles.alertList}>
              {MOCK_ALERTS.map((alert) => (
                <AlertCard key={alert.id} alert={alert} />
              ))}
            </View>
          </>
        )}

        {activeTab === 'patients' && (
          <>
            <SectionHeader title="Patient Monitoring" subtitle="Isolated patient bed telemetry across every monitored room" badgeCount={MOCK_PATIENTS.length} />

            {selectedPatient && (
              <View style={styles.patientFocusPanel}>
                <Text style={styles.focusLabel}>Selected Patient</Text>
                <Text style={styles.focusTitle}>{selectedPatient.patient_alias}</Text>
                <View style={styles.focusRow}>
                  <Text style={styles.focusMetric}>{selectedPatient.bed_id}</Text>
                  <Text style={styles.focusMetric}>{selectedPatient.heart_rate_bpm} bpm</Text>
                  <Text style={styles.focusMetric}>{selectedPatient.spo2_percentage}% SpO2</Text>
                </View>
              </View>
            )}

            <View style={styles.patientFilterRow}>
              <TouchableOpacity onPress={() => handlePatientFilterChange('all')} style={[styles.filterButton, patientFilter === 'all' && styles.filterButtonActive]}>
                <Text style={[styles.filterButtonText, patientFilter === 'all' && styles.filterButtonTextActive]}>All</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handlePatientFilterChange('critical')} style={[styles.filterButton, patientFilter === 'critical' && styles.filterButtonActive]}>
                <Text style={[styles.filterButtonText, patientFilter === 'critical' && styles.filterButtonTextActive]}>Critical</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handlePatientFilterChange('watch')} style={[styles.filterButton, patientFilter === 'watch' && styles.filterButtonActive]}>
                <Text style={[styles.filterButtonText, patientFilter === 'watch' && styles.filterButtonTextActive]}>Watch</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => handlePatientFilterChange('normal')} style={[styles.filterButton, patientFilter === 'normal' && styles.filterButtonActive]}>
                <Text style={[styles.filterButtonText, patientFilter === 'normal' && styles.filterButtonTextActive]}>Normal</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.searchBar}>
              <TextInput value={patientSearch} onChangeText={setPatientSearch} placeholder="Search patients..." placeholderTextColor={color.textTertiary} style={styles.searchInput} />
            </View>

            <View style={styles.list}>
              {visiblePatients.map((patient) => (
                <PatientBedCard
                  key={patient.id}
                  node={patient}
                  isSelected={selectedPatientId === patient.id}
                  onPress={(node) => setSelectedPatientId(node.id)}
                />
              ))}
            </View>
          </>
        )}

        {activeTab === 'environment' && (
          <EnvironmentScreen />
        )}

        {activeTab === 'workflow' && (
          <WorkflowScreen />
        )}

        {activeTab === 'profile' && (
          <ProfileScreen />
        )}

        {activeTab === 'overview' && (
          <>
            <StatusHero
              status={overallStatus}
              title="System Status"
              customMessage={
                criticalCount > 0
                  ? `${criticalCount} patient(s) require immediate clinical intervention due to elevated risk triggers.`
                  : 'All monitored ward parameters are operating within safe baseline ranges.'
              }
            />

            <View style={styles.commandCenter}>
              <View style={styles.commandHeaderRow}>
                <View>
                  <Text style={styles.commandEyebrow}>COMMAND CENTER</Text>
                  <Text style={styles.commandTitle}>Ward 3B overview</Text>
                </View>
                <View style={styles.commandSyncPill}>
                  <View style={styles.liveIndicatorDotSmall} />
                  <Text style={styles.commandSyncText}>LIVE</Text>
                </View>
              </View>

              <View style={styles.commandSummaryRow}>
                <SummaryCard label="Critical" value={criticalCount.toString()} detail="patients" tone="alert" />
                <SummaryCard label="Air risk" value={envRiskCount.toString()} detail="rooms" tone="elevated" />
                <SummaryCard label="Staff load" value={`${MOCK_WORKFLOW.staff_fatigue_index}%`} detail="fatigue" tone="normal" />
              </View>

              <View style={styles.commandBody}>
                <View style={styles.commandPrimaryPanel}>
                  <Text style={styles.primaryPanelLabel}>Selected patient</Text>
                  {selectedPatient && (
                    <>
                      <Text style={styles.primaryPanelName}>{selectedPatient.patient_alias}</Text>
                      <Text style={styles.primaryPanelMeta}>
                        {selectedPatient.bed_id} • {selectedPatient.heart_rate_bpm} bpm • {selectedPatient.spo2_percentage}% SpO2
                      </Text>
                      <View style={styles.primaryPanelMetricRow}>
                        <MetricPill label="HR" value={`${selectedPatient.heart_rate_bpm}`} />
                        <MetricPill label="SpO2" value={`${selectedPatient.spo2_percentage}%`} />
                        <MetricPill label="Risk" value={`${selectedPatient.anomaly_score}`} />
                      </View>
                    </>
                  )}
                </View>

                <View style={styles.commandSidePanel}>
                  <Text style={styles.sidePanelLabel}>Alert queue</Text>
                  {MOCK_ALERTS.slice(0, 3).map((alert) => (
                    <View key={alert.id} style={styles.alertInlineRow}>
                      <View
                        style={[
                          styles.alertInlineDot,
                          {
                            backgroundColor:
                              alert.severity === 'alert'
                                ? color.alert
                                : alert.severity === 'elevated'
                                  ? color.elevated
                                  : color.normal,
                          },
                        ]}
                      />
                      <View style={styles.alertInlineTextWrap}>
                        <Text style={styles.alertInlineTitle}>{alert.title}</Text>
                        <Text style={styles.alertInlineMeta}>{alert.source}</Text>
                      </View>
                    </View>
                  ))}
                </View>
              </View>

              <View style={styles.commandEnvironmentRow}>
                {MOCK_ENVIRONMENT.map((room) => (
                  <View key={room.id} style={styles.environmentInlineCard}>
                    <Text style={styles.environmentRoom}>{room.room_id}</Text>
                    <Text style={styles.environmentValue}>{room.air_quality_index}</Text>
                    <Text style={styles.environmentSub}>AQI</Text>
                  </View>
                ))}
              </View>

              <View style={styles.commandWorkflowBlock}>
                <Text style={styles.workflowLabel}>Workflow status</Text>
                <View style={styles.workflowInlineRow}>
                  <Text style={styles.workflowMetric}>{MOCK_WORKFLOW.call_bell_latency_sec}s</Text>
                  <Text style={styles.workflowMetric}>{MOCK_WORKFLOW.staff_fatigue_index}%</Text>
                  <Text style={styles.workflowMetric}>{MOCK_WORKFLOW.aggregate_motion_density.toFixed(1)}md</Text>
                </View>
              </View>
            </View>

            <SectionHeader title="Patient Occupancy Array" subtitle="Current live severity and biometric trend review" badgeCount={MOCK_PATIENTS.length} />
            <View style={styles.list}>
              {MOCK_PATIENTS.slice(0, 2).map((patient) => (
                <PatientBedCard
                  key={patient.id}
                  node={patient}
                  isSelected={selectedPatientId === patient.id}
                  onPress={(node) => setSelectedPatientId(node.id)}
                />
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </View>
  );
}

function MetricPill({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.metricPill}>
      <Text style={styles.metricPillLabel}>{label}</Text>
      <Text style={styles.metricPillValue}>{value}</Text>
    </View>
  );
}

function AlertCard({ alert }: { alert: AlertEvent }) {
  const accent = alert.severity === 'alert' ? color.alert : alert.severity === 'elevated' ? color.elevated : color.normal;

  return (
    <View style={[styles.alertCard, { borderColor: accent + '40' }]}> 
      <View style={[styles.alertHeader, { backgroundColor: accent + '12' }]}> 
        <View style={[styles.alertDot, { backgroundColor: accent }]} />
        <Text style={[styles.alertSeverity, { color: accent }]}>{alert.severity.toUpperCase()}</Text>
      </View>

      <Text style={styles.alertTitle}>{alert.title}</Text>
      <Text style={styles.alertMessage}>{alert.message}</Text>

      <View style={styles.alertMetaRow}>
        <Text style={styles.alertSource}>{alert.source}</Text>
        <Text style={styles.alertTimestamp}>{alert.created_at ? new Date(alert.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'NOW'}</Text>
      </View>
    </View>
  );
}

function ProfileField({ label, value, onChangeText }: { label: string; value: string; onChangeText: (value: string) => void }) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput value={value} onChangeText={onChangeText} style={styles.fieldInput} placeholderTextColor={color.textTertiary} />
    </View>
  );
}

function SummaryCard({ label, value, detail, tone }: { label: string; value: string; detail: string; tone: 'alert' | 'elevated' | 'normal' }) {
  const accent = tone === 'alert' ? color.alert : tone === 'elevated' ? color.elevated : color.normal;

  return (
    <View style={[styles.summaryCard, { borderColor: accent + '35' }]}> 
      <Text style={styles.summaryLabel}>{label}</Text>
      <Text style={[styles.summaryValue, { color: accent }]}>{value}</Text>
      <Text style={styles.summaryDetail}>{detail}</Text>
    </View>
  );
}

const getPatientStatus = (score: number): 'critical' | 'normal' | 'watch' => {
  if (score >= 70) return 'critical';
  if (score <= 35) return 'normal';
  return 'watch';
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#040B10',
    overflow: 'hidden',
  },
  backgroundGlowA: {
    position: 'absolute',
    top: -120,
    right: -90,
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: '#0B4A63',
    opacity: 0.18,
  },
  backgroundGlowB: {
    position: 'absolute',
    left: -150,
    bottom: -130,
    width: 420,
    height: 420,
    borderRadius: 210,
    backgroundColor: '#147B68',
    opacity: 0.12,
  },
  scrollContent: {
    paddingBottom: space.xxl,
  },
  header: {
    paddingHorizontal: space.lg,
    paddingTop: space.md,
    paddingBottom: space.xs,
  },
  headerBadgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 4,
  },
  liveIndicatorDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
    shadowOpacity: 0.9,
    shadowRadius: 8,
  },
  headerSuperTag: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
    letterSpacing: 1.2,
  },
  headerTitle: {
    fontFamily: font.displayBold,
    fontSize: 22,
    color: color.textPrimary,
  },
  headerSub: {
    fontFamily: font.mono,
    fontSize: 11,
    color: color.textSecondary,
    marginTop: 2,
  },
  tabRow: {
    flexDirection: 'row',
    paddingHorizontal: space.lg,
    gap: 8,
    marginTop: space.xs,
    marginBottom: space.sm,
    alignItems: 'center',
  },
  tab: {
    flex: 1,
    minHeight: 42,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#233744',
    backgroundColor: 'rgba(11,19,25,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
  },
  tabActive: {
    backgroundColor: '#0C2A31',
    borderColor: '#51D0AD',
    shadowColor: '#51D0AD',
    shadowOpacity: 0.24,
    shadowRadius: 10,
  },
  tabText: {
    fontFamily: font.displaySemibold,
    fontSize: 10,
    color: color.textSecondary,
    letterSpacing: 0.2,
  },
  tabTextActive: {
    color: color.textPrimary,
    fontSize: 11,
  },
  summaryCard: {
    flex: 1,
    backgroundColor: 'rgba(13,22,28,0.96)',
    borderRadius: 16,
    borderWidth: 1,
    padding: space.md,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.14,
        shadowRadius: 8,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  summaryLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  summaryValue: {
    fontFamily: font.displayBold,
    fontSize: 28,
    marginTop: 8,
  },
  summaryDetail: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
    marginTop: 4,
  },
  commandCenter: {
    marginHorizontal: space.lg,
    marginBottom: space.md,
    backgroundColor: 'rgba(13,22,28,0.96)',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#2C4959',
    padding: space.md,
  },
  commandHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  commandEyebrow: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  commandTitle: {
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.textPrimary,
  },
  commandSyncPill: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
    paddingHorizontal: 8,
    borderRadius: 12,
    backgroundColor: 'rgba(10,17,22,0.9)',
    borderWidth: 1,
    borderColor: '#2A3D4B',
  },
  liveIndicatorDotSmall: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#10B981',
    marginRight: 4,
  },
  commandSyncText: {
    fontFamily: font.display,
    fontSize: 12,
    color: color.textPrimary,
  },
  commandSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  commandBody: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  commandPrimaryPanel: {
    flex: 1,
    backgroundColor: 'rgba(9,17,22,0.95)',
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginRight: 8,
  },
  primaryPanelLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 8,
  },
  primaryPanelName: {
    fontFamily: font.displayBold,
    fontSize: 18,
    color: color.textPrimary,
    marginBottom: 4,
  },
  primaryPanelMeta: {
    fontFamily: font.mono,
    fontSize: 12,
    color: color.textSecondary,
    marginBottom: 12,
  },
  primaryPanelMetricRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  commandSidePanel: {
    width: 120,
    backgroundColor: 'rgba(9,17,22,0.95)',
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  sidePanelLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 12,
  },
  alertInlineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  alertInlineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  alertInlineTextWrap: {
    flex: 1,
  },
  alertInlineTitle: {
    fontFamily: font.display,
    fontSize: 14,
    color: color.textPrimary,
  },
  alertInlineMeta: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textTertiary,
  },
  commandEnvironmentRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  environmentInlineCard: {
    flex: 1,
    backgroundColor: 'rgba(10,17,22,0.9)',
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
    marginRight: 8,
    alignItems: 'center',
  },
  environmentRoom: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textSecondary,
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  environmentValue: {
    fontFamily: font.displayBold,
    fontSize: 20,
    color: color.textPrimary,
    marginTop: 6,
  },
  environmentSub: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
    marginTop: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  commandWorkflowBlock: {
    backgroundColor: 'rgba(10,17,22,0.9)',
    borderRadius: 12,
    borderWidth: 1,
    padding: 16,
  },
  workflowLabel: {
    fontFamily: font.displayBold,
    fontSize: 12,
    color: color.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    marginBottom: 10,
  },
  workflowInlineRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    gap: 8,
  },
  workflowMetric: {
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.textPrimary,
    textAlign: 'center',
  },
  list: {
    paddingHorizontal: space.lg,
    gap: space.md,
  },
  patientFocusPanel: {
    marginHorizontal: space.lg,
    marginBottom: space.md,
    backgroundColor: 'rgba(13,22,28,0.96)',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#2C4859',
    padding: space.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
  },
  focusLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  focusTitle: {
    fontFamily: font.displayBold,
    fontSize: 22,
    color: color.textPrimary,
    marginTop: 6,
  },
  focusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 10,
    gap: 8,
    flexWrap: 'wrap',
  },
  focusMetric: {
    fontFamily: font.mono,
    fontSize: 11,
    color: color.textSecondary,
    backgroundColor: 'rgba(10,17,22,0.9)',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: '#2A3D4B',
  },
  alertList: {
    paddingHorizontal: space.lg,
    gap: space.md,
  },
  alertCard: {
    backgroundColor: 'rgba(14,22,28,0.96)',
    borderRadius: 16,
    borderWidth: 1,
    padding: space.md,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
  },
  alertHeader: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginBottom: 10,
    gap: 6,
  },
  alertDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  alertSeverity: {
    fontFamily: font.displayBold,
    fontSize: 10,
    letterSpacing: 0.8,
  },
  alertTitle: {
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.textPrimary,
  },
  alertMessage: {
    fontFamily: font.display,
    fontSize: 12,
    color: color.textSecondary,
    marginTop: 6,
    lineHeight: 18,
  },
  alertMetaRow: {
    marginTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  alertSource: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textTertiary,
    flex: 1,
  },
  alertTimestamp: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textTertiary,
  },
  profileCard: {
    marginHorizontal: space.lg,
    backgroundColor: 'rgba(13,22,28,0.96)',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#2D495B',
    padding: space.lg,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 14,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: space.lg,
  },
  avatarWrap: {
    width: 76,
    height: 76,
    borderRadius: 38,
    backgroundColor: '#123B38',
    borderWidth: 1,
    borderColor: '#52D1B0',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#52D1B0',
    shadowOpacity: 0.3,
    shadowRadius: 12,
  },
  avatarText: {
    fontFamily: font.displayBold,
    fontSize: 24,
    color: color.textPrimary,
  },
  profileHeaderText: {
    marginLeft: space.md,
    flex: 1,
  },
  profileName: {
    fontFamily: font.displayBold,
    fontSize: 22,
    color: color.textPrimary,
  },
  profileRole: {
    marginTop: 4,
    fontFamily: font.display,
    fontSize: 12,
    color: color.textSecondary,
  },
  profileFields: {
    gap: space.md,
  },
  fieldWrap: {
    gap: 8,
  },
  fieldLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  fieldInput: {
    backgroundColor: 'rgba(10,17,22,0.95)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A3D4B',
    paddingHorizontal: 12,
    paddingVertical: 12,
    color: color.textPrimary,
    fontFamily: font.display,
    fontSize: 14,
  },
  saveButton: {
    marginTop: space.lg,
    backgroundColor: '#45D9B0',
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#92F4CE',
    shadowColor: '#45D9B0',
    shadowOpacity: 0.4,
    shadowRadius: 12,
  },
  saveButtonText: {
    fontFamily: font.displayBold,
    fontSize: 14,
    color: '#061A1B',
  },
  metricPill: {
    backgroundColor: 'rgba(13,22,28,0.96)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2A3D4B',
    paddingHorizontal: 10,
    paddingVertical: 8,
    minWidth: 60,
    alignItems: 'center',
  },
  metricPillLabel: {
    fontFamily: font.display,
    fontSize: 9,
    color: color.textTertiary,
    textTransform: 'uppercase',
  },
  metricPillValue: {
    fontFamily: font.displayBold,
    fontSize: 14,
    color: color.textPrimary,
    marginTop: 4,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
  },
  headerTitleBlock: {
    flex: 1,
  },
  alertButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(68, 20, 30, 0.9)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FF7187',
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 8,
  },
  alertButtonText: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: '#FFD7DF',
  },
  alertButtonBadge: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#FF7187',
    alignItems: 'center',
    justifyContent: 'center',
  },
  alertButtonBadgeText: {
    fontFamily: font.displayBold,
    fontSize: 10,
    color: '#081015',
  },
  selectorStrip: {
    marginHorizontal: space.lg,
    marginBottom: space.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(14,22,28,0.94)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A3D4B',
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  selectorLabel: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textTertiary,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  selectorValue: {
    fontFamily: font.displayBold,
    fontSize: 12,
    color: color.textPrimary,
  },
  genderFieldWrap: {
    gap: 8,
  },
  genderRow: {
    flexDirection: 'row',
    gap: 8,
  },
  genderOption: {
    flex: 1,
    backgroundColor: 'rgba(10,17,22,0.95)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A3D4B',
    paddingVertical: 10,
    alignItems: 'center',
  },
  genderOptionActive: {
    backgroundColor: '#0C2A31',
    borderColor: '#51D0AD',
  },
  genderOptionText: {
    fontFamily: font.display,
    fontSize: 13,
    color: color.textSecondary,
  },
  genderOptionTextActive: {
    color: color.textPrimary,
    fontFamily: font.displayBold,
  },
  patientFilterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: space.md,
  },
  filterButton: {
    flex: 1,
    minHeight: 36,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#2A3D4B',
    backgroundColor: 'rgba(10,17,22,0.9)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  filterButtonActive: {
    backgroundColor: '#0C2A31',
    borderColor: '#51D0AD',
  },
  filterButtonText: {
    fontFamily: font.displaySemibold,
    fontSize: 12,
    color: color.textSecondary,
  },
  filterButtonTextActive: {
    color: color.textPrimary,
    fontFamily: font.displayBold,
  },
  searchBar: {
    marginBottom: space.md,
    backgroundColor: 'rgba(10,17,22,0.9)',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#2A3D4B',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  searchInput: {
    color: color.textPrimary,
    fontFamily: font.display,
    fontSize: 14,
  },
});