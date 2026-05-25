// src/components/AIBrackets.tsx

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';
import { colors } from '../theme';

interface AIBracketsProps {
  detected: boolean;
  size?: number;
}

export const AIBrackets: React.FC<AIBracketsProps> = ({ detected, size = 180 }) => {
  const pulseAnim = useRef(new Animated.Value(0.95)).current;
  const bracketColor = detected ? colors.primary : colors.textTertiary;

  useEffect(() => {
    if (detected) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.05,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0.95,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1.0);
    }
  }, [detected, pulseAnim]);

  return (
    <Animated.View style={[
      styles.bracketsContainer,
      {
        width: size,
        height: size,
        transform: [{ scale: pulseAnim }],
      }
    ]}>
      {/* 4 L-shaped Corners */}
      <View style={[styles.corner, styles.topLeft, { borderColor: bracketColor }]} />
      <View style={[styles.corner, styles.topRight, { borderColor: bracketColor }]} />
      <View style={[styles.corner, styles.bottomLeft, { borderColor: bracketColor }]} />
      <View style={[styles.corner, styles.bottomRight, { borderColor: bracketColor }]} />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  bracketsContainer: {
    position: 'absolute',
    justifyContent: 'center',
    alignItems: 'center',
    pointerEvents: 'none',
  },
  corner: {
    position: 'absolute',
    width: 20,
    height: 20,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
});
