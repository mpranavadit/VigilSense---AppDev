import React, { useRef, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { color, font, space } from '../../theme/tokens';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

interface VigilLoginScreenProps {
  onLoginSuccess: (fullName?: string) => void;
}

export default function VigilLoginScreen({ onLoginSuccess }: VigilLoginScreenProps) {
  const passwordInputRef = useRef<React.ElementRef<typeof TextInput>>(null);
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isCreatingAccount, setIsCreatingAccount] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [focusedField, setFocusedField] = useState<'email' | 'password' | null>(null);
  const [rememberDevice, setRememberDevice] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');

  const submitCredentials = async () => {
    setFeedback('');
    if (!isSupabaseConfigured && !isCreatingAccount) {
      onLoginSuccess();
      return;
    }
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setFeedback('Enter your clinical email and password to continue.');
      return;
    }
    if (!isSupabaseConfigured || !supabase) {
      setFeedback('Authentication is not configured. Add your Supabase URL and anon key to enable sign-in and account creation.');
      return;
    }
    if (isCreatingAccount && !fullName.trim()) {
      setFeedback('Enter your full name to create your staff account.');
      return;
    }
    if (isCreatingAccount && password.length < 8) {
      setFeedback('Use a password with at least 8 characters.');
      return;
    }
    if (isCreatingAccount && password !== confirmPassword) {
      setFeedback('The passwords do not match. Please check and try again.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (isCreatingAccount) {
        const { data, error } = await supabase.auth.signUp({
          email: normalizedEmail,
          password,
          options: { data: { full_name: fullName.trim(), role: 'staff' } },
        });
        if (error) throw error;
        if (data.session) {
          onLoginSuccess(fullName.trim());
        } else {
          setFeedback('Account created. Check your email to confirm the account, then sign in.');
          setIsCreatingAccount(false);
          setPassword('');
          setConfirmPassword('');
        }
      } else {
        const { data, error } = await supabase.auth.signInWithPassword({ email: normalizedEmail, password });
        if (error) throw error;
        onLoginSuccess(typeof data.user.user_metadata?.full_name === 'string' ? data.user.user_metadata.full_name : undefined);
      }
    } catch (error) {
      setFeedback(error instanceof Error ? error.message : 'Unable to continue. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <StatusBar barStyle="light-content" hidden />
      <ScrollView contentContainerStyle={[styles.scrollContent, isCreatingAccount && styles.createAccountScrollContent]} bounces={false} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={[styles.brandHeader, isCreatingAccount && styles.createAccountBrandHeader]}>
          <View style={styles.brandRow}>
            <View style={styles.logoBadge}>
              <View style={styles.logoSquare} />
            </View>
            <View style={styles.brandCopy}>
              <Text style={styles.brandName}>Vigil<Text style={styles.brandNameAccent}>Sense</Text></Text>
              <Text style={styles.brandSubtitle}>CLINICAL INTELLIGENCE</Text>
            </View>
          </View>

          <View style={styles.productTitleCard}>
            <View style={styles.productTitleAccent} />
            <View style={styles.productTitleCopy}>
              <Text style={styles.productTitleEyebrow}>SMART CARE • REAL-TIME INSIGHT</Text>
              <Text style={styles.productTitle}>Edge-AI based Fatigue Monitoring System</Text>
            </View>
            <View style={styles.aiMark}><Text style={styles.aiMarkText}>AI</Text></View>
          </View>

          <View style={styles.tagRow}>
            <View style={styles.greenDot} />
            <Text style={styles.tagText}>CLINICAL • SECURE ACCESS</Text>
          </View>
        </View>

        <View style={[styles.heroContainer, isCreatingAccount && styles.createAccountHeroContainer]}>
          <Text style={[styles.heroText, isCreatingAccount && styles.createAccountHeroText]}>
            Clarity for{'\n'}every shift
          </Text>
          <Text style={styles.continuousText}>
            Continuous care, every shift.
          </Text>
        </View>

        <View style={[styles.formContainer, isCreatingAccount && styles.createAccountContainer]}>
          <View style={[styles.formHeading, isCreatingAccount && styles.createAccountFormHeading]}>
            <Text style={[styles.formTitle, isCreatingAccount && styles.createAccountFormTitle]}>{isCreatingAccount ? 'Create your account' : 'Welcome back'}</Text>
            <Text style={[styles.formSubtitle, isCreatingAccount && styles.createAccountFormSubtitle]}>{isCreatingAccount ? 'Set up secure access for your staff workspace.' : 'Sign in to your clinical workspace.'}</Text>
          </View>

          {isCreatingAccount && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>FULL NAME</Text>
              <TextInput
                style={[styles.textInput, isCreatingAccount && styles.createAccountTextInput]}
                value={fullName}
                onChangeText={setFullName}
                placeholder="Your name"
                placeholderTextColor={color.textSecondary}
                autoCapitalize="words"
                autoCorrect={false}
                textContentType="name"
              />
            </View>
          )}

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>CLINICAL EMAIL</Text>
            <TextInput
              style={[styles.textInput, isCreatingAccount && styles.createAccountTextInput, focusedField === 'email' && styles.inputFocused]}
              value={email}
              onChangeText={setEmail}
              placeholder="name@hospital.org"
              placeholderTextColor={color.textSecondary}
              autoCapitalize="none"
              keyboardType="email-address"
              autoCorrect={false}
              autoComplete="email"
              textContentType="none"
              onFocus={() => setFocusedField('email')}
              onBlur={() => setFocusedField(null)}
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>{isCreatingAccount ? 'CREATE PASSWORD' : 'SECURE PASSWORD'}</Text>
            <View
              style={[styles.passwordWrapper, isCreatingAccount && styles.createAccountPasswordWrapper, focusedField === 'password' && styles.inputFocused]}
              onTouchStart={() => passwordInputRef.current?.focus()}
            >
              <Text style={styles.lockIcon}>🔒</Text>
              <TextInput
                ref={passwordInputRef}
                style={[styles.passwordInput, isCreatingAccount && styles.createAccountPasswordInput]}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
                keyboardType="default"
                placeholder="Enter your password"
                placeholderTextColor={color.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete={isCreatingAccount ? 'new-password' : 'current-password'}
                textContentType={isCreatingAccount ? 'newPassword' : 'password'}
                returnKeyType="done"
                blurOnSubmit={false}
                selectionColor={color.accent}
                editable
                onPressIn={() => passwordInputRef.current?.focus()}
                onFocus={() => setFocusedField('password')}
                onBlur={() => setFocusedField(null)}
                accessibilityLabel="Password"
                accessibilityHint="Enter your password. Use the visibility control to reveal it."
              />
              {!isCreatingAccount && (
                <Pressable
                  style={styles.visibilityButton}
                  onPress={() => setShowPassword((visible) => !visible)}
                  accessibilityRole="button"
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  accessibilityState={{ selected: showPassword }}
                  hitSlop={8}
                >
                  <Text style={styles.visibilityText}>{showPassword ? 'HIDE' : 'SHOW'}</Text>
                </Pressable>
              )}
            </View>
          </View>

          {isCreatingAccount && (
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>CONFIRM PASSWORD</Text>
              <View style={[styles.passwordWrapper, styles.createAccountPasswordWrapper]}>
                <Text style={styles.lockIcon}>🔒</Text>
                <TextInput
                  style={[styles.passwordInput, styles.createAccountPasswordInput]}
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  secureTextEntry={!showPassword}
                  placeholder="Re-enter your password"
                  placeholderTextColor={color.textSecondary}
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="new-password"
                  textContentType="newPassword"
                  returnKeyType="done"
                  selectionColor={color.accent}
                />
              </View>
              <Text style={styles.passwordHint}>At least 8 characters</Text>
            </View>
          )}

          {feedback ? <Text style={styles.feedbackMessage} accessibilityRole="alert">{feedback}</Text> : null}

          {!isCreatingAccount && (
            <Pressable style={styles.checkboxRow} onPress={() => setRememberDevice((value) => !value)}>
              <View style={[styles.checkbox, rememberDevice && styles.checkboxChecked]} accessibilityRole="checkbox" accessibilityState={{ checked: rememberDevice }}>
                {rememberDevice && <View style={styles.checkboxInnerDot} />}
              </View>
              <Text style={styles.checkboxLabel}>Remember this workstation</Text>
            </Pressable>
          )}

          <Pressable
            style={({ pressed }) => [styles.submitButton, isCreatingAccount && styles.createAccountSubmitButton, pressed && styles.submitButtonPressed, isSubmitting && styles.submitButtonDisabled]}
            onPress={submitCredentials}
            disabled={isSubmitting}
            accessibilityRole="button"
          >
            {isSubmitting ? <ActivityIndicator color={color.background} /> : <Text style={styles.submitButtonText}>{isCreatingAccount ? 'Create staff account →' : 'Sign in'}</Text>}
          </Pressable>

          <View style={styles.authSwitchRow}>
            <Text style={styles.authSwitchText}>{isCreatingAccount ? 'Already have an account?' : 'New to VigilSense?'}</Text>
            <Pressable
              onPress={() => {
                setIsCreatingAccount((current) => !current);
                setShowPassword(false);
                setFeedback('');
              }}
              accessibilityRole="button"
            >
              <Text style={styles.authSwitchAction}>
                {isCreatingAccount ? 'Sign in' : 'Create account'}
              </Text>
            </Pressable>
          </View>

          <View style={styles.securityNote}>
            <View style={styles.securityDot} />
            <Text style={styles.securityText}>Protected clinical access</Text>
            <Text style={styles.securityDivider}>•</Text>
            <Text style={styles.securityText}>Encrypted session</Text>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: color.background,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: space.lg,
    paddingTop: 40,
    paddingBottom: space.xxl,
  },
  createAccountScrollContent: {
    paddingTop: 24,
    paddingBottom: space.lg,
  },
  brandHeader: {
    marginBottom: space.xl,
  },
  createAccountBrandHeader: {
    marginBottom: space.md,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    marginBottom: space.md,
  },
  logoBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: color.softSuccess,
    borderWidth: 1,
    borderColor: 'rgba(92, 228, 183, 0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoSquare: {
    width: 16,
    height: 16,
    backgroundColor: color.accent,
    borderRadius: 5,
  },
  brandCopy: {
    justifyContent: 'center',
  },
  brandName: {
    fontFamily: font.displayBold,
    fontSize: 21,
    color: color.textPrimary,
    letterSpacing: 0.5,
    lineHeight: 25,
  },
  brandNameAccent: {
    color: color.accent,
  },
  brandSubtitle: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.textSecondary,
    letterSpacing: 1.2,
    marginTop: 2,
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: color.panel,
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: color.hairline,
    gap: space.xs,
    maxWidth: '100%',
  },
  productTitleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: color.surface,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: space.md,
    paddingRight: space.sm,
  },
  productTitleAccent: {
    width: 3,
    alignSelf: 'stretch',
    backgroundColor: color.accent,
    marginRight: space.sm,
  },
  productTitleCopy: {
    flex: 1,
    minWidth: 0,
    paddingVertical: space.sm,
  },
  productTitleEyebrow: {
    fontFamily: font.mono,
    fontSize: 8,
    lineHeight: 12,
    letterSpacing: 0.6,
    color: color.accent,
    marginBottom: 3,
  },
  productTitle: {
    fontFamily: font.displaySemibold,
    fontSize: 12,
    lineHeight: 17,
    color: color.textPrimary,
    flexShrink: 1,
  },
  aiMark: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: color.softSuccess,
    marginLeft: space.xs,
  },
  aiMarkText: {
    fontFamily: font.monoSemibold,
    fontSize: 10,
    color: color.accent,
  },
  greenDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.accent,
  },
  tagText: {
    fontFamily: font.mono,
    fontSize: 8,
    color: color.accent,
    letterSpacing: 0.5,
    flexShrink: 1,
  },
  heroContainer: {
    marginBottom: space.xl,
  },
  createAccountHeroContainer: {
    marginBottom: space.md,
  },
  heroText: {
    fontFamily: font.displayBold,
    fontSize: 43,
    color: color.textPrimary,
    lineHeight: 49,
    letterSpacing: -1.4,
    includeFontPadding: false,
  },
  createAccountHeroText: {
    fontSize: 37,
    lineHeight: 42,
  },
  continuousText: {
    fontFamily: font.displayRegular,
    fontSize: 14,
    color: color.textSecondary,
    marginTop: space.sm,
  },
  formContainer: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    backgroundColor: color.panel,
    borderWidth: 1,
    borderColor: color.hairline,
    borderRadius: 20,
    padding: 16,
    gap: 12,
    marginTop: 0,
  },
  createAccountContainer: {
    maxWidth: 380,
    padding: 12,
    gap: 7,
    borderRadius: 16,
  },
  createAccountFormHeading: {
    marginBottom: 0,
  },
  createAccountFormTitle: {
    fontSize: 16,
    lineHeight: 20,
  },
  createAccountFormSubtitle: {
    fontSize: 11,
    lineHeight: 15,
    marginTop: 2,
  },
  formHeading: {
    marginBottom: space.xs,
  },
  formTitle: {
    fontFamily: font.displayBold,
    fontSize: 18,
    lineHeight: 23,
    color: color.textPrimary,
    textAlign: 'left',
  },
  formSubtitle: {
    fontFamily: font.displayRegular,
    fontSize: 12,
    lineHeight: 17,
    color: color.textSecondary,
    marginTop: 3,
    textAlign: 'left',
  },
  inputGroup: {
    gap: space.xs,
    width: '100%',
  },
  inputLabel: {
    fontFamily: font.mono,
    fontSize: 10,
    color: color.textSecondary,
    letterSpacing: 1,
    textAlign: 'left',
  },
  textInput: {
    width: '100%',
    minHeight: 48,
    backgroundColor: color.panelStrong,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: 14,
    paddingHorizontal: space.md,
    paddingVertical: 10,
    fontFamily: font.displayRegular,
    fontSize: 14,
    color: color.textPrimary,
    textAlign: 'left',
  },
  createAccountTextInput: {
    minHeight: 42,
    paddingVertical: 7,
    borderRadius: 12,
    fontSize: 13,
  },
  passwordWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    minHeight: 48,
    backgroundColor: color.panelStrong,
    borderWidth: 1,
    borderColor: color.border,
    borderRadius: 14,
    paddingHorizontal: space.md,
  },
  createAccountPasswordWrapper: {
    minHeight: 42,
    borderRadius: 12,
    paddingHorizontal: space.sm,
  },
  lockIcon: {
    fontSize: 14,
    marginRight: space.sm,
  },
  passwordInput: {
    flex: 1,
    minWidth: 0,
    height: 46,
    paddingVertical: 0,
    paddingHorizontal: 0,
    color: color.textPrimary,
    fontFamily: font.displayRegular,
    fontSize: 14,
    textAlign: 'left',
  },
  createAccountPasswordInput: {
    height: 40,
    fontSize: 13,
  },
  inputFocused: {
    borderColor: color.accent,
    shadowColor: color.accent,
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 2,
  },
  visibilityButton: {
    minWidth: 42,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: space.xs,
    borderRadius: 9,
    backgroundColor: color.surface,
    paddingHorizontal: space.xs,
  },
  visibilityText: {
    fontFamily: font.monoSemibold,
    fontSize: 9,
    letterSpacing: 0.4,
    color: color.accent,
  },
  passwordHint: {
    fontFamily: font.displayRegular,
    fontSize: 10,
    color: color.textTertiary,
    marginTop: 2,
    marginLeft: space.xs,
  },
  feedbackMessage: {
    fontFamily: font.displayRegular,
    fontSize: 11,
    lineHeight: 16,
    color: color.elevated,
    backgroundColor: color.elevatedDim,
    borderWidth: 1,
    borderColor: 'rgba(247, 198, 108, 0.3)',
    borderRadius: 10,
    padding: space.sm,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: space.sm,
    minHeight: 30,
    marginTop: 0,
    marginBottom: 0,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: color.textTertiary,
    backgroundColor: color.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxChecked: {
    borderColor: color.accent,
  },
  checkboxInnerDot: {
    width: 10,
    height: 10,
    borderRadius: 3,
    backgroundColor: color.accent,
  },
  checkboxLabel: {
    fontFamily: font.displayRegular,
    fontSize: 13,
    color: color.textSecondary,
    flex: 1,
    textAlign: 'left',
  },
  submitButton: {
    backgroundColor: color.accent,
    borderRadius: 14,
    minHeight: 54,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: space.xs,
  },
  createAccountSubmitButton: {
    minHeight: 46,
    paddingVertical: 11,
    borderRadius: 12,
    marginTop: 0,
  },
  submitButtonPressed: {
    opacity: 0.82,
    transform: [{ scale: 0.99 }],
  },
  submitButtonDisabled: {
    opacity: 0.65,
  },
  submitButtonText: {
    fontFamily: font.displayBold,
    fontSize: 15,
    color: color.background,
    textAlign: 'center',
  },
  authSwitchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 5,
    paddingTop: space.xs,
  },
  authSwitchText: {
    fontFamily: font.displayRegular,
    fontSize: 12,
    color: color.textSecondary,
  },
  authSwitchAction: {
    fontFamily: font.displayBold,
    fontSize: 12,
    color: color.accent,
    paddingVertical: 4,
    paddingHorizontal: 2,
  },
  securityNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 6,
    paddingTop: space.xs,
  },
  securityDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: color.accent,
  },
  securityText: {
    fontFamily: font.mono,
    fontSize: 9,
    color: color.textTertiary,
  },
  securityDivider: {
    fontSize: 10,
    color: color.textTertiary,
  },
});
