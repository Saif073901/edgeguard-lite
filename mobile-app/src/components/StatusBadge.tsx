// src/components/StatusBadge.tsx

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme';

interface StatusBadgeProps {
  status: 'online' | 'offline' | 'syncing';
  size?: 'sm' | 'md';
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'md' }) => {
  const pulseAnim = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    if (status === 'syncing') {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.0,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 0.4,
            duration: 800,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      pulseAnim.setValue(1.0);
    }
  }, [status, pulseAnim]);

  const getStatusColor = () => {
    switch (status) {
      case 'online':
        return colors.success;
      case 'offline':
        return colors.danger;
      case 'syncing':
        return colors.warning;
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'online':
        return 'ONLINE READY';
      case 'offline':
        return 'OFFLINE ACTIVE';
      case 'syncing':
        return 'SYNCING';
    }
  };

  const dotSize = size === 'sm' ? 6 : 8;
  const paddingVertical = size === 'sm' ? 2 : 4;
  const paddingHorizontal = size === 'sm' ? 6 : 10;
  const fontSize = size === 'sm' ? typography.sizes.xs : typography.sizes.sm;

  return (
    <View style={[
      styles.badgeContainer, 
      { paddingVertical, paddingHorizontal, borderColor: getStatusColor() + '20' }
    ]}>
      <Animated.View style={[
        styles.dot, 
        { 
          width: dotSize, 
          height: dotSize, 
          borderRadius: dotSize / 2, 
          backgroundColor: getStatusColor(),
          opacity: pulseAnim,
          shadowColor: getStatusColor(),
          shadowOpacity: 0.6,
          shadowRadius: 4,
          shadowOffset: { width: 0, height: 0 }
        }
      ]} />
      <Text style={[styles.text, { fontSize, color: getStatusColor() }]}>
        {getStatusText()}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(18, 18, 26, 0.6)',
    borderWidth: 1,
    borderRadius: borderRadius.full,
  },
  dot: {
    marginRight: 6,
  },
  text: {
    fontFamily: typography.fontFamily,
    fontWeight: typography.weights.semibold,
    letterSpacing: 0.5,
  },
});
