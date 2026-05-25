// src/components/ScanOverlay.tsx

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { colors } from '../theme';

interface ScanOverlayProps {
  isActive?: boolean;
}

const { width, height } = Dimensions.get('window');
const MASK_SIZE = width * 0.7;

export const ScanOverlay: React.FC<ScanOverlayProps> = ({ isActive = true }) => {
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (isActive) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(translateY, {
            toValue: MASK_SIZE - 2,
            duration: 2000,
            useNativeDriver: true,
          }),
          Animated.timing(translateY, {
            toValue: 0,
            duration: 2000,
            useNativeDriver: true,
          }),
        ])
      ).start();
    } else {
      translateY.stopAnimation();
    }
  }, [isActive, translateY]);

  return (
    <View style={StyleSheet.absoluteFillObject} pointerEvents="none">
      {/* Viewfinder Overlay Mask (Translucent Dark borders, hollow center) */}
      <View style={styles.topMask} />
      <View style={styles.middleRow}>
        <View style={styles.sideMask} />
        <View style={styles.cutout}>
          {/* Viewfinder Target Borders */}
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />

          {/* Animated Scan Line */}
          {isActive && (
            <Animated.View style={[
              styles.scanLine,
              { transform: [{ translateY }] }
            ]} />
          )}
        </View>
        <View style={styles.sideMask} />
      </View>
      <View style={styles.bottomMask} />
    </View>
  );
};

const styles = StyleSheet.create({
  topMask: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 15, 0.7)',
  },
  bottomMask: {
    flex: 1.5,
    backgroundColor: 'rgba(10, 10, 15, 0.7)',
  },
  middleRow: {
    height: MASK_SIZE,
    flexDirection: 'row',
  },
  sideMask: {
    flex: 1,
    backgroundColor: 'rgba(10, 10, 15, 0.7)',
  },
  cutout: {
    width: MASK_SIZE,
    height: MASK_SIZE,
    backgroundColor: 'transparent',
    position: 'relative',
    overflow: 'hidden',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: colors.primary,
  },
  topLeft: {
    top: 0,
    left: 0,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderTopLeftRadius: 12,
  },
  topRight: {
    top: 0,
    right: 0,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderTopRightRadius: 12,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderBottomLeftRadius: 12,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderBottomRightRadius: 12,
  },
  scanLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOpacity: 0.8,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 0 },
    elevation: 5,
  },
});
