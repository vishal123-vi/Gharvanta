import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { authApi } from '../api/authApi';
import { GharwantaLogo } from '../components/illustrations/GharwantaArtwork';
import { MaterialInput } from '../components/ui/MaterialInput';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { APP_CONFIG } from '../config/env';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import { validateIdentifier, validatePassword } from '../utils/validators';

export function LoginScreen({ navigation }) {
  const { login, savedIdentifier, rememberMePref } = useAuth();

  const [identifier, setIdentifier] = useState(savedIdentifier || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(rememberMePref);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Forgot Password modal state
  const [forgotVisible, setForgotVisible] = useState(false);
  const [forgotIdentifier, setForgotIdentifier] = useState('');
  const [forgotStatus, setForgotStatus] = useState({ type: '', text: '' });
  const [forgotLoading, setForgotLoading] = useState(false);

  useEffect(() => {
    if (savedIdentifier && !identifier) {
      setIdentifier(savedIdentifier);
    }
  }, [savedIdentifier, identifier]);

  const handleLogin = async () => {
    const idError = validateIdentifier(identifier);
    const pwError = validatePassword(password, 4);

    if (idError || pwError) {
      setErrors({ identifier: idError, password: pwError });
      return;
    }

    setErrors({});
    setServerError('');
    setSubmitting(true);

    try {
      await login({
        identifier: identifier.trim(),
        password,
        rememberMe,
      });
      navigation.replace('Home');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async () => {
    const idError = validateIdentifier(forgotIdentifier);
    if (idError) {
      setForgotStatus({ type: 'error', text: idError });
      return;
    }
    setForgotLoading(true);
    setForgotStatus({ type: '', text: '' });
    try {
      const res = await authApi.forgotPassword(forgotIdentifier.trim());
      setForgotStatus({
        type: 'success',
        text: res.message || 'Reset instructions sent.',
      });
    } catch (err) {
      setForgotStatus({ type: 'error', text: err.message });
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          {/* Brand Header */}
          <View style={styles.header}>
            <GharwantaLogo size={72} />
            <Text style={styles.welcomeTitle}>Welcome Back</Text>
            <Text style={styles.welcomeSubtitle}>
              Sign in to Gharwanta to shop authentic homemade products
            </Text>
          </View>

          {/* Material Surface Card */}
          <View style={styles.card}>
            {serverError ? (
              <View style={styles.serverErrorBox}>
                <MaterialCommunityIcons
                  name="alert-circle"
                  size={18}
                  color={COLORS.error}
                />
                <Text style={styles.serverErrorText}>{serverError}</Text>
              </View>
            ) : null}

            <MaterialInput
              label="Mobile Number or Email"
              value={identifier}
              onChangeText={(text) => {
                setIdentifier(text);
                if (errors.identifier) setErrors((e) => ({ ...e, identifier: '' }));
              }}
              placeholder="e.g., 9876543210 or you@email.com"
              icon="account-outline"
              keyboardType="email-address"
              error={errors.identifier}
            />

            <MaterialInput
              label="Password"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                if (errors.password) setErrors((e) => ({ ...e, password: '' }));
              }}
              placeholder="Enter your password"
              icon="lock-outline"
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={handleLogin}
              error={errors.password}
            />

            {/* Remember Me & Forgot Password Row */}
            <View style={styles.optionsRow}>
              <Pressable
                onPress={() => setRememberMe((prev) => !prev)}
                hitSlop={8}
                style={styles.rememberRow}
              >
                <MaterialCommunityIcons
                  name={rememberMe ? 'checkbox-marked' : 'checkbox-blank-outline'}
                  size={22}
                  color={rememberMe ? COLORS.primary : COLORS.textMuted}
                />
                <Text style={styles.rememberText}>Remember Me</Text>
              </Pressable>

              <Pressable
                onPress={() => {
                  setForgotIdentifier(identifier);
                  setForgotStatus({ type: '', text: '' });
                  setForgotVisible(true);
                }}
                hitSlop={8}
              >
                <Text style={styles.forgotLink}>Forgot Password?</Text>
              </Pressable>
            </View>

            <PrimaryButton
              title="Login"
              loading={submitting}
              onPress={handleLogin}
              style={styles.loginBtn}
            />

            {/* Rendered ONLY if Google OAuth client IDs are configured */}
            {APP_CONFIG.googleAuthConfigured ? (
              <>
                <View style={styles.dividerRow}>
                  <View style={styles.dividerLine} />
                  <Text style={styles.dividerText}>OR</Text>
                  <View style={styles.dividerLine} />
                </View>

                <Pressable
                  android_ripple={{ color: '#F5ECE0' }}
                  onPress={() =>
                    setServerError('Connect Google Sign-In handler with configured OAuth client.')
                  }
                  style={styles.googleBtn}
                >
                  <MaterialCommunityIcons name="google" size={20} color="#DB4437" />
                  <Text style={styles.googleText}>Continue with Google</Text>
                </Pressable>
              </>
            ) : null}
          </View>

          {/* Bottom Register Link */}
          <View style={styles.footerRow}>
            <Text style={styles.footerPrompt}>Don't have an account? </Text>
            <Pressable onPress={() => navigation.navigate('Register')} hitSlop={8}>
              <Text style={styles.registerLink}>Register Now</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Forgot Password Modal */}
      <Modal
        visible={forgotVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setForgotVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Reset Password</Text>
            <Text style={styles.modalSubtitle}>
              Enter your registered mobile number or email to request a password reset.
            </Text>

            <MaterialInput
              label="Mobile Number or Email"
              value={forgotIdentifier}
              onChangeText={setForgotIdentifier}
              placeholder="9876543210 or you@email.com"
              icon="email-outline"
              keyboardType="email-address"
            />

            {forgotStatus.text ? (
              <Text
                style={[
                  styles.forgotStatusText,
                  {
                    color:
                      forgotStatus.type === 'error' ? COLORS.error : COLORS.secondary,
                  },
                ]}
              >
                {forgotStatus.text}
              </Text>
            ) : null}

            <View style={styles.modalActions}>
              <PrimaryButton
                title="Cancel"
                variant="outline"
                onPress={() => setForgotVisible(false)}
                style={styles.modalBtn}
              />
              <PrimaryButton
                title="Send Request"
                loading={forgotLoading}
                onPress={handleForgotSubmit}
                style={styles.modalBtn}
              />
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  safeArea: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
  },
  header: {
    alignItems: 'center',
    marginBottom: SPACING.lg,
  },
  welcomeTitle: {
    marginTop: SPACING.md,
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  welcomeSubtitle: {
    marginTop: 6,
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 290,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.outline,
    ...SHADOWS.card,
  },
  serverErrorBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.errorContainer,
    padding: 12,
    borderRadius: RADIUS.md,
    marginBottom: SPACING.md,
  },
  serverErrorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.error,
  },
  optionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.lg,
  },
  rememberRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  rememberText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  forgotLink: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.primary,
  },
  loginBtn: {
    width: '100%',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: SPACING.md,
    gap: 10,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.outline,
  },
  dividerText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.textMuted,
  },
  googleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    minHeight: 50,
    borderRadius: RADIUS.md,
    borderWidth: 1.3,
    borderColor: COLORS.outline,
    backgroundColor: COLORS.surface,
  },
  googleText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.lg,
  },
  footerPrompt: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  registerLink: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(28, 25, 23, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    ...SHADOWS.card,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  modalSubtitle: {
    marginTop: 6,
    marginBottom: SPACING.md,
    fontSize: 13,
    color: COLORS.textSecondary,
    lineHeight: 19,
  },
  forgotStatusText: {
    fontSize: 13,
    fontWeight: '600',
    marginBottom: SPACING.md,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 10,
  },
  modalBtn: {
    flex: 1,
  },
});
