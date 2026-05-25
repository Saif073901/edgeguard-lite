// src/components/ChallengePrompt.tsx

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors, typography, borderRadius, spacing } from '../theme';

interface ChallengePromptProps {
  challenge: 'blink' | 'turn_left' | 'turn_right' | 'nod' | 'smile';
  active: boolean;
}

export const ChallengePrompt: React.FC<ChallengePromptProps> = ({ challenge, active }) => {
  const borderGlowAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (active) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(borderGlowAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: false, // color interpolation cannot use native driver
          }),
          Animated.timing(borderGlowAnim, {
            toValue: 0,
            duration: 1000,
            useNativeDriver: false,
          }),
        ])
      ).start();
    } else {
      borderGlowAnim.setValue(0);
    }
  }, [active, borderGlowAnim]);

  const getChallengeDetails = () => {
    switch (challenge) {
      case 'blink':
        return {
          instruction: 'Blink Your Eyes',
          subText: 'Detection active... keep looking at the camera',
          icon: '👁️',
        };
      case 'turn_left':
        return {
          instruction: 'Turn Head Slightly Left',
          subText: 'Slowly turn left then face forward',
          icon: '👈',
        };
      case 'turn_right':
        return {
          instruction: 'Turn Head Slightly Right',
          subText: 'Slowly turn right then face forward',
          icon: '👉',
        };
      case 'nod':
        return {
          instruction: 'Nod Your Head',
          subText: 'Slowly nod head up and down',
          icon: '👇',
        };
      case 'smile':
        return {
          instruction: 'Smile Natural',
          subText: 'Ensure eyes and mouth are completely visible',
          icon: '😊',
        };
    }
  };

  const details = getChallengeDetails();

  const borderColorInterpolated = borderGlowAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['rgba(201, 168, 76, 0.2)', 'rgba(201, 168, 76, 0.8)']
  });

  return (
    <Animated.View style={[
      styles.card,
      {
        borderColor: borderColorInterpolated,
        borderWidth: active ? 2 : 1,
        backgroundColor: active ? 'rgba(20, 20, 30, 0.9)' : colors.surface,
      }
    ]}>
      <View style={styles.container}>
        <Text style={styles.icon}>{details.icon}</Text>
        <View style={styles.textContainer}>
          <Text style={styles.instruction}>{details.instruction}</Text>
          <Text style={styles.subText}>{details.subText}</Text>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: borderRadius.md,
    padding: spacing.md,
    marginVertical: spacing.sm,
    width: '100%',
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  icon: {
    fontSize: 28,
    marginRight: spacing.md,
  },
  textContainer: {
    flex: 1,
  },
  instruction: {
    color: colors.primary,
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    fontFamily: typography.fontFamily,
  },
  subText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
    marginTop: 2,
  },
});
