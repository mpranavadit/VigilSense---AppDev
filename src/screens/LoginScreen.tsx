import React, { useState } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  Pressable,
  Platform,
  KeyboardAvoidingView,
  ScrollView,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

import { color, font, space } from '../../theme/tokens';

const VigilLogo = () => (
  <View style={styles.logoContainer}>
    <View style={styles.logoSquare} />
  </View>
);

const LockedIcon = () => (
  <View style={styles.iconPlaceholder}>
    <Text style={styles.iconText}>🔒</Text>
  </View>
);

const VisibleIcon = () => (
  <View style={styles.iconPlaceholder}>
    <Text style={styles.iconText}>👁️</Text>
  </View>
);

export default function LoginScreen({ onLogin }: { onLogin?: (email?: string) => void }) {
  const [email, setEmail] = useState('amara.reyes@northcampus.org');
  const [password, setPassword] = useState('••••••••••••');
  const [remember, setRemember] = useState(false);

  return (
    <KeyboardAvoidingView style={styles.keyboardView} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <StatusBar style="light" />
      <View style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.topIndicators}>
            <Text style={styles.timeText}>00:32 M</Text>
            <View style={styles.rightIndicators}>
              <Text style={styles.timeText}>5G</Text>
              <Text style={styles.timeText}>🔋 16</Text>
            </View>
          </View>

          <View style={styles.headerWrapper}>
            <View style={styles.vigilHeader}>
              <VigilLogo />
              <View>
                <Text style={styles.brandText}>Vigil</Text>
                <Text style={styles.wardIntelText}>WARD INTELLIGENCE</Text>
              </View>
            </View>

            <View style={styles.statusBadge}>
              <View style={styles.greenDot} />
              <Text style={styles.statusText}>CLINICAL • SYSTEM • SECURE ACCESS</Text>
            </View>

            <View style={styles.heroTextContainer}>
              <Text style={styles.heroText}>
                Clarity
                {'\n'}
                <Text style={styles.heroIndent}>for e</Text>
                {'\n'}
                <Text style={styles.heroDoubleIndent}>very</Text>
                {'\n'}
                shift
                {'\n'}.
              </Text>
            </View>

            <View style={styles.continuedTextContainer}>
              <Text style={styles.continuedText}>Continuous</Text>
            </View>
          </View>

          <View style={styles.formWrapper}>
            <Text style={styles.formContextText}>us.</Text>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>CLINICAL EMAIL</Text>
              <TextInput
                style={styles.textInput}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter email"
                placeholderTextColor={color.textTertiary}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>SECURE PASSWORD</Text>
              <View style={styles.passwordInputContainer}>
                <LockedIcon />
                <TextInput
                  style={[styles.textInput, { flex: 1, paddingLeft: space.sm }]}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="Enter password"
                  placeholderTextColor={color.textTertiary}
                  secureTextEntry
                />
                <VisibleIcon />
              </View>
            </View>

            <View style={styles.checkboxRow}>
              <Pressable style={[styles.checkbox, remember && styles.checkboxChecked]} onPress={() => setRemember(!remember)}>
                {remember && <Text style={styles.checkMark}>✓</Text>}
              </Pressable>
              <View>
                <Text style={styles.rememberLabel}>Remember this workstation</Text>
              </View>
            </View>

            <Pressable
              style={({ pressed }) => [styles.signInButton, { opacity: pressed ? 0.8 : 1 }]}
              onPress={() => onLogin?.(email)}
            >
              <Text style={styles.signInButtonText}>Sign in securely →</Text>
            </Pressable>

            <View style={styles.bottomLine} />
          </View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: color.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: space.xl,
  },
  topIndicators: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: space.md,
    paddingTop: space.sm,
    marginBottom: space.xl,
  },
  rightIndicators: {
    flexDirection: 'row',
    gap: space.sm,
  },
  timeText: {
    fontFamily: font.mono,
    fontSize: 12,
    color: color.textSecondary,
  },
  headerWrapper: {
    paddingHorizontal: space.lg,
    paddingBottom: space.xxl,
  },
  vigilHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginBottom: space.lg,
  },
  logoContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: color.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoSquare: {
    width: 16,
    height: 16,
    backgroundColor: color.background,
  },
  iconPlaceholder: {
    width: 16,
    height: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconText: {
    fontSize: 12,
    color: color.textTertiary,
  },
  brandText: {
    fontFamily: font.displayBold,
    fontSize: 20,
    color: color.textPrimary,
    letterSpacing: 0.5,
  },
  wardIntelText: {
    fontFamily: font.display,
    fontSize: 10,
    color: color.textSecondary,
    letterSpacing: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(74, 222, 128, 0.1)',
    paddingHorizontal: space.sm,
    paddingVertical: space.xs,
    borderRadius: 8,
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: 'rgba(74, 222, 128, 0.3)',
    marginBottom: space.xxl,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.accent,
    marginRight: space.xs,
  },
  statusText: {
    fontFamily: font.displaySemibold,
    fontSize: 9,
    color: color.accent,
    letterSpacing: 0.5,
  },
  heroTextContainer: {
    height: 260,
    marginBottom: space.xs,
  },
  heroText: {
    fontFamily: font.displayBold,
    fontSize: 72,
    color: color.textPrimary,
    lineHeight: 68,
    includeFontPadding: false,
  },
  heroIndent: {
    marginLeft: 30,
  },
  heroDoubleIndent: {
    marginLeft: 60,
    lineHeight: 70,
  },
  continuedTextContainer: {
    marginLeft: 3,
  },
  continuedText: {
    fontFamily: font.display,
    fontSize: 16,
    color: color.textSecondary,
  },
  formWrapper: {
    paddingHorizontal: space.lg,
    borderTopWidth: 1,
    borderTopColor: color.surface,
    paddingTop: space.lg,
    position: 'relative',
  },
  formContextText: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textSecondary,
    position: 'absolute',
    top: -50,
    right: space.lg,
  },
  inputGroup: {
    marginBottom: space.lg,
  },
  inputLabel: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textSecondary,
    marginBottom: space.xs,
    letterSpacing: 1,
  },
  textInput: {
    backgroundColor: color.surface,
    borderRadius: 12,
    paddingHorizontal: space.md,
    paddingVertical: space.md,
    fontFamily: font.mono,
    fontSize: 14,
    color: color.textPrimary,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  passwordInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: color.surface,
    borderRadius: 12,
    paddingRight: space.md,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: space.sm,
    marginBottom: space.xxl,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: color.textTertiary,
    marginRight: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    backgroundColor: color.accent,
    borderColor: color.accent,
  },
  checkMark: {
    fontSize: 14,
    color: color.background,
    fontWeight: 'bold',
  },
  rememberLabel: {
    fontFamily: font.display,
    fontSize: 15,
    color: color.textSecondary,
    lineHeight: 20,
  },
  signInButton: {
    backgroundColor: color.accent,
    borderRadius: 20,
    paddingVertical: space.md,
    paddingHorizontal: space.sm,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'flex-end',
    marginTop: space.md,
  },
  signInButtonText: {
    fontFamily: font.displayBold,
    fontSize: 14,
    color: color.background,
    lineHeight: 18,
    textAlign: 'center',
  },
  bottomLine: {
    height: 4,
    width: '40%',
    backgroundColor: color.surface,
    borderRadius: 2,
    alignSelf: 'center',
    marginTop: space.xxl,
    marginBottom: space.md,
  },
});
