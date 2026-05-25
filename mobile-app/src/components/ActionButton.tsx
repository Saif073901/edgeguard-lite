// src/components/ActionButton.tsx

import React, { useRef } from 'react';
import { Text, StyleSheet, Pressable, Animated, ViewStyle, TextStyle } from 'react-native';
import { colors, typography, spacing, borderRadius } from '../theme';

interface ActionButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'outlined' | 'danger';
  icon?: string;
  disabled?: boolean;
  style?: ViewStyle;
}

export const ActionButton: React.FC<ActionButtonProps> = ({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled = false,
  style
}) => {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  const getButtonStyles = (): ViewStyle => {
    const base: ViewStyle = {
      opacity: disabled ? 0.5 : 1,
    };

    if (variant === 'primary') {
      return {
        ...base,
        backgroundColor: colors.primary,
        borderColor: colors.primary,
        borderWidth: 1,
      };
    } else if (variant === 'danger') {
      return {
        ...base,
        backgroundColor: colors.danger,
        borderColor: colors.danger,
        borderWidth: 1,
      };
    } else {
      return {
        ...base,
        backgroundColor: 'transparent',
        borderColor: colors.primary,
        borderWidth: 1.5,
      };
    }
  };

  const getTextStyles = (): TextStyle => {
    if (variant === 'primary') {
      return {
        color: '#0A0A0F', // Dark text on gold
      };
    } else if (variant === 'danger') {
      return {
        color: '#FFFFFF',
      };
    } else {
      return {
        color: colors.primary,
      };
    }
  };

  return (
    <Pressable
      onPress={disabled ? undefined : onPress}
      onPressIn={disabled ? undefined : handlePressIn}
      onPressOut={disabled ? undefined : handlePressOut}
      style={({ pressed }) => [style]}
    >
      <Animated.View style={[
        styles.button, 
        getButtonStyles(),
        { transform: [{ scale: scaleAnim }] }
      ]}>
        {icon && <Text style={[styles.icon, getTextStyles()]}>{icon}</Text>}
        <Text style={[styles.text, getTextStyles()]}>{title}</Text>
      </Animated.View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  button: {
    height: 52,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: borderRadius.md,
    paddingHorizontal: spacing.md,
  },
  icon: {
    marginRight: spacing.sm,
    fontSize: 18,
    fontWeight: typography.weights.bold,
  },
  text: {
    fontFamily: typography.fontFamily,
    fontSize: typography.sizes.base,
    fontWeight: typography.weights.bold,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
});
