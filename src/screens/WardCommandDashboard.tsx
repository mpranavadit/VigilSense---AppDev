import React, { useEffect, useMemo, useState } from 'react';
import {
  FlatList,
  Alert,
  Modal,
  StyleSheet,
  Text,
  View,
  ScrollView,
  Pressable,
  StatusBar,
  Switch,
  TextInput,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { City, Country, State } from 'country-state-city';
import { color, font, space } from '../../theme/tokens';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { FatigueReading } from '../server/fatigue';
import type { AlertEvent, EnvironmentalNode, PatientNode, WorkflowNode } from '../server/ward';

type TabType = 'Overview' | 'Staff' | 'Environment' | 'Workflow' | 'Alerts' | 'Profile';
type ProfilePickerType = 'country' | 'callingCode' | 'area' | 'city' | null;
type ProfilePickerOption = { value: string; label: string; detail?: string };

const profileCountries = Country.getAllCountries().sort((first, second) => first.name.localeCompare(second.name));

export default function WardCommandDashboard({ doctorName, onSignOut }: { doctorName: string; onSignOut: () => Promise<void> }) {
  const { width } = useWindowDimensions();
  const isNarrow = width < 700;
  const [activeTab, setActiveTab] = useState<TabType>('Overview');
  const [fatigueSafeguard, setFatigueSafeguard] = useState(false);
  const [breakReminders, setBreakReminders] = useState(false);
  const [patientNodes, setPatientNodes] = useState<PatientNode[]>([]);
  const [environmentNodes, setEnvironmentNodes] = useState<EnvironmentalNode[]>([]);
  const [workflowNodes, setWorkflowNodes] = useState<WorkflowNode[]>([]);
  const [alertEvents, setAlertEvents] = useState<AlertEvent[]>([]);

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) return;

    let active = true;
    let channel: ReturnType<typeof supabase.channel> | undefined;

    const loadWardData = async () => {
      const { data: { user } } = await supabase!.auth.getUser();
      if (!active || !user) return;

      const { data: memberships, error: membershipError } = await supabase!
        .from('ward_memberships')
        .select('ward_id')
        .eq('user_id', user.id);

      if (!active || membershipError || !memberships?.length) return;
      const wardIds = [...new Set(memberships.map((membership) => membership.ward_id))];

      const applyRow = <T extends { id: string }>(
        setRows: React.Dispatch<React.SetStateAction<T[]>>,
        payload: { eventType: string; new: Record<string, unknown>; old: Record<string, unknown> },
      ) => {
        const row = (payload.eventType === 'DELETE' ? payload.old : payload.new) as T;
        setRows((current) => {
          if (payload.eventType === 'DELETE') return current.filter((item) => item.id !== row.id);
          return [row, ...current.filter((item) => item.id !== row.id)];
        });
      };

      channel = supabase!
        .channel(`ward_dashboard_${user.id}`)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'patient_nodes' }, (payload) => applyRow(setPatientNodes, payload as never))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'environmental_nodes' }, (payload) => applyRow(setEnvironmentNodes, payload as never))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'workflow_nodes' }, (payload) => applyRow(setWorkflowNodes, payload as never))
        .on('postgres_changes', { event: '*', schema: 'public', table: 'alert_events' }, (payload) => applyRow(setAlertEvents, payload as never))
        .subscribe();

      const [patients, environments, workflows, alerts] = await Promise.all([
        supabase!.from('patient_nodes').select('*').in('ward_id', wardIds),
        supabase!.from('environmental_nodes').select('*').in('ward_id', wardIds),
        supabase!.from('workflow_nodes').select('*').in('ward_id', wardIds),
        supabase!.from('alert_events').select('*').in('ward_id', wardIds).order('created_at', { ascending: false }),
      ]);

      if (!active) return;
      if (!patients.error) setPatientNodes((current) => mergeRows((patients.data ?? []) as PatientNode[], current));
      if (!environments.error) setEnvironmentNodes((current) => mergeRows((environments.data ?? []) as EnvironmentalNode[], current));
      if (!workflows.error) setWorkflowNodes((current) => mergeRows((workflows.data ?? []) as WorkflowNode[], current));
      if (!alerts.error) setAlertEvents((current) => mergeRows((alerts.data ?? []) as AlertEvent[], current));
    };

    void loadWardData();
    return () => {
      active = false;
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" hidden />

      <View style={[styles.headerContainer, isNarrow && styles.headerContainerNarrow]}>
        <View style={[styles.headerTopRow, isNarrow && styles.headerTopRowNarrow]}>
          <View style={isNarrow ? styles.headerTextNarrow : undefined}>
            <Text style={[styles.headerTitle, isNarrow && styles.headerTitleNarrow]} numberOfLines={1}>VigilSense</Text>
            <Text style={styles.headerSubtitle} numberOfLines={2}>Edge-AI based Fatigue Monitoring System</Text>
          </View>
          <View style={styles.alertBadgeTop}>
            <Text style={styles.alertBadgeTopText}>Alerts {alertEvents.length || ''}</Text>
          </View>
        </View>

        <View style={styles.activeViewIndicatorRow}>
          <View style={styles.activeViewInfo}>
            <View>
              <Text style={styles.activeViewLabel}>WARD MONITORING</Text>
              <Text style={styles.activeViewHint}>Monitoring workspace</Text>
            </View>
          </View>
          <View style={styles.activeViewChip}>
            <Text style={styles.activeViewValue}>{activeTab}</Text>
          </View>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={[styles.contentContainer, isNarrow && styles.contentContainerNarrow]}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        {activeTab === 'Overview' && <OverviewView isNarrow={isNarrow} patientNodes={patientNodes} environmentNodes={environmentNodes} workflowNodes={workflowNodes} alertEvents={alertEvents} />}
        {activeTab === 'Staff' && <StaffView />}
        {activeTab === 'Environment' && <EnvironmentView nodes={environmentNodes} />}
        {activeTab === 'Workflow' && <WorkflowView nodes={workflowNodes} />}
        {activeTab === 'Profile' && (
          <ProfileView
            isNarrow={isNarrow}
            doctorName={doctorName}
            onSignOut={onSignOut}
            fatigueSafeguard={fatigueSafeguard}
            setFatigueSafeguard={setFatigueSafeguard}
            breakReminders={breakReminders}
            setBreakReminders={setBreakReminders}
          />
        )}
        {activeTab === 'Alerts' && <AlertsView events={alertEvents} />}
      </ScrollView>

      <View style={styles.bottomNavigation}>
        <View style={styles.bottomNavigationContent}>
          {(['Overview', 'Staff', 'Environment', 'Workflow', 'Alerts', 'Profile'] as TabType[]).map((tab) => (
            <Pressable
              key={tab}
              style={[styles.bottomTabButton, activeTab === tab && styles.bottomTabButtonActive]}
              onPress={() => setActiveTab(tab)}
              accessibilityRole="tab"
              accessibilityState={{ selected: activeTab === tab }}
            >
              <Text style={[styles.bottomTabButtonText, activeTab === tab && styles.bottomTabButtonTextActive]} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
                {tab}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

function mergeRows<T extends { id: string }>(initialRows: T[], realtimeRows: T[]): T[] {
  const rowsById = new Map(initialRows.map((row) => [row.id, row]));
  realtimeRows.forEach((row) => rowsById.set(row.id, row));
  return [...rowsById.values()];
}

function OverviewView({
  isNarrow,
  patientNodes,
  environmentNodes,
  workflowNodes,
  alertEvents,
}: {
  isNarrow: boolean;
  patientNodes: PatientNode[];
  environmentNodes: EnvironmentalNode[];
  workflowNodes: WorkflowNode[];
  alertEvents: AlertEvent[];
}) {
  const alertCount = alertEvents.filter((event) => event.severity !== 'normal').length;
  return (
    <View style={styles.viewStack}>
      <View style={styles.overviewBanner}>
        <View style={styles.overviewBannerHeader}>
          <View>
            <Text style={styles.eyebrow}>LIVE WARD DATA</Text>
            <Text style={styles.overviewBannerTitle}>Connected device summary</Text>
          </View>
        </View>
        <View style={styles.snapshotStats}>
          <SnapshotStat value={String(patientNodes.length)} label="PATIENT DEVICES" tone="normal" />
          <View style={styles.snapshotDivider} />
          <SnapshotStat value={String(environmentNodes.length)} label="ROOM SENSORS" tone="normal" />
          <View style={styles.snapshotDivider} />
          <SnapshotStat value={String(alertCount)} label="ACTIVE ALERTS" tone={alertCount ? 'warning' : 'normal'} />
        </View>
      </View>

      <View style={[styles.overviewLayoutRow, isNarrow && styles.overviewLayoutColumn]}>
        <View style={[styles.cardBox, { flex: isNarrow ? undefined : 1, width: isNarrow ? '100%' : undefined }]}> 
          <View style={styles.sectionHeader}>
            <View style={styles.greenDot} />
            <Text style={styles.sectionTitle}>Live ward summary</Text>
          </View>
          <Text style={styles.sectionSubtext}>Counts from received Supabase rows</Text>
          <View style={styles.riskList}>
            <RiskRow label="PATIENT NODES" count={String(patientNodes.length)} />
            <RiskRow label="ENVIRONMENT NODES" count={String(environmentNodes.length)} />
            <RiskRow label="WORKFLOW NODES" count={String(workflowNodes.length)} />
            <RiskRow label="ALERT EVENTS" count={String(alertEvents.length)} />
          </View>
        </View>
      </View>
    </View>
  );
}

function StaffView() {
  const [reading, setReading] = useState<FatigueReading | null>(null);

  useEffect(() => {
    if (!supabase || !isSupabaseConfigured) return;

    let active = true;
    let channel: ReturnType<typeof supabase.channel> | undefined;
    let newestRealtimeTimestamp = 0;

    const loadLatestReading = async () => {
      const { data: { user } } = await supabase!.auth.getUser();
      if (!active || !user) return;

      channel = supabase!
        .channel(`staff_fatigue_${user.id}`)
        .on(
          'postgres_changes',
          { event: 'INSERT', schema: 'public', table: 'fatigue_readings', filter: `user_id=eq.${user.id}` },
          (payload) => {
            const nextReading = payload.new as FatigueReading;
            newestRealtimeTimestamp = Date.parse(nextReading.recorded_at);
            setReading(nextReading);
          }
        )
        .subscribe();

      const { data } = await supabase!
        .from('fatigue_readings')
        .select('*')
        .eq('user_id', user.id)
        .order('recorded_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active) return;
      if (data && Date.parse(data.recorded_at) >= newestRealtimeTimestamp) {
        setReading(data as FatigueReading);
      }
    };

    void loadLatestReading();
    return () => {
      active = false;
      if (channel && supabase) void supabase.removeChannel(channel);
    };
  }, []);

  return (
    <View style={styles.viewStack}>
      <View style={styles.pageIntro}>
        <Text style={styles.eyebrow}>CARE TEAM OVERVIEW</Text>
        <Text style={styles.pageTitle}>Staff monitoring</Text>
        <Text style={styles.pageDescription}>Live biometric readings from the signed-in staff member’s connected sensor.</Text>
      </View>

      <View style={styles.cardBox}>
        <Text style={styles.sectionTitle}>Live sensor reading</Text>
        <Text style={styles.staffWellbeingSectionSub}>
          {reading ? `Captured ${new Date(reading.recorded_at).toLocaleString()}` : 'Waiting for a GSR/EDA sensor reading'}
        </Text>
        <View style={[styles.metricsRow, { marginTop: space.sm }]}>
          <MiniMetricBox
            label="GSR / EDA SKIN CONDUCTANCE"
            value={reading ? `${reading.eda_microsiemens.toFixed(2)} µS` : '—'}
          />
          <MiniMetricBox label="HRV RMSSD" value={reading ? `${reading.hrv_rmssd_ms} ms` : '—'} />
          <MiniMetricBox label="MOTION" value={reading?.motion_variability ?? '—'} />
          <MiniMetricBox label="READING STATUS" value={reading?.status ?? '—'} />
        </View>
        <Text style={[styles.staffWellbeingNoteText, { marginTop: space.sm }]}>
          {reading
            ? `HRV baseline change: ${reading.hrv_baseline_pct}%. GSR/EDA is skin conductance in µS; interpret readings over time with personal baseline and context. This is not a diagnosis.`
            : 'No sensor reading received yet. Connect a calibrated GSR/EDA sensor through the device gateway; readings should be sent in µS, not raw ADC counts.'}
        </Text>
      </View>
    </View>
  );
}

function EnvironmentView({ nodes }: { nodes: EnvironmentalNode[] }) {
  return (
    <View style={styles.viewStack}>
      <View style={styles.pageIntro}>
        <Text style={styles.eyebrow}>FACILITY CONDITIONS</Text>
        <Text style={styles.pageTitle}>Environment</Text>
        <Text style={styles.pageDescription}>Latest values received from connected room sensors.</Text>
      </View>
      {nodes.map((node) => (
        <View key={node.id} style={styles.cardBox}>
          <Text style={styles.sectionTitle}>{node.room_id}</Text>
          <Text style={styles.sectionSubtext}>Ward {node.ward_id}{node.updated_at ? ` · Updated ${new Date(node.updated_at).toLocaleString()}` : ''}</Text>
          <View style={styles.riskList}>
            <RiskRow label="TEMPERATURE (°C)" count={String(node.temperature_c)} />
            <RiskRow label="RELATIVE HUMIDITY (%)" count={String(node.relative_humidity)} />
            <RiskRow label="AIR QUALITY INDEX" count={String(node.air_quality_index)} />
            <RiskRow label="PATHOGEN SURVIVAL RISK (%)" count={String(node.pathogen_survival_risk)} />
          </View>
        </View>
      ))}
      {!nodes.length && <Text style={styles.sectionSubtext}>No environmental sensor readings received.</Text>}
    </View>
  );
}

function WorkflowView({ nodes }: { nodes: WorkflowNode[] }) {
  return (
    <View style={styles.viewStack}>
      <View style={styles.pageIntro}>
        <Text style={styles.eyebrow}>TEAM OPERATIONS</Text>
        <Text style={styles.pageTitle}>Workflow & response</Text>
        <Text style={styles.pageDescription}>Latest workflow sensor values by ward.</Text>
      </View>
      {nodes.map((node) => (
        <View key={node.id} style={styles.cardBox}>
          <Text style={styles.sectionTitle}>Ward {node.ward_id}</Text>
          <Text style={styles.sectionSubtext}>{node.updated_at ? `Updated ${new Date(node.updated_at).toLocaleString()}` : 'Latest received values'}</Text>
          <View style={styles.riskList}>
            <RiskRow label="AGGREGATE MOTION DENSITY" count={String(node.aggregate_motion_density)} />
            <RiskRow label="CALL BELL LATENCY (SEC)" count={String(node.call_bell_latency_sec)} />
            <RiskRow label="STAFF FATIGUE INDEX" count={String(node.staff_fatigue_index)} />
          </View>
        </View>
      ))}
      {!nodes.length && <Text style={styles.sectionSubtext}>No workflow sensor readings received.</Text>}
    </View>
  );
}

function ProfileView({
  isNarrow,
  doctorName,
  onSignOut,
  fatigueSafeguard,
  setFatigueSafeguard,
  breakReminders,
  setBreakReminders,
}: {
  isNarrow: boolean;
  doctorName: string;
  onSignOut: () => Promise<void>;
  fatigueSafeguard: boolean;
  setFatigueSafeguard: (value: boolean) => void;
  breakReminders: boolean;
  setBreakReminders: (value: boolean) => void;
}) {
  const doctorInitials = doctorName
    .replace(/^Dr\.?\s*/i, '')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase();
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);
  const [gender, setGender] = useState('');
  const [phone, setPhone] = useState('');
  const [callingCode, setCallingCode] = useState('');
  const [city, setCity] = useState('');
  const [area, setArea] = useState('');
  const [country, setCountry] = useState('');
  const [countryCode, setCountryCode] = useState('');
  const [areaCode, setAreaCode] = useState('');
  const [profileRole, setProfileRole] = useState('');
  const [profileUnit, setProfileUnit] = useState('');
  const [profileEmail, setProfileEmail] = useState('');
  const [activeProfilePicker, setActiveProfilePicker] = useState<ProfilePickerType>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [savedProfileDetails, setSavedProfileDetails] = useState({
    gender: '',
    phone: '',
    callingCode: '',
    city: '',
    area: '',
    country: '',
    countryCode: '',
    areaCode: '',
  });
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    void supabase.auth.getUser().then(({ data: { user } }) => {
      if (!active || !user) return;
      const metadata = user.user_metadata ?? {};
      const profile = {
        gender: typeof metadata.gender === 'string' ? metadata.gender : '',
        phone: typeof metadata.phone === 'string' ? metadata.phone : '',
        callingCode: typeof metadata.calling_code === 'string' ? metadata.calling_code : '',
        city: typeof metadata.city === 'string' ? metadata.city : '',
        area: typeof metadata.area === 'string' ? metadata.area : '',
        country: typeof metadata.country === 'string' ? metadata.country : '',
        countryCode: typeof metadata.country_code === 'string' ? metadata.country_code : '',
        areaCode: typeof metadata.area_code === 'string' ? metadata.area_code : '',
      };
      setGender(profile.gender);
      setPhone(profile.phone);
      setCallingCode(profile.callingCode);
      setCity(profile.city);
      setArea(profile.area);
      setCountry(profile.country);
      setCountryCode(profile.countryCode);
      setAreaCode(profile.areaCode);
      setSavedProfileDetails(profile);
      setProfileRole(typeof metadata.role === 'string' ? metadata.role : '');
      setProfileUnit(typeof metadata.unit === 'string' ? metadata.unit : '');
      setProfileEmail(user.email ?? '');
      setFatigueSafeguard(metadata.fatigue_safeguard === true);
      setBreakReminders(metadata.break_reminders === true);
    });
    return () => { active = false; };
  }, []);
  const areaOptions = useMemo(() => State.getStatesOfCountry(countryCode), [countryCode]);
  const cityOptions = useMemo(
    () => areaCode ? City.getCitiesOfState(countryCode, areaCode) : City.getCitiesOfCountry(countryCode) ?? [],
    [countryCode, areaCode],
  );
  const profilePickerOptions = useMemo<ProfilePickerOption[]>(() => {
    if (activeProfilePicker === 'country') {
      return profileCountries.map((item) => ({ value: item.isoCode, label: item.name, detail: `+${item.phonecode}` }));
    }
    if (activeProfilePicker === 'callingCode') {
      return profileCountries.map((item) => ({ value: item.isoCode, label: `+${item.phonecode}`, detail: item.name }));
    }
    if (activeProfilePicker === 'area') {
      return areaOptions.map((item) => ({ value: item.isoCode, label: item.name }));
    }
    if (activeProfilePicker === 'city') {
      return cityOptions.map((item) => ({ value: item.name, label: item.name, detail: item.stateCode }));
    }
    return [];
  }, [activeProfilePicker, areaOptions, cityOptions]);
  const filteredProfilePickerOptions = useMemo(() => {
    const query = pickerSearch.trim().toLocaleLowerCase();
    return query
      ? profilePickerOptions.filter((option) => `${option.label} ${option.detail ?? ''}`.toLocaleLowerCase().includes(query))
      : profilePickerOptions;
  }, [pickerSearch, profilePickerOptions]);

  const confirmSignOut = () => {
    Alert.alert('Sign out', 'Are you sure you want to sign out of VigilSense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign out',
        style: 'destructive',
        onPress: () => {
          setIsSigningOut(true);
          void onSignOut().catch((error: unknown) => {
            Alert.alert('Unable to sign out', error instanceof Error ? error.message : 'Please try again.');
          }).finally(() => setIsSigningOut(false));
        },
      },
    ]);
  };

  const saveProfile = async () => {
    if (!supabase) return;
    const normalizedPhone = phone.replace(/\D/g, '');
    if (normalizedPhone && normalizedPhone.length !== 10) {
      Alert.alert('Invalid phone number', 'Enter exactly 10 digits for the phone number. The country calling code is selected separately.');
      return;
    }
    const { error } = await supabase.auth.updateUser({
      data: {
        gender,
        phone: normalizedPhone,
        calling_code: callingCode,
        city,
        area,
        country,
        country_code: countryCode,
        area_code: areaCode,
      },
    });
    if (error) {
      Alert.alert('Unable to save profile', error.message);
      return;
    }
    setPhone(normalizedPhone);
    setSavedProfileDetails({ gender, phone: normalizedPhone, callingCode, city, area, country, countryCode, areaCode });
    setIsEditingProfile(false);
  };

  const updatePreference = async (key: 'fatigue_safeguard' | 'break_reminders', value: boolean) => {
    if (!supabase) return;
    const { error } = await supabase.auth.updateUser({ data: { [key]: value } });
    if (error) {
      Alert.alert('Unable to save preference', error.message);
      return;
    }
    if (key === 'fatigue_safeguard') setFatigueSafeguard(value);
    else setBreakReminders(value);
  };

  const selectProfileOption = (value: string) => {
    if (activeProfilePicker === 'country' || activeProfilePicker === 'callingCode') {
      const selected = profileCountries.find((item) => item.isoCode === value);
      if (selected) {
        setCountryCode(selected.isoCode);
        setCountry(selected.name);
        setCallingCode(selected.phonecode);
        setArea('');
        setAreaCode('');
        setCity('');
      }
    } else if (activeProfilePicker === 'area') {
      const selected = areaOptions.find((item) => item.isoCode === value);
      if (selected) {
        setAreaCode(selected.isoCode);
        setArea(selected.name);
        setCity('');
      }
    } else if (activeProfilePicker === 'city') {
      setCity(value);
    }
    setActiveProfilePicker(null);
    setPickerSearch('');
  };

  return (
    <View style={styles.viewStack}>
      <View style={[styles.profileHeaderCard, isNarrow && styles.profileHeaderCardNarrow]}>
        <View style={styles.avatarBox}><Text style={styles.avatarText}>{doctorInitials || '—'}</Text></View>
        <View style={isNarrow ? styles.profileIdentityNarrow : { flex: 1 }}>
          <View style={[styles.profileNameRow, isNarrow && styles.profileNameRowNarrow]}>
            <Text style={styles.profileName}>{doctorName || 'Profile'}</Text>
            <View style={styles.statusPill}><View style={styles.greenDot} /><Text style={styles.statusPillText}>SIGNED IN</Text></View>
          </View>
        </View>
      </View>

      <View style={styles.profileInfoRow}>
        <View style={styles.profileInfoTile}><Text style={styles.profileInfoLabel}>ROLE</Text><Text style={styles.profileInfoValue}>{profileRole || '—'}</Text></View>
        <View style={styles.profileInfoTile}><Text style={styles.profileInfoLabel}>UNIT</Text><Text style={styles.profileInfoValue}>{profileUnit || '—'}</Text></View>
        <View style={styles.profileInfoTile}><Text style={styles.profileInfoLabel}>EMAIL</Text><Text style={styles.profileInfoValue} numberOfLines={1}>{profileEmail || '—'}</Text></View>
      </View>

      <View style={styles.cardBox}>
        <View style={styles.profileDetailsHeader}>
          <View>
            <Text style={styles.sectionTitle}>Personal details</Text>
            <Text style={styles.sectionSubtext}>Contact and location information</Text>
          </View>
          <View style={styles.profileEditActions}>
            {isEditingProfile && (
              <Pressable
                onPress={() => {
                  setGender(savedProfileDetails.gender);
                  setPhone(savedProfileDetails.phone);
                  setCallingCode(savedProfileDetails.callingCode);
                  setCity(savedProfileDetails.city);
                  setArea(savedProfileDetails.area);
                  setCountry(savedProfileDetails.country);
                  setCountryCode(savedProfileDetails.countryCode);
                  setAreaCode(savedProfileDetails.areaCode);
                  setIsEditingProfile(false);
                }}
                style={styles.profileCancelButton}
                accessibilityRole="button"
              >
                <Text style={styles.profileCancelText}>Cancel</Text>
              </Pressable>
            )}
            <Pressable
              onPress={() => {
                if (isEditingProfile) {
                  void saveProfile();
                } else {
                  setIsEditingProfile(true);
                }
              }}
              style={styles.profileEditButton}
              accessibilityRole="button"
            >
              <Text style={styles.profileEditText}>{isEditingProfile ? 'Save changes' : 'Edit profile'}</Text>
            </Pressable>
          </View>
        </View>
        <View style={styles.profileDetailsGrid}>
          <View style={styles.profileDetailTile}>
            <Text style={styles.profileDetailLabel}>GENDER</Text>
            {isEditingProfile ? (
              <View style={styles.genderOptions}>
                {(['Male', 'Female'] as const).map((option) => (
                  <Pressable
                    key={option}
                    onPress={() => setGender(option)}
                    style={[styles.genderOption, gender === option && styles.genderOptionSelected]}
                    accessibilityRole="button"
                    accessibilityState={{ selected: gender === option }}
                  >
                    <Text style={[styles.genderOptionText, gender === option && styles.genderOptionTextSelected]}>{option}</Text>
                  </Pressable>
                ))}
              </View>
            ) : <Text style={styles.profileDetailValue}>{gender || '—'}</Text>}
          </View>
          <View style={styles.profileDetailTile}>
            <Text style={styles.profileDetailLabel}>PHONE NUMBER</Text>
            {isEditingProfile ? (
              <View style={styles.phoneInputRow}>
                <Pressable onPress={() => setActiveProfilePicker('callingCode')} style={styles.callingCodeButton} accessibilityRole="button">
                  <Text style={styles.profileDetailInputText}>+{callingCode}</Text>
                </Pressable>
                <TextInput
                  value={phone}
                  onChangeText={(value) => setPhone(value.replace(/\D/g, '').slice(0, 10))}
                  style={styles.phoneNumberInput}
                  keyboardType="phone-pad"
                  maxLength={10}
                  placeholder="10-digit phone number"
                  placeholderTextColor={color.textTertiary}
                  accessibilityLabel="10-digit phone number"
                />
              </View>
            ) : <Text style={styles.profileDetailValue}>{phone ? `${callingCode ? `+${callingCode} ` : ''}${phone}` : '—'}</Text>}
          </View>
          <ProfilePickerField label="CITY" value={city} editable={isEditingProfile} onPress={() => setActiveProfilePicker('city')} />
          <ProfilePickerField label="AREA / STATE" value={area} editable={isEditingProfile} onPress={() => setActiveProfilePicker('area')} />
          <ProfilePickerField label="COUNTRY" value={country} editable={isEditingProfile} onPress={() => setActiveProfilePicker('country')} />
        </View>
        <ProfileSelectionModal
          visible={activeProfilePicker !== null}
          title={activeProfilePicker === 'country' ? 'Select country' : activeProfilePicker === 'callingCode' ? 'Select country calling code' : activeProfilePicker === 'area' ? 'Select area / state' : 'Select city'}
          options={filteredProfilePickerOptions}
          search={pickerSearch}
          onSearchChange={setPickerSearch}
          onSelect={selectProfileOption}
          onClose={() => {
            setActiveProfilePicker(null);
            setPickerSearch('');
          }}
        />
      </View>

      <View style={[styles.metricsRow, isNarrow && styles.metricsRowNarrow]}>
        <View style={[styles.cardBox, isNarrow ? styles.profileCardNarrow : { flex: 1 }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.greenDot} />
            <Text style={styles.sectionTitle}>Fatigue safeguards</Text>
          </View>
          <Text style={styles.sectionSubtext}>Preferences saved to this signed-in account</Text>

          <PreferenceRow title="Fatigue safeguards" description="Staffing and fatigue indicators" value={fatigueSafeguard} onValueChange={(value) => void updatePreference('fatigue_safeguard', value)} />
          <PreferenceRow title="Protected break reminders" description="Prompt the team about planned breaks" value={breakReminders} onValueChange={(value) => void updatePreference('break_reminders', value)} />
        </View>

        <View style={[styles.cardBox, isNarrow ? styles.profileCardNarrow : { flex: 1 }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.greenDot} />
            <Text style={styles.sectionTitle}>Security & access</Text>
          </View>
          <Text style={styles.sectionSubtext}>Authentication status for the current account</Text>
          <View style={styles.accountProtectedBox}>
            <View style={styles.securityIcon}><Text style={styles.securityIconText}>✓</Text></View>
            <View style={styles.securityCopy}>
              <Text style={styles.protectedText}>Supabase session</Text>
              <Text style={styles.protectedSub}>Authenticated account session</Text>
            </View>
            <View style={styles.securityCheck}><Text style={styles.securityCheckText}>ACTIVE</Text></View>
          </View>
        </View>
      </View>

      <Pressable
        onPress={confirmSignOut}
        disabled={isSigningOut}
        style={[styles.signOutButton, isSigningOut && styles.signOutButtonDisabled]}
        accessibilityRole="button"
        accessibilityLabel="Sign out of VigilSense"
      >
        <Text style={styles.signOutButtonText}>{isSigningOut ? 'Signing out…' : 'Sign out'}</Text>
      </Pressable>
    </View>
  );
}

function ProfilePickerField({ label, value, editable, onPress }: {
  label: string;
  value: string;
  editable: boolean;
  onPress: () => void;
}) {
  return (
    <View style={styles.profileDetailTile}>
      <Text style={styles.profileDetailLabel}>{label}</Text>
      {editable ? (
        <Pressable onPress={onPress} style={styles.profilePickerButton} accessibilityRole="button">
          <Text style={styles.profileDetailInputText} numberOfLines={1}>{value || `Select ${label.toLowerCase()}`}</Text>
        </Pressable>
      ) : <Text style={styles.profileDetailValue}>{value}</Text>}
    </View>
  );
}

function ProfileSelectionModal({
  visible,
  title,
  options,
  search,
  onSearchChange,
  onSelect,
  onClose,
}: {
  visible: boolean;
  title: string;
  options: ProfilePickerOption[];
  search: string;
  onSearchChange: (value: string) => void;
  onSelect: (value: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.profilePickerOverlay}>
        <Pressable style={styles.profilePickerBackdrop} onPress={onClose} accessibilityRole="button" accessibilityLabel="Close selection list" />
        <View style={styles.profilePickerSheet}>
          <View style={styles.profilePickerHeader}>
            <Text style={styles.profilePickerTitle}>{title}</Text>
            <Pressable onPress={onClose} style={styles.profilePickerClose} accessibilityRole="button" accessibilityLabel="Close">
              <Text style={styles.profilePickerCloseText}>×</Text>
            </Pressable>
          </View>
          <TextInput
            value={search}
            onChangeText={onSearchChange}
            style={styles.profilePickerSearch}
            placeholder="Search list..."
            placeholderTextColor={color.textTertiary}
            autoCorrect={false}
            autoCapitalize="none"
          />
          <FlatList
            data={options}
            keyExtractor={(item, index) => `${item.value}-${index}`}
            keyboardShouldPersistTaps="handled"
            initialNumToRender={20}
            renderItem={({ item }) => (
              <Pressable onPress={() => onSelect(item.value)} style={styles.profilePickerOption} accessibilityRole="button">
                <Text style={styles.profilePickerOptionLabel}>{item.label}</Text>
                {item.detail ? <Text style={styles.profilePickerOptionDetail}>{item.detail}</Text> : null}
              </Pressable>
            )}
            ListEmptyComponent={<Text style={styles.profilePickerEmpty}>No matches found.</Text>}
          />
          <Text style={styles.profilePickerCount}>{options.length.toLocaleString()} options</Text>
        </View>
      </View>
    </Modal>
  );
}

function AlertsView({ events }: { events: AlertEvent[] }) {
  const activeCount = events.filter((event) => event.severity !== 'normal').length;
  return (
    <View style={styles.viewStack}>
      <View style={styles.pageIntro}>
        <Text style={styles.eyebrow}>WARD ACTIVITY</Text>
        <Text style={styles.pageTitle}>Alert center</Text>
        <Text style={styles.pageDescription}>Events received from connected ward devices.</Text>
      </View>
      <View style={styles.alertSummaryCard}>
        <View style={styles.alertSummaryIcon}><Text style={styles.alertSummaryIconText}>!</Text></View>
        <View style={styles.alertSummaryCopy}>
          <Text style={styles.alertSummaryTitle}>{activeCount} active alerts</Text>
          <Text style={styles.alertSummaryText}>{events.length} total received events</Text>
        </View>
        <Text style={styles.alertSummaryCount}>{String(activeCount).padStart(2, '0')}</Text>
      </View>
      <View style={styles.alertListHeader}>
        <Text style={styles.sectionTitle}>Recent events</Text>
        <Text style={styles.sectionCount}>LATEST FIRST</Text>
      </View>
      {events.map((event) => (
        <AlertCard
          key={event.id}
          time={event.created_at ? new Date(event.created_at).toLocaleString() : ''}
          title={event.title}
          detail={event.message}
          action={event.severity}
          type={event.severity === 'normal' ? 'resolved' : 'warning'}
        />
      ))}
      {!events.length && <Text style={styles.sectionSubtext}>No alert events received.</Text>}
    </View>
  );
}

function SnapshotStat({ value, label, tone }: { value: string; label: string; tone: 'normal' | 'warning' }) {
  return (
    <View style={styles.snapshotStat}>
      <Text style={[styles.snapshotValue, tone === 'warning' && styles.snapshotValueWarning]}>{value}</Text>
      <Text style={styles.snapshotLabel}>{label}</Text>
    </View>
  );
}

function PreferenceRow({ title, description, value, onValueChange }: { title: string; description: string; value: boolean; onValueChange: (value: boolean) => void }) {
  return (
    <View style={styles.preferenceRow}>
      <View style={styles.preferenceCopy}>
        <Text style={styles.preferenceTitle}>{title}</Text>
        <Text style={styles.preferenceDescription}>{description}</Text>
      </View>
      <Switch value={value} onValueChange={onValueChange} trackColor={{ false: color.border, true: color.accent }} thumbColor={color.textPrimary} />
    </View>
  );
}

function AlertCard({ time, title, detail, action, type }: { time: string; title: string; detail: string; action: string; type: 'warning' | 'resolved' }) {
  const isResolved = type === 'resolved';
  return (
    <View style={[styles.alertCard, isResolved && styles.alertCardResolved]}>
      <View style={[styles.alertTimeline, isResolved && styles.alertTimelineResolved]}>
        <View style={[styles.alertTimelineDot, isResolved && styles.alertTimelineDotResolved]} />
      </View>
      <View style={styles.alertCardContent}>
        <View style={styles.alertCardTopRow}>
          <Text style={styles.alertCardTime}>{time}</Text>
          <View style={[styles.alertStateBadge, isResolved && styles.alertStateBadgeResolved]}>
            <Text style={[styles.alertStateText, isResolved && styles.alertStateTextResolved]}>{action}</Text>
          </View>
        </View>
        <Text style={styles.alertCardTitle}>{title}</Text>
        <Text style={styles.alertCardDetail}>{detail}</Text>
      </View>
    </View>
  );
}

function RiskRow({ label, count }: { label: string; count: string }) {
  return (
    <View style={styles.zoneMetricRow}>
      <Text style={styles.zoneMetricLabel}>{label}</Text>
      <View style={styles.zoneValueBadge}>
        <Text style={[styles.zoneMetricVal, { color: color.textPrimary }]}>{count}</Text>
      </View>
    </View>
  );
}

function MiniMetricBox({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.miniMetricBox}>
      <Text style={styles.staffMetricLabel} numberOfLines={2}>{label}</Text>
      <View style={styles.miniMetricValuePlate}>
        <View style={styles.miniMetricAccent} />
        <Text style={styles.miniMetricVal} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.background,
    paddingTop: space.md,
  },
  headerContainer: {
    paddingHorizontal: space.lg,
    marginBottom: space.md,
  },
  headerContainerNarrow: {
    paddingHorizontal: space.md,
    marginBottom: space.sm,
  },
  headerTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.md,
    marginBottom: space.md,
  },
  headerTopRowNarrow: {
    alignItems: 'center',
    marginBottom: space.sm,
  },
  headerTextNarrow: {
    flex: 1,
    paddingRight: space.sm,
  },
  headerTitle: {
    fontFamily: font.displayBold,
    fontSize: 22,
    lineHeight: 27,
    color: color.textPrimary,
  },
  headerTitleNarrow: {
    fontSize: 18,
    lineHeight: 23,
  },
  headerSubtitle: {
    fontFamily: font.displayRegular,
    fontSize: 12,
    lineHeight: 17,
    color: color.textSecondary,
  },
  alertBadgeTop: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: '#EF4444',
    paddingHorizontal: space.sm,
    paddingVertical: 6,
    borderRadius: 12,
    flexShrink: 0,
  },
  alertBadgeTopText: {
    fontFamily: font.displayBold,
    fontSize: 11,
    color: '#EF4444',
  },
  bottomNavigation: {
    flexShrink: 0,
    paddingHorizontal: space.sm,
    paddingTop: 8,
    paddingBottom: 6,
    borderTopWidth: 1,
    borderTopColor: color.hairline,
    backgroundColor: color.surface,
  },
  bottomNavigationContent: {
    width: '100%',
    maxWidth: 760,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'stretch',
    gap: 4,
  },
  bottomTabButton: {
    flex: 1,
    minWidth: 0,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
    paddingVertical: 6,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'transparent',
    backgroundColor: 'transparent',
  },
  bottomTabButtonActive: {
    borderColor: 'rgba(92, 228, 183, 0.35)',
    backgroundColor: 'rgba(74, 222, 128, 0.08)',
  },
  bottomTabButtonText: {
    width: '100%',
    fontFamily: font.displayRegular,
    fontSize: 10,
    lineHeight: 14,
    color: color.textSecondary,
    textAlign: 'center',
  },
  bottomTabButtonTextActive: {
    fontFamily: font.displayBold,
    color: color.accent,
  },
  activeViewIndicatorRow: {
    flexDirection: 'row',
    backgroundColor: color.surfaceElevated,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: color.hairline,
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.sm,
  },
  activeViewInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  activeViewLabel: {
    fontFamily: font.mono,
    fontSize: 8,
    color: color.textTertiary,
    letterSpacing: 0.9,
  },
  activeViewHint: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    color: color.textSecondary,
    marginTop: 2,
  },
  activeViewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: color.softSuccess,
    borderWidth: 1,
    borderColor: 'rgba(92, 228, 183, 0.25)',
    paddingHorizontal: space.sm,
    paddingVertical: 7,
    borderRadius: 10,
  },
  activeViewValue: {
    fontFamily: font.displayBold,
    fontSize: 11,
    color: color.accent,
  },
  activeViewChevron: {
    fontFamily: font.displayBold,
    fontSize: 12,
    color: color.accent,
  },
  contentContainer: {
    paddingHorizontal: space.lg,
    paddingBottom: space.xxl,
  },
  contentContainerNarrow: {
    paddingHorizontal: space.md,
  },
  viewStack: {
    gap: space.md,
  },
  pageIntro: {
    paddingTop: space.xs,
    paddingBottom: space.xs,
  },
  eyebrow: {
    fontFamily: font.monoSemibold,
    fontSize: 9,
    color: color.accent,
    letterSpacing: 1.2,
    marginBottom: 5,
  },
  pageTitle: {
    fontFamily: font.displayBold,
    fontSize: 23,
    lineHeight: 29,
    color: color.textPrimary,
  },
  pageDescription: {
    fontFamily: font.displayRegular,
    fontSize: 12,
    lineHeight: 18,
    color: color.textSecondary,
    marginTop: 3,
  },
  overviewBanner: {
    backgroundColor: color.surfaceElevated,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: color.hairline,
    padding: space.md,
  },
  overallWellbeingCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: space.md,
    backgroundColor: color.normalDim,
    borderWidth: 1,
    borderColor: 'rgba(92, 228, 183, 0.34)',
    borderRadius: 18,
    padding: space.md,
  },
  wellbeingIconWrap: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(92, 228, 183, 0.16)',
  },
  wellbeingIcon: {
    fontFamily: font.displayBold,
    fontSize: 17,
    color: color.accent,
  },
  overallWellbeingCopy: {
    flex: 1,
    minWidth: 0,
  },
  overallWellbeingTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: space.xs,
  },
  overallWellbeingTitle: {
    fontFamily: font.displayBold,
    fontSize: 14,
    color: color.textPrimary,
  },
  wellbeingGoodBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: 'rgba(92, 228, 183, 0.15)',
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  wellbeingGoodDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.accent,
  },
  wellbeingGoodText: {
    fontFamily: font.monoSemibold,
    fontSize: 8,
    color: color.accent,
    letterSpacing: 0.4,
  },
  overallWellbeingDetail: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    lineHeight: 15,
    color: color.textSecondary,
    marginTop: 4,
  },
  wellbeingProgressTrack: {
    height: 6,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: 'rgba(5, 11, 17, 0.58)',
    marginTop: space.sm,
  },
  wellbeingProgressFill: {
    width: '75%',
    height: '100%',
    borderRadius: 4,
    backgroundColor: color.accent,
  },
  wellbeingFootnote: {
    fontFamily: font.mono,
    fontSize: 8,
    lineHeight: 12,
    color: color.textSecondary,
    marginTop: 5,
  },
  wellbeingLegend: {
    backgroundColor: color.surfaceElevated,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 14,
    padding: space.md,
  },
  wellbeingLegendTitle: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: color.textPrimary,
    marginBottom: 4,
  },
  wellbeingLegendText: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    lineHeight: 15,
    color: color.textSecondary,
  },
  staffWellbeingSectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    marginTop: space.xs,
  },
  staffWellbeingSectionSub: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    color: color.textSecondary,
    marginTop: 3,
  },
  staffWellbeingCountBadge: {
    backgroundColor: color.surfaceElevated,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 9,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  staffWellbeingCountText: {
    fontFamily: font.monoSemibold,
    fontSize: 8,
    color: color.textSecondary,
  },
  alertListHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: space.xs,
  },
  alertSummaryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: color.softWarning,
    borderWidth: 1,
    borderColor: 'rgba(247, 198, 108, 0.32)',
    borderRadius: 18,
    padding: space.md,
  },
  alertSummaryIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(247, 198, 108, 0.18)',
  },
  alertSummaryIconText: {
    fontFamily: font.displayBold,
    fontSize: 19,
    color: color.elevated,
  },
  alertSummaryCopy: {
    flex: 1,
  },
  alertSummaryTitle: {
    fontFamily: font.displayBold,
    fontSize: 13,
    color: color.textPrimary,
  },
  alertSummaryText: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    color: color.textSecondary,
    marginTop: 3,
  },
  alertSummaryCount: {
    fontFamily: font.displayBold,
    fontSize: 21,
    color: color.elevated,
    fontVariant: ['tabular-nums'],
  },
  alertCard: {
    flexDirection: 'row',
    backgroundColor: color.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: color.hairline,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
  },
  alertCardResolved: {
    borderColor: 'rgba(92, 228, 183, 0.2)',
  },
  alertTimeline: {
    width: 16,
    alignItems: 'center',
    marginRight: space.sm,
    paddingTop: 5,
  },
  alertTimelineResolved: {
    opacity: 0.8,
  },
  alertTimelineDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: color.elevated,
    borderWidth: 2,
    borderColor: 'rgba(247, 198, 108, 0.25)',
  },
  alertTimelineDotResolved: {
    backgroundColor: color.accent,
    borderColor: 'rgba(92, 228, 183, 0.25)',
  },
  alertCardContent: {
    flex: 1,
    minWidth: 0,
  },
  alertCardTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: space.xs,
  },
  alertCardTime: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.textTertiary,
    fontVariant: ['tabular-nums'],
  },
  alertStateBadge: {
    backgroundColor: color.softWarning,
    borderRadius: 7,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  alertStateBadgeResolved: {
    backgroundColor: color.softSuccess,
  },
  alertStateText: {
    fontFamily: font.displaySemibold,
    fontSize: 8,
    color: color.elevated,
  },
  alertStateTextResolved: {
    color: color.accent,
  },
  alertCardTitle: {
    fontFamily: font.displayBold,
    fontSize: 13,
    lineHeight: 18,
    color: color.textPrimary,
    marginTop: space.xs,
  },
  alertCardDetail: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    lineHeight: 15,
    color: color.textSecondary,
    marginTop: 2,
  },
  overviewBannerHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: space.sm,
    marginBottom: space.md,
  },
  overviewBannerTitle: {
    fontFamily: font.displayBold,
    fontSize: 18,
    lineHeight: 24,
    color: color.textPrimary,
  },
  liveBadgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.accent,
  },
  liveBadgeText: {
    fontFamily: font.monoSemibold,
    fontSize: 8,
    letterSpacing: 0.7,
    color: color.accent,
  },
  snapshotStats: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: color.panelStrong,
    borderRadius: 14,
    paddingVertical: space.sm,
  },
  snapshotStat: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  snapshotValue: {
    fontFamily: font.displayBold,
    fontSize: 22,
    lineHeight: 27,
    color: color.accent,
    fontVariant: ['tabular-nums'],
  },
  snapshotValueWarning: {
    color: color.elevated,
  },
  snapshotLabel: {
    fontFamily: font.mono,
    fontSize: 7,
    letterSpacing: 0.3,
    textAlign: 'center',
    color: color.textSecondary,
  },
  snapshotDivider: {
    width: 1,
    height: 30,
    backgroundColor: color.hairline,
  },
  overviewLayoutRow: {
    flexDirection: 'row',
    gap: space.md,
  },
  overviewLayoutColumn: {
    flexDirection: 'column',
  },
  metricsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  metricsRowNarrow: {
    flexWrap: 'wrap',
  },
  metricCard: {
    flex: 1,
    minWidth: 0,
    position: 'relative',
    overflow: 'hidden',
    backgroundColor: color.surface,
    borderRadius: 16,
    padding: space.md,
    borderWidth: 1,
    borderColor: color.hairline,
    minHeight: 140,
    justifyContent: 'space-between',
    gap: space.sm,
  },
  metricCardAccent: {
    position: 'absolute',
    top: 0,
    left: space.md,
    width: 34,
    height: 3,
    borderBottomLeftRadius: 3,
    borderBottomRightRadius: 3,
    backgroundColor: color.accent,
  },
  metricCardAccentAlert: {
    backgroundColor: color.alert,
  },
  metricCardAccentWarning: {
    backgroundColor: color.elevated,
  },
  metricCardNarrow: {
    width: '47%',
    flexGrow: 0,
    flexBasis: '47%',
    flexShrink: 1,
  },
  metricCardLabel: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.textSecondary,
    letterSpacing: 0.5,
    lineHeight: 12,
    flexShrink: 1,
  },
  metricCardValue: {
    fontFamily: font.displayBold,
    fontSize: 20,
    lineHeight: 27,
    color: color.textPrimary,
    fontVariant: ['tabular-nums'],
    includeFontPadding: false,
  },
  metricValuePlate: {
    minHeight: 64,
    flexDirection: 'column',
    alignItems: 'flex-start',
    justifyContent: 'center',
    gap: 2,
    backgroundColor: color.panelStrong,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 12,
    paddingHorizontal: space.sm,
    paddingVertical: space.sm,
  },
  metricValuePlateAlert: {
    backgroundColor: 'rgba(255, 113, 135, 0.08)',
    borderColor: 'rgba(255, 113, 135, 0.3)',
  },
  metricValuePlateWarning: {
    backgroundColor: color.softWarning,
    borderColor: 'rgba(247, 198, 108, 0.3)',
  },
  metricValueEyebrow: {
    fontFamily: font.mono,
    fontSize: 8,
    color: color.textTertiary,
    letterSpacing: 0.5,
  },
  metricCardSub: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    lineHeight: 15,
    color: color.textSecondary,
  },
  cardBox: {
    backgroundColor: color.surface,
    borderRadius: 20,
    padding: space.lg,
    borderWidth: 1,
    borderColor: '#1F2937',
  },
  teamMetricCardWarning: {
    borderColor: 'rgba(247, 198, 108, 0.35)',
  },
  teamMetricCardAlert: {
    borderColor: 'rgba(255, 113, 135, 0.4)',
  },
  staffCardHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginBottom: space.sm,
  },
  staffAvatar: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.softSuccess,
    borderWidth: 1,
    borderColor: 'rgba(92, 228, 183, 0.25)',
  },
  staffAvatarText: {
    fontFamily: font.displayBold,
    fontSize: 13,
    color: color.accent,
  },
  staffIdentity: {
    flex: 1,
    minWidth: 0,
  },
  staffRole: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    color: color.textSecondary,
    marginTop: 2,
  },
  staffUnit: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.textTertiary,
    marginBottom: space.md,
  },
  staffTrendPanel: {
    backgroundColor: color.panelStrong,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 14,
    padding: space.sm,
    marginTop: space.md,
  },
  staffTrendHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  staffTrendTitle: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: color.textPrimary,
  },
  staffTrendSubtitle: {
    fontFamily: font.displayRegular,
    fontSize: 9,
    color: color.textTertiary,
    marginTop: 2,
  },
  staffTrendState: {
    fontFamily: font.monoSemibold,
    fontSize: 8,
    color: color.accent,
    letterSpacing: 0.4,
  },
  staffTrendStateRising: {
    color: color.elevated,
  },
  staffTrendBars: {
    height: 36,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: space.xs,
    marginTop: space.sm,
  },
  staffTrendBarTrack: {
    flex: 1,
    height: '100%',
    justifyContent: 'flex-end',
    overflow: 'hidden',
    backgroundColor: color.surfaceElevated,
    borderRadius: 4,
  },
  staffTrendBar: {
    width: '100%',
    backgroundColor: color.accent,
    borderRadius: 4,
  },
  staffTrendBarRising: {
    backgroundColor: color.elevated,
  },
  staffTrendCheck: {
    fontFamily: font.mono,
    fontSize: 8,
    color: color.textTertiary,
    marginTop: space.xs,
  },
  staffWellbeingNote: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: color.normalDim,
    borderWidth: 1,
    borderColor: 'rgba(92, 228, 183, 0.24)',
    borderRadius: 13,
    padding: space.sm,
    marginTop: space.md,
  },
  staffWellbeingNoteWatch: {
    backgroundColor: color.elevatedDim,
    borderColor: 'rgba(247, 198, 108, 0.3)',
  },
  staffWellbeingNoteAlert: {
    backgroundColor: color.alertDim,
    borderColor: 'rgba(255, 113, 135, 0.34)',
  },
  staffWellbeingStatusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: color.accent,
  },
  staffWellbeingStatusDotWatch: {
    backgroundColor: color.elevated,
  },
  staffWellbeingStatusDotAlert: {
    backgroundColor: color.alert,
  },
  staffWellbeingNoteCopy: {
    flex: 1,
    minWidth: 0,
  },
  staffWellbeingNoteTitle: {
    fontFamily: font.displaySemibold,
    fontSize: 10,
    color: color.accent,
  },
  staffWellbeingNoteTitleWatch: {
    color: color.elevated,
  },
  staffWellbeingNoteTitleAlert: {
    color: color.alert,
  },
  staffWellbeingNoteText: {
    fontFamily: font.displayRegular,
    fontSize: 9,
    lineHeight: 13,
    color: color.textSecondary,
    marginTop: 2,
  },
  staffWellbeingTrend: {
    fontFamily: font.monoSemibold,
    fontSize: 7,
    color: color.textTertiary,
    letterSpacing: 0.4,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: space.xs,
  },
  sectionCount: {
    marginLeft: 'auto',
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.5,
    color: color.textTertiary,
  },
  sectionTitle: {
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.textPrimary,
  },
  sectionSubtext: {
    fontFamily: font.displayRegular,
    fontSize: 12,
    color: color.textSecondary,
    marginBottom: space.md,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.accent,
    marginRight: space.xs,
  },
  yellowDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#F59E0B',
    marginRight: space.xs,
  },
  redDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#EF4444',
  },
  miniDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  alertCardText: {
    fontFamily: font.displayBold,
    fontSize: 13,
    color: color.textPrimary,
  },
  pillBadge: {
    backgroundColor: color.background,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
    marginLeft: 'auto',
  },
  pillBadgeText: {
    fontFamily: font.displayBold,
    fontSize: 11,
    color: color.textPrimary,
  },
  riskList: {
    gap: space.sm,
  },
  systemStatusBar: {
    backgroundColor: color.alertDim,
    borderWidth: 1,
    borderColor: 'rgba(255, 113, 135, 0.42)',
    borderRadius: 16,
    padding: space.md,
  },
  statusBarHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.xs,
  },
  statusBarTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  statusBarAlertDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: color.alert,
  },
  statusBarAlertTitle: {
    fontFamily: font.displayBold,
    fontSize: 11,
    color: color.alert,
  },
  statusBarSystemText: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textSecondary,
  },
  statusBarBody: {
    fontFamily: font.displayRegular,
    fontSize: 12,
    color: color.textPrimary,
  },
  zoneCard: {
    backgroundColor: color.background,
    borderRadius: 16,
    padding: space.md,
    borderWidth: 1,
    borderColor: '#1F2937',
  },
  zoneHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: space.md,
  },
  zoneEyebrow: {
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.8,
    color: color.textTertiary,
    marginBottom: 3,
  },
  zoneTitle: {
    fontFamily: font.displayBold,
    fontSize: 14,
    color: color.textPrimary,
  },
  zoneDescription: {
    fontFamily: font.displayRegular,
    fontSize: 11,
    lineHeight: 16,
    color: color.textSecondary,
    marginTop: -space.sm,
    marginBottom: space.md,
  },
  statusPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    paddingHorizontal: space.sm,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusPillWatch: {
    backgroundColor: color.softWarning,
  },
  statusPillAlert: {
    backgroundColor: color.softDanger,
  },
  statusPillBaseline: {
    backgroundColor: color.softSuccess,
  },
  staffWatchDot: {
    backgroundColor: color.elevated,
  },
  staffAlertDot: {
    backgroundColor: color.alert,
  },
  staffWatchText: {
    color: color.elevated,
  },
  staffAlertText: {
    color: color.alert,
  },
  statusPillText: {
    fontFamily: font.displayBold,
    fontSize: 9,
    color: color.accent,
  },
  zoneStatsGrid: {
    gap: space.sm,
  },
  zoneMetricRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#1F2937',
    paddingBottom: space.xs,
  },
  zoneMetricLabel: {
    fontFamily: font.mono,
    fontSize: 11,
    color: color.textSecondary,
  },
  zoneMetricVal: {
    fontFamily: font.displayBold,
    fontSize: 12,
    lineHeight: 17,
  },
  zoneValueBadge: {
    minWidth: 38,
    minHeight: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.surfaceElevated,
    borderRadius: 8,
    paddingHorizontal: space.xs,
  },
  workloadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: color.background,
    padding: space.md,
    borderRadius: 12,
    gap: space.md,
  },
  workloadCopy: {
    minWidth: 78,
  },
  workloadLabel: {
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.4,
    color: color.textSecondary,
  },
  workloadValue: {
    fontFamily: font.displayBold,
    fontSize: 22,
    lineHeight: 28,
    color: color.textPrimary,
    marginTop: 2,
  },
  workloadPercent: {
    fontFamily: font.displaySemibold,
    fontSize: 13,
    color: color.textSecondary,
  },
  workloadDetails: {
    flex: 1,
    minWidth: 0,
    gap: space.sm,
  },
  workloadTrack: {
    height: 7,
    overflow: 'hidden',
    borderRadius: 4,
    backgroundColor: color.surfaceElevated,
  },
  workloadTrackFill: {
    width: '72%',
    height: '100%',
    borderRadius: 4,
    backgroundColor: color.accent,
  },
  workloadMetaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: space.xs,
  },
  workflowTip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: color.softSuccess,
    borderWidth: 1,
    borderColor: 'rgba(92, 228, 183, 0.24)',
    borderRadius: 16,
    padding: space.md,
  },
  workflowTipIcon: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: 'rgba(92, 228, 183, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  workflowTipIconText: {
    fontFamily: font.displayBold,
    fontSize: 15,
    color: color.accent,
  },
  workflowTipCopy: {
    flex: 1,
  },
  workflowTipTitle: {
    fontFamily: font.displaySemibold,
    fontSize: 12,
    color: color.textPrimary,
  },
  workflowTipText: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    lineHeight: 15,
    color: color.textSecondary,
    marginTop: 2,
  },
  lowPill: {
    backgroundColor: 'rgba(74, 222, 128, 0.15)',
    paddingHorizontal: space.sm,
    paddingVertical: 2,
    borderRadius: 6,
  },
  lowPillText: {
    fontFamily: font.displayBold,
    fontSize: 10,
    color: color.accent,
  },
  breakText: {
    fontFamily: font.mono,
    fontSize: 11,
    color: color.textSecondary,
  },
  profileHeaderCard: {
    backgroundColor: color.surface,
    borderRadius: 20,
    padding: space.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.md,
    borderWidth: 1,
    borderColor: '#1F2937',
  },
  profileHeaderCardNarrow: {
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  },
  avatarBox: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: '#1F2937',
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.accent,
  },
  profileNameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  profileNameRowNarrow: {
    flexWrap: 'wrap',
  },
  profileName: {
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.textPrimary,
  },
  profileMeta: {
    fontFamily: font.displayRegular,
    fontSize: 11,
    color: color.textSecondary,
    marginTop: 4,
  },
  profileLocation: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.textTertiary,
    marginTop: 4,
  },
  profileInfoRow: {
    flexDirection: 'row',
    gap: space.sm,
  },
  profileInfoTile: {
    flex: 1,
    minWidth: 0,
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 14,
    padding: space.sm,
  },
  profileInfoLabel: {
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.7,
    color: color.textTertiary,
  },
  profileInfoValue: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: color.textPrimary,
    marginTop: 5,
  },
  profileDetailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  profileEditActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.xs,
  },
  profileEditButton: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: space.md,
    borderRadius: 10,
    backgroundColor: color.accent,
  },
  profileEditText: {
    fontFamily: font.displayBold,
    fontSize: 10,
    color: color.background,
  },
  profileCancelButton: {
    minHeight: 34,
    justifyContent: 'center',
    paddingHorizontal: space.sm,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: color.hairline,
  },
  profileCancelText: {
    fontFamily: font.displaySemibold,
    fontSize: 10,
    color: color.textSecondary,
  },
  profileDetailsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: space.sm,
  },
  profileDetailTile: {
    flexGrow: 1,
    flexBasis: '30%',
    minWidth: 140,
    backgroundColor: color.background,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 12,
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
  },
  profileDetailLabel: {
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.6,
    color: color.textTertiary,
  },
  profileDetailValue: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: color.textPrimary,
    marginTop: 5,
  },
  profileDetailInput: {
    minHeight: 30,
    padding: 0,
    marginTop: 2,
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: color.textPrimary,
  },
  profilePickerButton: {
    minHeight: 30,
    justifyContent: 'center',
    marginTop: 2,
  },
  profileDetailInputText: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: color.textPrimary,
  },
  phoneInputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 30,
    marginTop: 2,
    gap: space.xs,
  },
  callingCodeButton: {
    minHeight: 28,
    justifyContent: 'center',
    paddingHorizontal: space.xs,
    borderRadius: 7,
    backgroundColor: color.surfaceElevated,
  },
  phoneNumberInput: {
    flex: 1,
    minWidth: 0,
    padding: 0,
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: color.textPrimary,
  },
  profilePickerOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.55)',
  },
  profilePickerBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  profilePickerSheet: {
    width: '100%',
    maxWidth: 560,
    height: '78%',
    maxHeight: 720,
    alignSelf: 'center',
    paddingHorizontal: space.md,
    paddingTop: space.md,
    paddingBottom: space.sm,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderWidth: 1,
    borderColor: color.hairline,
    backgroundColor: color.surface,
  },
  profilePickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: space.sm,
  },
  profilePickerTitle: {
    flex: 1,
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.textPrimary,
  },
  profilePickerClose: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 10,
    backgroundColor: color.surfaceElevated,
  },
  profilePickerCloseText: {
    fontFamily: font.displayRegular,
    fontSize: 24,
    lineHeight: 28,
    color: color.textSecondary,
  },
  profilePickerSearch: {
    minHeight: 44,
    marginBottom: space.sm,
    paddingHorizontal: space.md,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 12,
    backgroundColor: color.background,
    fontFamily: font.displayRegular,
    fontSize: 13,
    color: color.textPrimary,
  },
  profilePickerOption: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    paddingHorizontal: space.sm,
    borderBottomWidth: 1,
    borderBottomColor: color.hairline,
  },
  profilePickerOptionLabel: {
    flex: 1,
    fontFamily: font.displaySemibold,
    fontSize: 12,
    color: color.textPrimary,
  },
  profilePickerOptionDetail: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textSecondary,
  },
  profilePickerEmpty: {
    padding: space.lg,
    fontFamily: font.displayRegular,
    fontSize: 12,
    color: color.textSecondary,
    textAlign: 'center',
  },
  profilePickerCount: {
    paddingVertical: space.xs,
    fontFamily: font.mono,
    fontSize: 9,
    color: color.textTertiary,
    textAlign: 'center',
  },
  genderOptions: {
    flexDirection: 'row',
    gap: space.xs,
    marginTop: space.xs,
  },
  genderOption: {
    flex: 1,
    minHeight: 28,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: color.hairline,
  },
  genderOptionSelected: {
    backgroundColor: color.softSuccess,
    borderColor: color.accent,
  },
  genderOptionText: {
    fontFamily: font.displaySemibold,
    fontSize: 10,
    color: color.textSecondary,
  },
  genderOptionTextSelected: {
    color: color.accent,
  },
  shiftTimerBox: {
    backgroundColor: color.background,
    paddingHorizontal: space.sm,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 12,
    alignItems: 'center',
  },
  shiftTimeValue: {
    fontFamily: font.displayBold,
    fontSize: 18,
    color: color.accent,
    fontVariant: ['tabular-nums'],
  },
  shiftTimeLabel: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.textTertiary,
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  toggleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: color.background,
    padding: space.sm,
    borderRadius: 12,
  },
  preferenceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: color.background,
    borderRadius: 14,
    paddingHorizontal: space.sm,
    paddingVertical: 10,
  },
  preferenceCopy: {
    flex: 1,
    minWidth: 0,
  },
  preferenceTitle: {
    fontFamily: font.displaySemibold,
    fontSize: 12,
    color: color.textPrimary,
  },
  preferenceDescription: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    lineHeight: 14,
    color: color.textSecondary,
    marginTop: 3,
  },
  toggleLabel: {
    fontFamily: font.displayRegular,
    fontSize: 12,
    color: color.textPrimary,
    flex: 1,
  },
  accountProtectedBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: color.background,
    padding: space.md,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: color.hairline,
  },
  securityIcon: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.softSuccess,
  },
  securityIconText: {
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.accent,
  },
  securityCopy: {
    flex: 1,
  },
  securityCheck: {
    backgroundColor: color.softSuccess,
    borderRadius: 8,
    paddingHorizontal: space.xs,
    paddingVertical: 5,
  },
  securityCheckText: {
    fontFamily: font.monoSemibold,
    fontSize: 7,
    color: color.accent,
  },
  protectedText: {
    fontFamily: font.displayBold,
    fontSize: 12,
    color: color.textPrimary,
  },
  protectedSub: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    color: color.textSecondary,
  },
  miniMetricBox: {
    flex: 1,
    minWidth: 0,
    backgroundColor: color.background,
    borderRadius: 12,
    padding: 7,
    borderWidth: 1,
    borderColor: color.hairline,
  },
  staffMetricLabel: {
    height: 24,
    fontFamily: font.mono,
    fontSize: 8,
    lineHeight: 11,
    color: color.textSecondary,
    letterSpacing: 0.35,
    textAlign: 'left',
  },
  miniMetricValuePlate: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 34,
    marginTop: space.xs,
    paddingHorizontal: space.xs,
    backgroundColor: color.surfaceElevated,
    borderRadius: 8,
  },
  miniMetricAccent: {
    width: 3,
    height: 16,
    borderRadius: 2,
    marginRight: space.xs,
    backgroundColor: color.accent,
  },
  miniMetricVal: {
    flex: 1,
    fontFamily: font.displayBold,
    fontSize: 14,
    lineHeight: 19,
    color: color.textPrimary,
    textAlign: 'right',
    includeFontPadding: false,
  },
  scheduleCard: {
    backgroundColor: color.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: color.hairline,
    padding: space.md,
  },
  scheduleCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
    marginBottom: space.md,
  },
  scheduleTitle: {
    fontFamily: font.displayBold,
    fontSize: 15,
    color: color.textPrimary,
  },
  scheduleCoverageBadge: {
    backgroundColor: color.softSuccess,
    borderRadius: 8,
    paddingHorizontal: space.sm,
    paddingVertical: 6,
  },
  scheduleCoverageText: {
    fontFamily: font.monoSemibold,
    fontSize: 8,
    color: color.accent,
    letterSpacing: 0.3,
  },
  scheduleStatsRow: {
    flexDirection: 'row',
    backgroundColor: color.panelStrong,
    borderRadius: 13,
    paddingVertical: space.sm,
  },
  scheduleStat: {
    flex: 1,
    minWidth: 0,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 2,
  },
  scheduleStatValue: {
    fontFamily: font.displayBold,
    fontSize: 17,
    color: color.textPrimary,
  },
  scheduleStatLabel: {
    fontFamily: font.mono,
    fontSize: 7,
    lineHeight: 10,
    color: color.textTertiary,
    textAlign: 'center',
    marginTop: 3,
  },
  scheduleDivider: {
    height: 1,
    backgroundColor: color.hairline,
    marginVertical: space.md,
  },
  scheduleTimelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  scheduleTimelineMarker: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: color.softSuccess,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scheduleTimelineDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    backgroundColor: color.accent,
  },
  scheduleTimelineCopy: {
    flex: 1,
    minWidth: 0,
  },
  scheduleTimelineTitle: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: color.textPrimary,
  },
  scheduleTimelineSubtitle: {
    fontFamily: font.displayRegular,
    fontSize: 9,
    lineHeight: 14,
    color: color.textSecondary,
    marginTop: 3,
  },
  scheduleActiveBadge: {
    backgroundColor: color.softSuccess,
    borderRadius: 7,
    paddingHorizontal: 7,
    paddingVertical: 4,
  },
  scheduleActiveText: {
    fontFamily: font.monoSemibold,
    fontSize: 7,
    color: color.accent,
  },
  shiftTrackerCard: {
    backgroundColor: color.surfaceElevated,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 18,
    padding: space.md,
  },
  shiftTrackerCompact: {
    paddingVertical: space.sm,
  },
  shiftTrackerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: space.sm,
  },
  shiftTrackerTitleGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
  },
  shiftTrackerIcon: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.softSuccess,
  },
  shiftTrackerIconText: {
    fontFamily: font.displayBold,
    fontSize: 18,
    color: color.accent,
  },
  shiftTrackerEyebrow: {
    fontFamily: font.mono,
    fontSize: 8,
    letterSpacing: 0.5,
    color: color.textTertiary,
  },
  shiftTrackerTitle: {
    fontFamily: font.displayBold,
    fontSize: 14,
    color: color.textPrimary,
    marginTop: 3,
    fontVariant: ['tabular-nums'],
  },
  shiftTrackerLive: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: color.softSuccess,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 5,
  },
  shiftProgressTrack: {
    height: 8,
    overflow: 'hidden',
    backgroundColor: color.panelStrong,
    borderRadius: 5,
    marginTop: space.md,
  },
  shiftProgressFill: {
    width: '61%',
    height: '100%',
    backgroundColor: color.accent,
    borderRadius: 5,
  },
  shiftTimeStats: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: space.sm,
  },
  shiftStatRight: {
    alignItems: 'flex-end',
  },
  shiftStatValue: {
    fontFamily: font.displayBold,
    fontSize: 14,
    color: color.textPrimary,
    fontVariant: ['tabular-nums'],
  },
  shiftStatRemaining: {
    fontFamily: font.displayBold,
    fontSize: 14,
    color: color.accent,
    fontVariant: ['tabular-nums'],
  },
  shiftStatLabel: {
    fontFamily: font.mono,
    fontSize: 8,
    color: color.textTertiary,
    letterSpacing: 0.6,
    marginTop: 2,
  },
  shiftTrackerFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: color.hairline,
    marginTop: space.sm,
    paddingTop: space.sm,
  },
  shiftTrackerFooterText: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    color: color.textSecondary,
  },
  shiftTrackerPercent: {
    fontFamily: font.monoSemibold,
    fontSize: 10,
    color: color.accent,
  },
  staffScheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: color.background,
    borderRadius: 12,
    padding: space.sm,
    marginBottom: space.md,
  },
  staffScheduleItem: {
    flex: 1,
  },
  staffScheduleSeparator: {
    width: 1,
    height: 28,
    backgroundColor: color.hairline,
    marginHorizontal: space.md,
  },
  staffScheduleLabel: {
    fontFamily: font.mono,
    fontSize: 8,
    color: color.textTertiary,
    letterSpacing: 0.4,
  },
  staffScheduleValue: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: color.textPrimary,
    marginTop: 3,
    fontVariant: ['tabular-nums'],
  },
  profileScheduleRow: {
    flexDirection: 'row',
    gap: space.sm,
    marginBottom: space.md,
  },
  scheduleBlock: {
    flex: 1,
    minWidth: 0,
    backgroundColor: color.background,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 14,
    padding: space.sm,
  },
  scheduleBlockActive: {
    borderColor: 'rgba(92, 228, 183, 0.4)',
    backgroundColor: color.normalDim,
  },
  scheduleBlockHeading: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  scheduleBlockLabel: {
    fontFamily: font.mono,
    fontSize: 8,
    color: color.textTertiary,
    letterSpacing: 0.4,
  },
  scheduleBlockDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.accent,
  },
  scheduleBlockTime: {
    fontFamily: font.displayBold,
    fontSize: 12,
    color: color.textSecondary,
    marginTop: 7,
    fontVariant: ['tabular-nums'],
  },
  scheduleBlockTimeActive: {
    color: color.accent,
  },
  scheduleBlockDuration: {
    fontFamily: font.displayRegular,
    fontSize: 9,
    color: color.textTertiary,
    marginTop: 3,
  },
  breakPlanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    backgroundColor: color.panelStrong,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 14,
    padding: space.sm,
  },
  breakPlanIcon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.softWarning,
  },
  breakPlanIconText: {
    fontFamily: font.displayBold,
    fontSize: 16,
    color: color.elevated,
  },
  breakPlanCopy: {
    flex: 1,
    minWidth: 0,
  },
  breakPlanTitle: {
    fontFamily: font.displaySemibold,
    fontSize: 11,
    color: color.textPrimary,
  },
  breakPlanSub: {
    fontFamily: font.displayRegular,
    fontSize: 9,
    lineHeight: 14,
    color: color.textSecondary,
    marginTop: 3,
  },
  breakPlanCount: {
    minWidth: 35,
    alignItems: 'center',
    backgroundColor: color.softSuccess,
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 6,
  },
  breakPlanCountText: {
    fontFamily: font.monoSemibold,
    fontSize: 9,
    color: color.accent,
  },
  profileIdentityNarrow: {
    flex: 1,
    minWidth: 0,
  },
  profileCardNarrow: {
    width: '100%',
    gap: space.sm,
  },
  signOutButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(248, 113, 113, 0.4)',
    backgroundColor: 'rgba(127, 29, 29, 0.22)',
    paddingHorizontal: space.lg,
  },
  signOutButtonDisabled: {
    opacity: 0.6,
  },
  signOutButtonText: {
    fontFamily: font.displayBold,
    fontSize: 13,
    color: '#FCA5A5',
  },
});
