import { MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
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
import { GharwantaLogo } from '../components/illustrations/GharwantaArtwork';
import { MaterialInput } from '../components/ui/MaterialInput';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/tokens';
import {
  validateConfirmPassword,
  validateEmail,
  validateFullName,
  validatePassword,
  validatePhone,
} from '../utils/validators';

export function RegistrationScreen({ navigation }) {
  const { register } = useAuth();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [termsModalVisible, setTermsModalVisible] = useState(false);

  const clearFieldError = (field) => {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleCreateAccount = async () => {
    const nextErrors = {
      fullName: validateFullName(fullName),
      email: validateEmail(email),
      phone: validatePhone(phone),
      password: validatePassword(password, 6),
      confirmPassword: validateConfirmPassword(password, confirmPassword),
      terms: acceptedTerms ? '' : 'Please accept the Terms & Conditions to create an account',
    };

    const hasError = Object.values(nextErrors).some(Boolean);
    if (hasError) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    setServerError('');
    setSubmitting(true);

    try {
      await register({
        name: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        confirmPassword,
        acceptedTerms,
      });
      navigation.replace('Home');
    } catch (err) {
      setServerError(err.message);
    } finally {
      setSubmitting(false);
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
          {/* Compact Back & Brand Header */}
          <View style={styles.topRow}>
            <Pressable
              onPress={() => navigation.goBack()}
              hitSlop={10}
              style={styles.backBtn}
              accessibilityLabel="Back to Login"
            >
              <MaterialCommunityIcons
                name="arrow-left"
                size={24}
                color={COLORS.textPrimary}
              />
            </Pressable>
            <GharwantaLogo size={46} />
            <View style={styles.topSpacer} />
          </View>

          <View style={styles.titleBlock}>
            <Text style={styles.title}>Create Account</Text>
            <Text style={styles.subtitle}>
              Join Gharwanta to discover handcrafted & homemade goods from local creators
            </Text>
          </View>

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
              label="Full Name"
              value={fullName}
              onChangeText={(v) => {
                setFullName(v);
                clearFieldError('fullName');
              }}
              placeholder="e.g., Sunita Devi"
              icon="account-outline"
              autoCapitalize="words"
              error={errors.fullName}
            />

            <MaterialInput
              label="Email Address"
              value={email}
              onChangeText={(v) => {
                setEmail(v);
                clearFieldError('email');
              }}
              placeholder="e.g., sunita@example.com"
              icon="email-outline"
              keyboardType="email-address"
              error={errors.email}
            />

            <MaterialInput
              label="Mobile Number"
              value={phone}
              onChangeText={(v) => {
                setPhone(v.replace(/\D/g, ''));
                clearFieldError('phone');
              }}
              placeholder="10-digit mobile number"
              icon="phone-outline"
              keyboardType="phone-pad"
              maxLength={10}
              error={errors.phone}
            />

            <MaterialInput
              label="Password"
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                clearFieldError('password');
              }}
              placeholder="Minimum 6 characters"
              icon="lock-outline"
              secureTextEntry
              error={errors.password}
            />

            <MaterialInput
              label="Confirm Password"
              value={confirmPassword}
              onChangeText={(v) => {
                setConfirmPassword(v);
                clearFieldError('confirmPassword');
              }}
              placeholder="Re-enter your password"
              icon="lock-check-outline"
              secureTextEntry
              returnKeyType="done"
              onSubmitEditing={handleCreateAccount}
              error={errors.confirmPassword}
            />

            {/* Terms & Conditions Checkbox */}
            <View style={styles.termsWrap}>
              <View style={styles.termsRow}>
                <Pressable
                  onPress={() => {
                    setAcceptedTerms((prev) => !prev);
                    clearFieldError('terms');
                  }}
                  hitSlop={8}
                >
                  <MaterialCommunityIcons
                    name={acceptedTerms ? 'checkbox-marked' : 'checkbox-blank-outline'}
                    size={22}
                    color={acceptedTerms ? COLORS.primary : COLORS.textMuted}
                  />
                </Pressable>
                <Text style={styles.termsText}>
                  I agree to Gharwanta{' '}
                  <Text
                    style={styles.termsLink}
                    onPress={() => setTermsModalVisible(true)}
                  >
                    Terms & Conditions
                  </Text>
                </Text>
              </View>
              {errors.terms ? <Text style={styles.termsError}>{errors.terms}</Text> : null}
            </View>

            <PrimaryButton
              title="Create Account"
              loading={submitting}
              onPress={handleCreateAccount}
            />
          </View>

          <View style={styles.footerRow}>
            <Text style={styles.footerPrompt}>Already have an account? </Text>
            <Pressable onPress={() => navigation.navigate('Login')} hitSlop={8}>
              <Text style={styles.loginLink}>Login</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Terms & Conditions Modal */}
      <Modal
        visible={termsModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setTermsModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Gharwanta Terms & Conditions</Text>
            <ScrollView style={styles.modalBody}>
              <Text style={styles.modalText}>
                1. Gharwanta connects customers with verified local home creators and makers of homemade goods.{'\n\n'}
                2. Please provide accurate mobile number and delivery address details so Cash on Delivery orders can reach you smoothly.{'\n\n'}
                3. Your account credentials are stored securely and used only for order management and customer support.
              </Text>
            </ScrollView>
            <PrimaryButton
              title="Accept & Close"
              onPress={() => {
                setAcceptedTerms(true);
                clearFieldError('terms');
                setTermsModalVisible(false);
              }}
            />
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
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.md,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.sm,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: COLORS.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.outline,
  },
  topSpacer: {
    width: 40,
  },
  titleBlock: {
    marginBottom: SPACING.md,
  },
  title: {
    fontSize: 26,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 13.5,
    color: COLORS.textSecondary,
    lineHeight: 19,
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
  termsWrap: {
    marginBottom: SPACING.lg,
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  termsText: {
    flex: 1,
    fontSize: 13,
    color: COLORS.textSecondary,
  },
  termsLink: {
    color: COLORS.primary,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  termsError: {
    marginTop: 5,
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.error,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.lg,
    marginBottom: SPACING.md,
  },
  footerPrompt: {
    fontSize: 14,
    color: COLORS.textSecondary,
  },
  loginLink: {
    fontSize: 14,
    fontWeight: '800',
    color: COLORS.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(28, 25, 23, 0.5)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: COLORS.surface,
    borderTopLeftRadius: RADIUS.xl,
    borderTopRightRadius: RADIUS.xl,
    padding: SPACING.lg,
    maxHeight: '70%',
  },
  modalTitle: {
    fontSize: 19,
    fontWeight: '900',
    color: COLORS.textPrimary,
    marginBottom: SPACING.sm,
  },
  modalBody: {
    marginBottom: SPACING.md,
  },
  modalText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 21,
  },
});
