// src/components/ConfidenceMeter.tsx

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import { colors, typography } from '../theme';

interface ConfidenceMeterProps {
  value: number; // 0 to 100
  size?: number;
  strokeWidth?: number;
  label?: string;
}

export const ConfidenceMeter: React.FC<ConfidenceMeterProps> = ({
  value,
  size = 120,
  strokeWidth = 10,
  label = 'Match Confidence'
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = radius * 2 * Math.PI;
  // Calculate stroke offset to draw appropriate length of the arc
  const strokeDashoffset = circumference - (Math.min(100, Math.max(0, value)) / 100) * circumference;

  const getMeterColor = () => {
    if (value >= 75) return colors.success;
    if (value >= 65) return colors.primary;
    return colors.danger;
  };

  return (
    <View style={styles.container}>
      <View style={{ width: size, height: size, justifyContent: 'center', alignItems: 'center' }}>
        <Svg width={size} height={size} style={styles.svg}>
          {/* Background Track Circle */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={colors.surfaceLight}
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Active Progress Arc */}
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={getMeterColor()}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            rotation="-90"
            origin={`${size / 2}, ${size / 2}`}
          />
        </Svg>

        {/* Text inside the circle */}
        <View style={styles.textContainer}>
          <Text style={[styles.percentageText, { color: getMeterColor() }]}>
            {value.toFixed(1)}%
          </Text>
          <Text style={styles.scoreLabel}>SCORE</Text>
        </View>
      </View>

      {label && <Text style={styles.label}>{label}</Text>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    marginVertical: 10,
  },
  svg: {
    position: 'absolute',
  },
  textContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  percentageText: {
    fontSize: typography.sizes.xxl,
    fontFamily: typography.fontFamily,
    fontWeight: typography.weights.bold,
  },
  scoreLabel: {
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
    color: colors.textTertiary,
    fontWeight: typography.weights.bold,
    marginTop: 2,
    letterSpacing: 1,
  },
  label: {
    fontSize: typography.sizes.sm,
    fontFamily: typography.fontFamily,
    color: colors.textSecondary,
    marginTop: 8,
    fontWeight: typography.weights.medium,
  },
});
