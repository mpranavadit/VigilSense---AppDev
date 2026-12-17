import React, { useMemo, useState } from 'react';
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

type TabType = 'Overview' | 'Staff' | 'Environment' | 'Workflow' | 'Alerts' | 'Profile';
type ProfilePickerType = 'country' | 'callingCode' | 'area' | 'city' | null;
type ProfilePickerOption = { value: string; label: string; detail?: string };

const profileCountries = Country.getAllCountries().sort((first, second) => first.name.localeCompare(second.name));

export default function WardCommandDashboard({ doctorName, onSignOut }: { doctorName: string; onSignOut: () => Promise<void> }) {
  const { width } = useWindowDimensions();
  const isNarrow = width < 700;
  const [activeTab, setActiveTab] = useState<TabType>('Overview');
  const [fatigueSafeguard, setFatigueSafeguard] = useState(true);
  const [breakReminders, setBreakReminders] = useState(true);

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
            <Text style={styles.alertBadgeTopText}>Alerts  2</Text>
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
        {activeTab === 'Overview' && <OverviewView isNarrow={isNarrow} />}
        {activeTab === 'Staff' && <StaffView />}
        {activeTab === 'Environment' && <EnvironmentView />}
        {activeTab === 'Workflow' && <WorkflowView />}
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
        {activeTab === 'Alerts' && <AlertsView />}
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

function OverviewView({ isNarrow }: { isNarrow: boolean }) {
  return (
    <View style={styles.viewStack}>
      <View style={styles.overviewBanner}>
        <View style={styles.overviewBannerHeader}>
          <View>
            <Text style={styles.eyebrow}>WARD SNAPSHOT</Text>
            <Text style={styles.overviewBannerTitle}>Your team at a glance</Text>
          </View>
        </View>
        <View style={styles.snapshotStats}>
          <SnapshotStat value="84" label="MONITORED" tone="normal" />
          <View style={styles.snapshotDivider} />
          <SnapshotStat value="71" label="IN RANGE" tone="normal" />
          <View style={styles.snapshotDivider} />
          <SnapshotStat value="3" label="RISK SIGNALS" tone="warning" />
        </View>
      </View>

      <View style={styles.overallWellbeingCard}>
        <View style={styles.wellbeingIconWrap}>
          <Text style={styles.wellbeingIcon}>♥</Text>
        </View>
        <View style={styles.overallWellbeingCopy}>
          <View style={styles.overallWellbeingTitleRow}>
            <Text style={styles.overallWellbeingTitle}>Overall staff wellbeing</Text>
            <View style={styles.wellbeingGoodBadge}>
              <View style={styles.wellbeingGoodDot} />
              <Text style={styles.wellbeingGoodText}>MOSTLY WITHIN BASELINE</Text>
            </View>
          </View>
          <Text style={styles.overallWellbeingDetail}>Most monitored indicators are within the team’s usual range.</Text>
          <View style={styles.wellbeingProgressTrack}><View style={styles.wellbeingProgressFill} /></View>
          <Text style={styles.wellbeingFootnote}>18 of 24 within baseline · 4 elevated · 2 need review</Text>
        </View>
      </View>

      <View style={styles.scheduleCard}>
        <View style={styles.scheduleCardHeader}>
          <View>
            <Text style={styles.eyebrow}>TODAY’S STAFFING</Text>
            <Text style={styles.scheduleTitle}>Shift & break schedule</Text>
          </View>
          <View style={styles.scheduleCoverageBadge}><Text style={styles.scheduleCoverageText}>24H COVERAGE</Text></View>
        </View>
        <View style={styles.scheduleStatsRow}>
          <ScheduleStat value="2" label="COVERAGE SHIFTS / DAY" />
          <ScheduleStat value="12h" label="PER SHIFT" />
          <ScheduleStat value="60m" label="BREAKS / SHIFT" />
        </View>
        <View style={styles.scheduleDivider} />
        <View style={styles.scheduleTimelineRow}>
          <View style={styles.scheduleTimelineMarker}><View style={styles.scheduleTimelineDot} /></View>
          <View style={styles.scheduleTimelineCopy}>
            <Text style={styles.scheduleTimelineTitle}>Day shift active · 07:00–19:00</Text>
            <Text style={styles.scheduleTimelineSubtitle}>Next team check-in at 15:00 · Night shift starts 19:00</Text>
          </View>
          <View style={styles.scheduleActiveBadge}><Text style={styles.scheduleActiveText}>ACTIVE</Text></View>
        </View>
      </View>

      <ShiftTracker compact />

      <View style={[styles.overviewLayoutRow, isNarrow && styles.overviewLayoutColumn]}>
        <View style={{ flex: isNarrow ? undefined : 1, width: isNarrow ? '100%' : undefined, gap: space.md }}>
          <View style={styles.sectionHeader}>
            <View style={styles.greenDot} />
            <Text style={styles.sectionTitle}>Priority alerts</Text>
            <Text style={styles.sectionCount}>3 EVENTS</Text>
          </View>
          <AlertCard time="10:39:04" title="Elevated fatigue indicator" detail="Staff wellbeing threshold needs review" action="Acknowledge" type="warning" />
          <AlertCard time="10:31:17" title="Environmental reading" detail="Bay 7A air quality needs review" action="Review" type="warning" />
          <AlertCard time="09:54:42" title="Scheduled check complete" detail="Routine observation recorded" action="Resolved" type="resolved" />
        </View>

        <View style={[styles.cardBox, { flex: isNarrow ? undefined : 1, width: isNarrow ? '100%' : undefined }]}> 
          <View style={styles.sectionHeader}>
            <View style={styles.greenDot} />
            <Text style={styles.sectionTitle}>Staff wellbeing signals</Text>
            <View style={styles.pillBadge}><Text style={styles.pillBadgeText}>3</Text></View>
          </View>
          <Text style={styles.sectionSubtext}>Team indicators • next 6 hours</Text>

          <View style={styles.riskList}>
            <RiskRow label="ELEVATED FATIGUE" count="4" />
            <RiskRow label="EXTENDED SHIFTS" count="3" />
            <RiskRow label="BREAKS DUE" count="4" />
            <RiskRow label="HIGH WORKLOAD" count="1" />
          </View>
        </View>
      </View>

      <View style={styles.systemStatusBar}>
        <View style={styles.statusBarHeading}>
          <View style={styles.statusBarTitleGroup}><View style={styles.statusBarAlertDot} /><Text style={styles.statusBarAlertTitle}>ATTENTION REQUIRED</Text></View>
          <Text style={styles.statusBarSystemText}>WARD STATUS</Text>
        </View>
        <Text style={styles.statusBarBody}>
          1 staff member may need a wellbeing check. Follow your organization’s established staff-support procedures.
        </Text>
      </View>
    </View>
  );
}

function StaffView() {
  return (
    <View style={styles.viewStack}>
      <View style={styles.pageIntro}>
        <Text style={styles.eyebrow}>CARE TEAM OVERVIEW</Text>
        <Text style={styles.pageTitle}>Staff monitoring</Text>
        <Text style={styles.pageDescription}>Shift wellbeing, fatigue indicators, and recent staff readings.</Text>
      </View>
      <View style={styles.metricsRow}>
        <TeamMetricCard label="ON SHIFT" value="24" sub="Across 3 care teams" />
        <TeamMetricCard label="WITHIN BASELINE" value="18" sub="75% of monitored staff" />
        <TeamMetricCard label="ELEVATED" value="4" sub="Consider a wellbeing check" isWarning />
        <TeamMetricCard label="NEEDS REVIEW" value="2" sub="Follow team protocol" isAlert />
      </View>

      <View style={styles.staffWellbeingSectionHeader}>
        <View>
          <Text style={styles.sectionTitle}>Staff wellbeing</Text>
          <Text style={styles.staffWellbeingSectionSub}>Individual monitored indicators · latest status</Text>
        </View>
        <View style={styles.staffWellbeingCountBadge}><Text style={styles.staffWellbeingCountText}>24 ON SHIFT</Text></View>
      </View>

      <View style={styles.wellbeingLegend}>
        <Text style={styles.wellbeingLegendTitle}>How to read these indicators</Text>
        <Text style={styles.wellbeingLegendText}>Within baseline = recent readings align with personal baseline. Elevated = consider a supportive check-in. These indicators do not diagnose illness.</Text>
      </View>

      <StaffCard name="Jordan Mitchell" role="Registered nurse" unit="North team · Ward 7" status="WITHIN BASELINE" hr="78 bpm" hrv="54 ms" risk="12" shift="07:00–19:00" breakTime="15:00" lastCheck="14:32" trend="stable" />
      <StaffCard name="Mina Lawson" role="Charge nurse" unit="South team · Ward 7" status="ELEVATED" hr="96 bpm" hrv="38 ms" risk="64" shift="07:00–19:00" breakTime="14:45" lastCheck="14:28" trend="rising" />
    </View>
  );
}

function EnvironmentView() {
  return (
    <View style={styles.viewStack}>
      <View style={styles.pageIntro}>
        <Text style={styles.eyebrow}>FACILITY CONDITIONS</Text>
        <Text style={styles.pageTitle}>Environment</Text>
        <Text style={styles.pageDescription}>Current readings and zone conditions for Ward 7A.</Text>
      </View>
      <View style={styles.metricsRow}>
        <MetricCard label="TEMPERATURE" value="21.7 °C" sub="Within range" />
        <MetricCard label="RELATIVE HUMIDITY" value="43%" sub="Target 40–50%" />
        <MetricCard label="CO₂ MEDIAN" value="604 ppm" sub="Day driving" />
        <MetricCard label="AMBIENT NOISE" value="46 dBA" sub="Peak 68 dBA" />
      </View>

      <View style={styles.cardBox}>
        <View style={styles.sectionHeader}>
          <View style={styles.greenDot} />
          <Text style={styles.sectionTitle}>Ward condition map</Text>
        </View>
        <Text style={styles.sectionSubtext}>Zone comfort and air quality by zone.</Text>

        <View style={styles.zoneCard}>
          <View style={styles.zoneHeader}>
            <View><Text style={styles.zoneEyebrow}>CARE ZONE</Text><Text style={styles.zoneTitle}>Bay 7A</Text></View>
            <View style={styles.statusPill}>
              <View style={styles.greenDot} />
              <Text style={styles.statusPillText}>NORMAL</Text>
            </View>
          </View>
          <Text style={styles.zoneDescription}>Environmental readings grouped by care zone.</Text>
          <View style={styles.zoneStatsGrid}>
            <ZoneMetricRow label="TEMPERATURE" value="21.2°C" />
            <ZoneMetricRow label="HUMIDITY" value="41%" />
            <ZoneMetricRow label="AQI" value="524" valueColor="#F59E0B" />
            <ZoneMetricRow label="PATHOGEN RISK" value="18%" />
          </View>
        </View>
      </View>
    </View>
  );
}

function WorkflowView() {
  return (
    <View style={styles.viewStack}>
      <View style={styles.pageIntro}>
        <Text style={styles.eyebrow}>TEAM OPERATIONS</Text>
        <Text style={styles.pageTitle}>Workflow & response</Text>
        <Text style={styles.pageDescription}>Response, open work, and protected-break indicators.</Text>
      </View>
      <View style={styles.metricsRow}>
        <MetricCard label="MEDIAN RESPONSE" value="2:18" sub="18 sec faster than target" />
        <MetricCard label="ALERT ACKNOWLEDGEMENT" value="96%" sub="Within 5 min" />
        <MetricCard label="OPEN TASKS" value="27" sub="6 due in 30 min" />
        <MetricCard label="FATIGUE RISK" value="2" sub="Clinicians elevated" isAlert />
      </View>

      <View style={styles.cardBox}>
        <View style={styles.sectionHeader}>
          <View style={styles.yellowDot} />
          <Text style={styles.sectionTitle}>Team workload & fatigue</Text>
        </View>
        <Text style={styles.sectionSubtext}>Open staffing view</Text>

        <View style={styles.workloadRow}>
          <View style={styles.workloadCopy}>
            <Text style={styles.workloadLabel}>TEAM WORKLOAD</Text>
            <Text style={styles.workloadValue}>72<Text style={styles.workloadPercent}>%</Text></Text>
          </View>
          <View style={styles.workloadDetails}>
            <View style={styles.workloadTrack}><View style={styles.workloadTrackFill} /></View>
            <View style={styles.workloadMetaRow}>
              <View style={styles.lowPill}><Text style={styles.lowPillText}>LOW</Text></View>
              <Text style={styles.breakText}>Next break · 11:30</Text>
            </View>
          </View>
        </View>
      </View>

      <View style={styles.workflowTip}>
        <View style={styles.workflowTipIcon}><Text style={styles.workflowTipIconText}>✓</Text></View>
        <View style={styles.workflowTipCopy}>
          <Text style={styles.workflowTipTitle}>Break coordination</Text>
          <Text style={styles.workflowTipText}>Coordinate coverage before a team member steps away.</Text>
        </View>
      </View>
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
  const [gender, setGender] = useState<'Male' | 'Female'>('Female');
  const [phone, setPhone] = useState('555 014-7284');
  const [callingCode, setCallingCode] = useState('1');
  const [city, setCity] = useState('Austin');
  const [area, setArea] = useState('Texas');
  const [country, setCountry] = useState('United States');
  const [countryCode, setCountryCode] = useState('US');
  const [areaCode, setAreaCode] = useState('TX');
  const [activeProfilePicker, setActiveProfilePicker] = useState<ProfilePickerType>(null);
  const [pickerSearch, setPickerSearch] = useState('');
  const [savedProfileDetails, setSavedProfileDetails] = useState({
    gender: 'Female' as 'Male' | 'Female',
    phone: '555 014-7284',
    callingCode: '1',
    city: 'Austin',
    area: 'Texas',
    country: 'United States',
    countryCode: 'US',
    areaCode: 'TX',
  });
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
        <View style={styles.avatarBox}><Text style={styles.avatarText}>{doctorInitials || 'DR'}</Text></View>
        <View style={isNarrow ? styles.profileIdentityNarrow : { flex: 1 }}>
          <View style={[styles.profileNameRow, isNarrow && styles.profileNameRowNarrow]}>
            <Text style={styles.profileName}>{doctorName}</Text>
            <View style={styles.statusPill}><View style={styles.greenDot} /><Text style={styles.statusPillText}>ON SHIFT</Text></View>
          </View>
          <Text style={styles.profileMeta}>Attending physician · Internal medicine</Text>
          <Text style={styles.profileLocation}>North Campus · Ward 7</Text>
        </View>
        <View style={styles.shiftTimerBox}>
          <Text style={styles.shiftTimeLabel}>SHIFT LEFT</Text>
          <Text style={styles.shiftTimeValue}>04:42</Text>
        </View>
      </View>

      <View style={styles.profileInfoRow}>
        <View style={styles.profileInfoTile}><Text style={styles.profileInfoLabel}>ROLE</Text><Text style={styles.profileInfoValue}>Attending</Text></View>
        <View style={styles.profileInfoTile}><Text style={styles.profileInfoLabel}>UNIT</Text><Text style={styles.profileInfoValue}>Ward 7</Text></View>
        <View style={styles.profileInfoTile}><Text style={styles.profileInfoLabel}>ACCESS</Text><Text style={styles.profileInfoValue}>Verified</Text></View>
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
                  setSavedProfileDetails({ gender, phone, callingCode, city, area, country, countryCode, areaCode });
                  setIsEditingProfile(false);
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
            ) : <Text style={styles.profileDetailValue}>{gender}</Text>}
          </View>
          <View style={styles.profileDetailTile}>
            <Text style={styles.profileDetailLabel}>PHONE NUMBER</Text>
            {isEditingProfile ? (
              <View style={styles.phoneInputRow}>
                <Pressable onPress={() => setActiveProfilePicker('callingCode')} style={styles.callingCodeButton} accessibilityRole="button">
                  <Text style={styles.profileDetailInputText}>+{callingCode}</Text>
                </Pressable>
                <TextInput value={phone} onChangeText={setPhone} style={styles.phoneNumberInput} keyboardType="phone-pad" placeholder="Phone number" placeholderTextColor={color.textTertiary} />
              </View>
            ) : <Text style={styles.profileDetailValue}>+{callingCode} {phone}</Text>}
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

      <ShiftTracker />

      <View style={styles.cardBox}>
        <View style={styles.sectionHeader}>
          <View style={styles.yellowDot} />
          <Text style={styles.sectionTitle}>Daily schedule</Text>
          <Text style={styles.sectionCount}>12-HOUR ROTATION</Text>
        </View>
        <Text style={styles.sectionSubtext}>Two coverage shifts per day · one scheduled shift per staff member.</Text>
        <View style={styles.profileScheduleRow}>
          <ScheduleBlock label="DAY SHIFT" time="07:00–19:00" active />
          <ScheduleBlock label="NIGHT SHIFT" time="19:00–07:00" />
        </View>
        <View style={styles.breakPlanCard}>
          <View style={styles.breakPlanIcon}><Text style={styles.breakPlanIconText}>◷</Text></View>
          <View style={styles.breakPlanCopy}>
            <Text style={styles.breakPlanTitle}>Protected breaks · 60 min total</Text>
            <Text style={styles.breakPlanSub}>2 × 15-minute breaks + 1 × 30-minute meal break</Text>
          </View>
          <View style={styles.breakPlanCount}><Text style={styles.breakPlanCountText}>1/3</Text></View>
        </View>
      </View>

      <View style={[styles.metricsRow, isNarrow && styles.metricsRowNarrow]}>
        <View style={[styles.cardBox, isNarrow ? styles.profileCardNarrow : { flex: 1 }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.greenDot} />
            <Text style={styles.sectionTitle}>Fatigue safeguards</Text>
          </View>
          <Text style={styles.sectionSubtext}>Personalized recommendations • LOW RISK</Text>

          <PreferenceRow title="Fatigue safeguards" description="Staffing and fatigue indicators" value={fatigueSafeguard} onValueChange={setFatigueSafeguard} />
          <PreferenceRow title="Protected break reminders" description="Prompt the team about planned breaks" value={breakReminders} onValueChange={setBreakReminders} />
        </View>

        <View style={[styles.cardBox, isNarrow ? styles.profileCardNarrow : { flex: 1 }]}>
          <View style={styles.sectionHeader}>
            <View style={styles.greenDot} />
            <Text style={styles.sectionTitle}>Security & access</Text>
          </View>
          <Text style={styles.sectionSubtext}>HIPAA audit enabled</Text>
          <View style={styles.accountProtectedBox}>
            <View style={styles.securityIcon}><Text style={styles.securityIconText}>✓</Text></View>
            <View style={styles.securityCopy}>
              <Text style={styles.protectedText}>Account protected</Text>
              <Text style={styles.protectedSub}>Passkey authentication active</Text>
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

function ScheduleStat({ value, label }: { value: string; label: string }) {
  return (
    <View style={styles.scheduleStat}>
      <Text style={styles.scheduleStatValue}>{value}</Text>
      <Text style={styles.scheduleStatLabel}>{label}</Text>
    </View>
  );
}

function ShiftTracker({ compact = false }: { compact?: boolean }) {
  return (
    <View style={[styles.shiftTrackerCard, compact && styles.shiftTrackerCompact]}>
      <View style={styles.shiftTrackerTop}>
        <View style={styles.shiftTrackerTitleGroup}>
          <View style={styles.shiftTrackerIcon}><Text style={styles.shiftTrackerIconText}>◷</Text></View>
          <View>
            <Text style={styles.shiftTrackerEyebrow}>CURRENT SHIFT · DAY TEAM</Text>
            <Text style={styles.shiftTrackerTitle}>07:00 – 19:00</Text>
          </View>
        </View>
        <View style={styles.shiftTrackerLive}><View style={styles.liveBadgeDot} /><Text style={styles.liveBadgeText}>IN PROGRESS</Text></View>
      </View>
      <View style={styles.shiftProgressTrack}><View style={styles.shiftProgressFill} /></View>
      <View style={styles.shiftTimeStats}>
        <View><Text style={styles.shiftStatValue}>7h 18m</Text><Text style={styles.shiftStatLabel}>WORKED</Text></View>
        <View style={styles.shiftStatRight}><Text style={styles.shiftStatRemaining}>4h 42m</Text><Text style={styles.shiftStatLabel}>REMAINING</Text></View>
      </View>
      {!compact && (
        <View style={styles.shiftTrackerFooter}>
          <Text style={styles.shiftTrackerFooterText}>Shift progress</Text>
          <Text style={styles.shiftTrackerPercent}>61%</Text>
        </View>
      )}
    </View>
  );
}

function ScheduleBlock({ label, time, active = false }: { label: string; time: string; active?: boolean }) {
  return (
    <View style={[styles.scheduleBlock, active && styles.scheduleBlockActive]}>
      <View style={styles.scheduleBlockHeading}>
        <Text style={styles.scheduleBlockLabel}>{label}</Text>
        {active && <View style={styles.scheduleBlockDot} />}
      </View>
      <Text style={[styles.scheduleBlockTime, active && styles.scheduleBlockTimeActive]}>{time}</Text>
      <Text style={styles.scheduleBlockDuration}>12-hour coverage</Text>
    </View>
  );
}

function AlertsView() {
  return (
    <View style={styles.viewStack}>
      <View style={styles.pageIntro}>
        <Text style={styles.eyebrow}>WARD ACTIVITY</Text>
        <Text style={styles.pageTitle}>Alert center</Text>
        <Text style={styles.pageDescription}>Review recent events and their current follow-up state.</Text>
      </View>
      <View style={styles.alertSummaryCard}>
        <View style={styles.alertSummaryIcon}><Text style={styles.alertSummaryIconText}>!</Text></View>
        <View style={styles.alertSummaryCopy}>
          <Text style={styles.alertSummaryTitle}>2 alerts need review</Text>
          <Text style={styles.alertSummaryText}>One event is marked resolved.</Text>
        </View>
        <Text style={styles.alertSummaryCount}>02</Text>
      </View>
      <View style={styles.alertListHeader}>
        <Text style={styles.sectionTitle}>Recent events</Text>
        <Text style={styles.sectionCount}>LATEST FIRST</Text>
      </View>
      <AlertCard time="10:39:04" title="Elevated fatigue indicator" detail="Staff wellbeing threshold needs review" action="Needs acknowledgement" type="warning" />
      <AlertCard time="10:31:17" title="Environmental reading" detail="Bay 7A air quality needs review" action="Review recommended" type="warning" />
      <AlertCard time="09:54:42" title="Scheduled check complete" detail="Routine observation recorded" action="Resolved" type="resolved" />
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

function StaffCard({ name, role, unit, status, hr, hrv, risk, shift, breakTime, lastCheck, trend }: { name: string; role: string; unit: string; status: string; hr: string; hrv: string; risk: string; shift: string; breakTime: string; lastCheck: string; trend: 'stable' | 'rising'; }) {
  const isAlert = status === 'NEEDS REVIEW';
  const isWatch = status === 'ELEVATED';
  return (
    <View style={[styles.cardBox, isAlert && { borderColor: '#EF4444' }]}> 
      <View style={styles.staffCardHeading}>
        <View style={styles.staffAvatar}><Text style={styles.staffAvatarText}>{name.split(' ').map((part) => part[0]).join('')}</Text></View>
        <View style={styles.staffIdentity}>
          <Text style={styles.sectionTitle}>{name}</Text>
          <Text style={styles.staffRole}>{role}</Text>
        </View>
        <View style={[styles.statusPill, isAlert && styles.statusPillAlert, isWatch && styles.statusPillWatch, status === 'WITHIN BASELINE' && styles.statusPillBaseline]}> 
          <View style={[styles.greenDot, isAlert && styles.staffAlertDot, isWatch && styles.staffWatchDot]} />
          <Text style={[styles.statusPillText, isAlert && styles.staffAlertText, isWatch && styles.staffWatchText]}>{status}</Text>
        </View>
      </View>
      <Text style={styles.staffUnit}>{unit}</Text>

      <View style={styles.staffScheduleRow}>
        <View style={styles.staffScheduleItem}>
          <Text style={styles.staffScheduleLabel}>SCHEDULED SHIFT</Text>
          <Text style={styles.staffScheduleValue}>{shift}</Text>
        </View>
        <View style={styles.staffScheduleSeparator} />
        <View style={styles.staffScheduleItem}>
          <Text style={styles.staffScheduleLabel}>NEXT BREAK</Text>
          <Text style={styles.staffScheduleValue}>{breakTime}</Text>
        </View>
      </View>

      <View style={styles.metricsRow}>
        <MiniMetricBox label="HEART RATE" value={hr} />
        <MiniMetricBox label="HRV" value={hrv} />
        <MiniMetricBox label="FATIGUE INDEX" value={risk} />
      </View>

      <View style={styles.staffTrendPanel}>
        <View style={styles.staffTrendHeader}>
          <View>
            <Text style={styles.staffTrendTitle}>Wellbeing trend</Text>
            <Text style={styles.staffTrendSubtitle}>Recent check-ins</Text>
          </View>
          <Text style={[styles.staffTrendState, trend === 'rising' && styles.staffTrendStateRising]}>{trend === 'stable' ? 'STEADY' : 'TRENDING UP'}</Text>
        </View>
        <View style={styles.staffTrendBars}>
          {(trend === 'stable' ? [0.42, 0.5, 0.46, 0.58, 0.52, 0.62, 0.56] : [0.32, 0.4, 0.48, 0.58, 0.68, 0.77, 0.86]).map((level, index) => (
            <View key={index} style={styles.staffTrendBarTrack}>
              <View style={[styles.staffTrendBar, { height: `${level * 100}%` }, trend === 'rising' && index > 4 && styles.staffTrendBarRising]} />
            </View>
          ))}
        </View>
        <Text style={styles.staffTrendCheck}>Last check-in {lastCheck}</Text>
      </View>

      <View style={[styles.staffWellbeingNote, isWatch && styles.staffWellbeingNoteWatch, isAlert && styles.staffWellbeingNoteAlert]}>
        <View style={[styles.staffWellbeingStatusDot, isWatch && styles.staffWellbeingStatusDotWatch, isAlert && styles.staffWellbeingStatusDotAlert]} />
        <View style={styles.staffWellbeingNoteCopy}>
          <Text style={[styles.staffWellbeingNoteTitle, isWatch && styles.staffWellbeingNoteTitleWatch, isAlert && styles.staffWellbeingNoteTitleAlert]}>
            {isAlert ? 'Wellbeing review recommended' : isWatch ? 'Wellbeing indicators elevated' : 'Wellbeing indicators look good'}
          </Text>
          <Text style={styles.staffWellbeingNoteText}>
            {isAlert || isWatch ? 'Consider a supportive check-in and follow workplace guidance.' : 'Current monitored indicators are within this staff member’s usual range.'}
          </Text>
        </View>
        <Text style={styles.staffWellbeingTrend}>{isAlert || isWatch ? 'REVIEW' : 'STABLE'}</Text>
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

function MetricCard({ label, value, sub, isAlert = false }: { label: string; value: string; sub: string; isAlert?: boolean }) {
  const { width } = useWindowDimensions();
  const isNarrow = width < 700;
  return (
    <View style={[styles.metricCard, isNarrow && styles.metricCardNarrow]}>
      <View style={[styles.metricCardAccent, isAlert && styles.metricCardAccentAlert]} />
      <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
        <Text style={styles.metricCardLabel} numberOfLines={2}>{label}</Text>
        {isAlert && <View style={styles.redDot} />}
      </View>
      <View style={[styles.metricValuePlate, isAlert && styles.metricValuePlateAlert]}>
        <Text style={styles.metricValueEyebrow}>CURRENT</Text>
        <Text style={styles.metricCardValue} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      </View>
      <Text style={styles.metricCardSub} numberOfLines={2}>{sub}</Text>
    </View>
  );
}

function TeamMetricCard({ label, value, sub, isAlert = false, isWarning = false }: { label: string; value: string; sub: string; isAlert?: boolean; isWarning?: boolean }) {
  const { width } = useWindowDimensions();
  const isNarrow = width < 700;
  return (
    <View style={[styles.metricCard, isNarrow && styles.metricCardNarrow, isAlert && styles.teamMetricCardAlert, isWarning && styles.teamMetricCardWarning]}> 
      <View style={[styles.metricCardAccent, (isAlert || isWarning) && styles.metricCardAccentAlert, isWarning && styles.metricCardAccentWarning]} />
      <Text style={styles.metricCardLabel} numberOfLines={2}>{label}</Text>
      <View style={[styles.metricValuePlate, isAlert && styles.metricValuePlateAlert, isWarning && styles.metricValuePlateWarning]}>
        <Text style={styles.metricValueEyebrow}>TOTAL</Text>
        <Text style={[styles.metricCardValue, isAlert && { color: color.alert }, isWarning && { color: color.elevated }]} numberOfLines={1} adjustsFontSizeToFit>{value}</Text>
      </View>
      <Text style={styles.metricCardSub} numberOfLines={2}>{sub}</Text>
    </View>
  );
}

function ZoneMetricRow({ label, value, valueColor = color.textPrimary }: { label: string; value: string; valueColor?: string }) {
  return (
    <View style={styles.zoneMetricRow}>
      <Text style={styles.zoneMetricLabel}>{label}</Text>
      <View style={styles.zoneValueBadge}>
        <Text style={[styles.zoneMetricVal, { color: valueColor }]}>{value}</Text>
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
