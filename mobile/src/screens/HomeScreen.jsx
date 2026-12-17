import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GharwantaLogo } from '../components/illustrations/GharwantaArtwork';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SHADOWS, SPACING } from '../theme/tokens';

/**
 * Post-authentication landing screen verifying real JWT session state.
 */
export function HomeScreen({ navigation }) {
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
    navigation.replace('Login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <GharwantaLogo size={54} />
          <View style={styles.badge}>
            <MaterialCommunityIcons
              name="check-decagram"
              size={16}
              color={COLORS.secondary}
            />
            <Text style={styles.badgeText}>Authenticated</Text>
          </View>
        </View>

        <Text style={styles.greeting}>Namaste, {user?.name || 'Customer'}!</Text>
        <Text style={styles.subtitle}>
          You are signed in to Gharwanta Multi-Vendor Homemade Marketplace.
        </Text>

        <View style={styles.infoBox}>
          <Text style={styles.infoLine}>Mobile: {user?.phone || '-'}</Text>
          {user?.email ? <Text style={styles.infoLine}>Email: {user.email}</Text> : null}
          <Text style={styles.infoLine}>Role: {user?.role || 'customer'}</Text>
        </View>

        <PrimaryButton
          title="Logout"
          variant="outline"
          onPress={handleLogout}
          style={styles.logoutBtn}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  card: {
    backgroundColor: COLORS.surface,
    borderRadius: RADIUS.xl,
    padding: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.outline,
    ...SHADOWS.card,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.secondaryContainer,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: RADIUS.full,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.secondary,
  },
  greeting: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.textPrimary,
  },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: COLORS.textSecondary,
    lineHeight: 20,
  },
  infoBox: {
    marginTop: SPACING.md,
    backgroundColor: COLORS.surfaceVariant,
    borderRadius: RADIUS.md,
    padding: SPACING.md,
    gap: 4,
  },
  infoLine: {
    fontSize: 13.5,
    fontWeight: '600',
    color: COLORS.textPrimary,
  },
  logoutBtn: {
    marginTop: SPACING.lg,
  },
});
