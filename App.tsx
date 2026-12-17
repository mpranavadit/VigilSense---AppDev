import React, { useEffect, useState } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_800ExtraBold,
} from '@expo-google-fonts/manrope';
import {
  IBMPlexMono_500Medium,
  IBMPlexMono_600SemiBold,
} from '@expo-google-fonts/ibm-plex-mono';

import VigilLoginScreen from './src/screens/VigilLoginScreen';
import WardCommandDashboard from './src/screens/WardCommandDashboard';
import { supabase } from './src/lib/supabase';
import { color } from './theme/tokens';

export default function App() {
  const [fontsLoaded] = useFonts({
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_800ExtraBold,
    IBMPlexMono_500Medium,
    IBMPlexMono_600SemiBold,
  });
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [profileName, setProfileName] = useState('');

  useEffect(() => {
    if (!supabase) return;

    let isMounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (isMounted) {
        setIsLoggedIn(Boolean(data.session));
        const fullName = data.session?.user.user_metadata?.full_name;
        if (typeof fullName === 'string') setProfileName(fullName);
      }
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(Boolean(session));
      const fullName = session?.user.user_metadata?.full_name;
      if (typeof fullName === 'string') setProfileName(fullName);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const handleSignOut = async () => {
    if (supabase) {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    }
    setProfileName('');
    setIsLoggedIn(false);
  };

  if (!fontsLoaded) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color={color.normal} />
      </View>
    );
  }

  return (
    <View style={styles.shell}>
      <StatusBar style="light" />
      <View style={styles.backdropOne} />
      <View style={styles.backdropTwo} />
      <View style={styles.backdropThree} />
      {isLoggedIn
        ? <WardCommandDashboard doctorName={profileName || 'Dr. Amara Reyes'} onSignOut={handleSignOut} />
        : <VigilLoginScreen onLoginSuccess={(fullName) => {
          if (fullName) setProfileName(fullName);
          setIsLoggedIn(true);
        }} />}
    </View>
  );
}

const styles = StyleSheet.create({
  shell: {
    flex: 1,
    backgroundColor: color.background,
    overflow: 'hidden',
  },
  backdropOne: {
    position: 'absolute',
    top: -160,
    right: -120,
    width: 480,
    height: 480,
    borderRadius: 240,
    backgroundColor: color.sigmaTeal,
    opacity: 0.18,
  },
  backdropTwo: {
    position: 'absolute',
    left: -160,
    bottom: -170,
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: color.normal,
    opacity: 0.12,
  },
  backdropThree: {
    position: 'absolute',
    top: '36%',
    left: '32%',
    width: 360,
    height: 360,
    borderRadius: 180,
    backgroundColor: color.accentSoft,
    opacity: 0.05,
  },
  loading: {
    flex: 1,
    backgroundColor: color.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
});