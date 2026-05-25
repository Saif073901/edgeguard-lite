// src/components/PulseGlow.tsx

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated } from 'react-native';

interface PulseGlowProps {
  color?: string;
  size?: number;
  active?: boolean;
}

export const PulseGlow: React.FC<PulseGlowProps> = ({
  color = '#C9A84C',
  size = 140,
  active = true
}) => {
  const scaleAnim1 = useRef(new Animated.Value(0.8)).current;
  const opacityAnim1 = useRef(new Animated.Value(0.6)).current;

  const scaleAnim2 = useRef(new Animated.Value(0.8)).current;
  const opacityAnim2 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    if (active) {
      Animated.parallel([
        Animated.loop(
          Animated.parallel([
            Animated.timing(scaleAnim1, {
              toValue: 1.5,
              duration: 2000,
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnim1, {
              toValue: 0,
              duration: 2000,
              useNativeDriver: true,
            })
          ])
        ),
        Animated.loop(
          Animated.parallel([
            Animated.timing(scaleAnim2, {
              toValue: 1.8,
              duration: 2500,
              delay: 800,
              useNativeDriver: true,
            }),
            Animated.timing(opacityAnim2, {
              toValue: 0,
              duration: 2500,
              delay: 800,
              useNativeDriver: true,
            })
          ])
        )
      ]).start();
    } else {
      scaleAnim1.setValue(0.8);
      opacityAnim1.setValue(0.6);
      scaleAnim2.setValue(0.8);
      opacityAnim2.setValue(0.3);
    }
  }, [active, scaleAnim1, opacityAnim1, scaleAnim2, opacityAnim2]);

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      {active && (
        <>
          <Animated.View style={[
            styles.glowRing,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: color,
              opacity: opacityAnim1,
              transform: [{ scale: scaleAnim1 }],
            }
          ]} />
          <Animated.View style={[
            styles.glowRing,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
              backgroundColor: color,
              opacity: opacityAnim2,
              transform: [{ scale: scaleAnim2 }],
            }
          ]} />
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
  },
  glowRing: {
    position: 'absolute',
  },
});
