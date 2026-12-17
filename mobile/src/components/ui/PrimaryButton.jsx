import React from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, RADIUS, SHADOWS } from '../../theme/tokens';

/**
 * Material Design elevated primary action button with Android ripple.
 */
export function PrimaryButton({
  title,
  onPress,
  loading = false,
  disabled = false,
  variant = 'primary',
  style,
}) {
  const isOutline = variant === 'outline';
  const isDisabled = disabled || loading;

  return (
    <View style={[styles.container, !isOutline && SHADOWS.button, style]}>
      <Pressable
        onPress={onPress}
        disabled={isDisabled}
        android_ripple={{ color: isOutline ? '#FDE68A' : '#78350F' }}
        style={({ pressed }) => [
          styles.button,
          isOutline ? styles.outlineBtn : styles.primaryBtn,
          isDisabled && styles.disabledBtn,
          pressed && !isDisabled && styles.pressed,
        ]}
      >
        {loading ? (
          <ActivityIndicator color={isOutline ? COLORS.primary : COLORS.white} />
        ) : (
          <Text style={[styles.text, isOutline ? styles.outlineText : styles.primaryText]}>
            {title}
          </Text>
        )}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: RADIUS.md,
    overflow: 'hidden',
  },
  button: {
    minHeight: 52,
    borderRadius: RADIUS.md,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  primaryBtn: {
    backgroundColor: COLORS.primary,
  },
  outlineBtn: {
    backgroundColor: COLORS.surface,
    borderWidth: 1.5,
    borderColor: COLORS.primary,
  },
  disabledBtn: {
    opacity: 0.6,
  },
  pressed: {
    opacity: 0.9,
  },
  text: {
    fontSize: 16,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
  primaryText: {
    color: COLORS.white,
  },
  outlineText: {
    color: COLORS.primary,
  },
});
