// src/screens/SplashScreen.tsx

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated, Dimensions } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors, typography, spacing } from '../theme';
import { PulseGlow } from '../components/PulseGlow';

type Props = NativeStackScreenProps<RootStackParamList, 'Splash'>;

export const SplashScreen: React.FC<Props> = ({ navigation }) => {
  const logoScale = useRef(new Animated.Value(0.3)).current;
  const logoOpacity = useRef(new Animated.Value(0)).current;
  const textOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // 1. Logo Entrance Animation
    Animated.parallel([
      Animated.spring(logoScale, {
        toValue: 1.0,
        friction: 5,
        tension: 40,
        useNativeDriver: true,
      }),
      Animated.timing(logoOpacity, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
    ]).start();

    // 2. Subtitle Entrance Animation
    Animated.timing(textOpacity, {
      toValue: 1,
      duration: 1000,
      delay: 500,
      useNativeDriver: true,
    }).start();

    // 3. Auto-Navigate to Login Screen
    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 3000);

    return () => clearTimeout(timer);
  }, [navigation, logoScale, logoOpacity, textOpacity]);

  return (
    <View style={styles.container}>
      {/* Background Pulse Glow */}
      <PulseGlow color={colors.primary} size={180} active={true} />

      {/* Logo container */}
      <Animated.View style={[
        styles.logoContainer,
        {
          opacity: logoOpacity,
          transform: [{ scale: logoScale }],
        }
      ]}>
        <Text style={styles.logoIcon}>🛡️</Text>
      </Animated.View>

      {/* App Titles */}
      <Animated.View style={[styles.titleContainer, { opacity: textOpacity }]}>
        <Text style={styles.appName}>EDGEGUARD</Text>
        <Text style={styles.appNameSuffix}>LITE</Text>
        <Text style={styles.appSubtitle}>Offline Edge AI Verification</Text>
      </Animated.View>

      {/* Powered by tag */}
      <Animated.View style={[styles.poweredContainer, { opacity: textOpacity }]}>
        <Text style={styles.poweredText}>POWERED BY NHAI EDGE AI</Text>
      </Animated.View>
    </View>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: colors.surface,
    borderColor: colors.primary,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    shadowColor: colors.primary,
    shadowOpacity: 0.4,
    shadowRadius: 15,
    shadowOffset: { width: 0, height: 0 },
    elevation: 8,
  },
  logoIcon: {
    fontSize: 42,
  },
  titleContainer: {
    alignItems: 'center',
    marginTop: spacing.xl,
    zIndex: 10,
  },
  appName: {
    color: '#FFFFFF',
    fontFamily: typography.fontFamily,
    fontSize: typography.sizes.giant - 2,
    fontWeight: typography.weights.bold,
    letterSpacing: 4,
  },
  appNameSuffix: {
    color: colors.primary,
    fontFamily: typography.fontFamily,
    fontSize: typography.sizes.xxl,
    fontWeight: typography.weights.bold,
    letterSpacing: 2,
    marginTop: 2,
  },
  appSubtitle: {
    color: colors.textSecondary,
    fontFamily: typography.fontFamily,
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.medium,
    marginTop: spacing.md,
    letterSpacing: 1,
  },
  poweredContainer: {
    position: 'absolute',
    bottom: 50,
  },
  poweredText: {
    color: colors.textTertiary,
    fontFamily: typography.fontFamily,
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    letterSpacing: 2,
  },
});
