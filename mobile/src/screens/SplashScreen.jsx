import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GharwantaLogo } from '../components/illustrations/GharwantaArtwork';
import { useAuth } from '../context/AuthContext';
import { COLORS, SPACING } from '../theme/tokens';

export function SplashScreen({ navigation }) {
  const { bootstrapSession } = useAuth();
  const scaleAnim = useRef(new Animated.Value(0.72)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const taglineSlide = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 65,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 650,
        useNativeDriver: true,
      }),
      Animated.timing(taglineSlide, {
        toValue: 0,
        duration: 700,
        useNativeDriver: true,
      }),
    ]).start();

    let active = true;
    const minimumSplash = new Promise((resolve) => setTimeout(resolve, 1600));

    Promise.all([bootstrapSession(), minimumSplash]).then(([session]) => {
      if (!active) return;
      if (session.authenticated) {
        navigation.replace('Home');
      } else if (session.onboardingDone) {
        navigation.replace('Login');
      } else {
        navigation.replace('Onboarding');
      }
    });

    return () => {
      active = false;
    };
  }, [bootstrapSession, navigation, opacityAnim, scaleAnim, taglineSlide]);

  return (
    <SafeAreaView style={styles.container}>
      {/* Subtle decorative background accents */}
      <View style={styles.topCircle} />
      <View style={styles.bottomCircle} />

      <Animated.View
        style={[
          styles.centerContent,
          { opacity: opacityAnim, transform: [{ scale: scaleAnim }] },
        ]}
      >
        <View style={styles.logoHalo}>
          <GharwantaLogo size={108} />
        </View>

        <Text style={styles.brandName}>Gharwanta</Text>

        <Animated.Text
          style={[styles.tagline, { transform: [{ translateY: taglineSlide }] }]}
        >
          Made with Love, Delivered with Care.
        </Animated.Text>
      </Animated.View>

      <View style={styles.footer}>
        <Text style={styles.footerBadge}>Multi-Vendor Homemade Marketplace</Text>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topCircle: {
    position: 'absolute',
    top: -80,
    right: -60,
    width: 240,
    height: 240,
    borderRadius: 120,
    backgroundColor: '#FEF3C7',
    opacity: 0.75,
  },
  bottomCircle: {
    position: 'absolute',
    bottom: -90,
    left: -70,
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: '#DCFCE7',
    opacity: 0.6,
  },
  centerContent: {
    alignItems: 'center',
    paddingHorizontal: SPACING.xl,
  },
  logoHalo: {
    padding: 14,
    borderRadius: 72,
    backgroundColor: COLORS.white,
    shadowColor: '#78350F',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 6,
  },
  brandName: {
    marginTop: SPACING.lg,
    fontSize: 36,
    fontWeight: '900',
    letterSpacing: 0.8,
    color: COLORS.primaryDark,
  },
  tagline: {
    marginTop: SPACING.sm,
    fontSize: 15,
    fontWeight: '600',
    color: COLORS.textSecondary,
    textAlign: 'center',
  },
  footer: {
    position: 'absolute',
    bottom: 36,
  },
  footerBadge: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    backgroundColor: COLORS.primaryContainer,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
});
