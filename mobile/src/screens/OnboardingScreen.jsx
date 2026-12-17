import React, { useRef, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import {
  CreatorsIllustration,
  DiscoverIllustration,
  EasyShopIllustration,
} from '../components/illustrations/GharwantaArtwork';
import { PrimaryButton } from '../components/ui/PrimaryButton';
import { useAuth } from '../context/AuthContext';
import { COLORS, RADIUS, SPACING } from '../theme/tokens';

const SLIDES = [
  {
    key: 'discover',
    title: 'Discover Homemade Products',
    description:
      'Explore authentic pickles, spices, papads, sweets, and handcrafted essentials prepared in real home kitchens.',
    Artwork: DiscoverIllustration,
  },
  {
    key: 'creators',
    title: 'Support Local Home Creators',
    description:
      'Every purchase directly empowers independent home makers, rural artisans, and local family businesses.',
    Artwork: CreatorsIllustration,
  },
  {
    key: 'ease',
    title: 'Shop Handmade Products with Ease',
    description:
      'Simple ordering, reliable doorstep delivery, and flexible Cash on Delivery built for every customer.',
    Artwork: EasyShopIllustration,
  },
];

export function OnboardingScreen({ navigation }) {
  const { width, height } = useWindowDimensions();
  const { completeOnboarding } = useAuth();
  const listRef = useRef(null);
  const [currentIndex, setCurrentIndex] = useState(0);

  const isLastSlide = currentIndex === SLIDES.length - 1;
  const artworkSize = Math.min(width * 0.62, height * 0.32, 240);

  const finishOnboarding = async () => {
    await completeOnboarding();
    navigation.replace('Login');
  };

  const handleNext = () => {
    if (isLastSlide) {
      finishOnboarding();
      return;
    }
    listRef.current?.scrollToIndex({ index: currentIndex + 1, animated: true });
  };

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems?.length > 0 && viewableItems[0].index != null) {
      setCurrentIndex(viewableItems[0].index);
    }
  }).current;

  const viewabilityConfig = useRef({ viewAreaCoveragePercentThreshold: 50 }).current;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.brandMini}>Gharwanta</Text>
        {!isLastSlide ? (
          <Pressable
            onPress={finishOnboarding}
            hitSlop={12}
            android_ripple={{ color: '#FDE68A', borderless: true }}
            style={styles.skipBtn}
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        ) : (
          <View style={styles.skipPlaceholder} />
        )}
      </View>

      <FlatList
        ref={listRef}
        data={SLIDES}
        keyExtractor={(item) => item.key}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        bounces={false}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        getItemLayout={(_, index) => ({
          length: width,
          offset: width * index,
          index,
        })}
        renderItem={({ item }) => {
          const Artwork = item.Artwork;
          return (
            <View style={[styles.slide, { width }]}>
              <View style={styles.artworkWrap}>
                <Artwork size={artworkSize} />
              </View>
              <Text style={styles.title}>{item.title}</Text>
              <Text style={styles.description}>{item.description}</Text>
            </View>
          );
        }}
      />

      <View style={styles.bottomControls}>
        {/* Page indicator dots */}
        <View style={styles.dotsRow}>
          {SLIDES.map((slide, idx) => {
            const active = idx === currentIndex;
            return (
              <View
                key={slide.key}
                style={[styles.dot, active ? styles.dotActive : styles.dotInactive]}
              />
            );
          })}
        </View>

        <PrimaryButton
          title={isLastSlide ? 'Get Started' : 'Next'}
          onPress={handleNext}
          style={styles.ctaButton}
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.lg,
    paddingTop: SPACING.sm,
    minHeight: 48,
  },
  brandMini: {
    fontSize: 16,
    fontWeight: '800',
    color: COLORS.primaryDark,
  },
  skipBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: RADIUS.full,
  },
  skipText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.primary,
  },
  skipPlaceholder: {
    width: 48,
  },
  slide: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: SPACING.xl,
  },
  artworkWrap: {
    marginBottom: SPACING.xl,
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '900',
    color: COLORS.textPrimary,
    textAlign: 'center',
    lineHeight: 31,
  },
  description: {
    marginTop: SPACING.md,
    fontSize: 15,
    lineHeight: 22,
    color: COLORS.textSecondary,
    textAlign: 'center',
    maxWidth: 330,
  },
  bottomControls: {
    paddingHorizontal: SPACING.lg,
    paddingBottom: SPACING.lg,
    gap: SPACING.lg,
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  dot: {
    height: 8,
    borderRadius: 4,
  },
  dotActive: {
    width: 26,
    backgroundColor: COLORS.primary,
  },
  dotInactive: {
    width: 8,
    backgroundColor: COLORS.outline,
  },
  ctaButton: {
    width: '100%',
  },
});
