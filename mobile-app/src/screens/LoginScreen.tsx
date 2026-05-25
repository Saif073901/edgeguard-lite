// src/screens/LoginScreen.tsx

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  TouchableOpacity
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../navigation/types';
import { colors, typography, spacing, borderRadius } from '../theme';
import { StatusBadge } from '../components/StatusBadge';
import { ActionButton } from '../components/ActionButton';
import { checkBiometricAvailability, authenticateWithBiometric, authenticateWithPIN, registerDevice, isDeviceRegistered } from '../security/DeviceAuth';
import { getDeviceId } from '../security/SecureStorage';
import * as Haptics from 'expo-haptics';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const [employeeId, setEmployeeId] = useState('');
  const [pin, setPin] = useState('');
  const [isRegistered, setIsRegistered] = useState(true);
  const [deviceId, setDeviceId] = useState('EG-EDGE-DEV-001');
  const [loading, setLoading] = useState(false);
  const [isBiometricAvailable, setIsBiometricAvailable] = useState(false);
  const [biometricType, setBiometricType] = useState('');

  useEffect(() => {
    async function checkRegistration() {
      const registered = await isDeviceRegistered();
      setIsRegistered(registered);

      const id = await getDeviceId();
      setDeviceId(id);

      const bioStatus = await checkBiometricAvailability();
      setIsBiometricAvailable(bioStatus.available && bioStatus.enrolled);
      setBiometricType(bioStatus.type);
    }
    checkRegistration();
  }, []);

  const handleLogin = async () => {
    if (!employeeId.trim()) {
      Alert.alert('Required', 'Please enter your Employee ID');
      return;
    }
    if (pin.length !== 6) {
      Alert.alert('Required', 'PIN must be exactly 6 digits');
      return;
    }

    setLoading(true);
    await new Promise(resolve => setTimeout(resolve, 800)); // Smooth UX transition

    try {
      if (!isRegistered) {
        // Register device on first login for hackathon simplicity
        await registerDevice(pin);
        setIsRegistered(true);
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        navigation.replace('Dashboard');
      } else {
        const success = await authenticateWithPIN(pin);
        if (success) {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          navigation.replace('Dashboard');
        } else {
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
          Alert.alert('Authentication Failed', 'Invalid security PIN code entered.');
        }
      }
    } catch (err) {
      console.error(err);
      Alert.alert('Error', 'An error occurred during authentication.');
    } finally {
      setLoading(false);
    }
  };

  const handleBiometricAuth = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const success = await authenticateWithBiometric();
    if (success) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      navigation.replace('Dashboard');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        {/* Offline Status Badge */}
        <View style={styles.badgeWrapper}>
          <StatusBadge status="offline" size="sm" />
        </View>

        <View style={styles.content}>
          {/* Header */}
          <View style={styles.header}>
            <Text style={styles.welcomeText}>EDGEGUARD</Text>
            <Text style={styles.subText}>OFFLINE EDGE PLATFORM</Text>
          </View>

          {/* Form */}
          <View style={styles.formContainer}>
            <Text style={styles.formTitle}>
              {isRegistered ? 'Device Verification' : 'Initialize Device PIN'}
            </Text>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>EMPLOYEE ID</Text>
              <TextInput
                style={styles.input}
                placeholder="NHAI-2024-XXXX"
                placeholderTextColor={colors.textTertiary}
                value={employeeId}
                onChangeText={setEmployeeId}
                autoCapitalize="characters"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputContainer}>
              <Text style={styles.label}>
                {isRegistered ? '6-DIGIT DEVICE PIN' : 'CREATE 6-DIGIT PIN'}
              </Text>
              <TextInput
                style={styles.input}
                placeholder="••••••"
                placeholderTextColor={colors.textTertiary}
                value={pin}
                onChangeText={(val) => setPin(val.replace(/[^0-9]/g, '').slice(0, 6))}
                keyboardType="number-pad"
                secureTextEntry
              />
            </View>

            {loading ? (
              <ActivityIndicator size="large" color={colors.primary} style={styles.loader} />
            ) : (
              <ActionButton
                title={isRegistered ? 'AUTHENTICATE' : 'INITIALIZE ENGINE'}
                onPress={handleLogin}
                variant="primary"
                style={styles.submitBtn}
              />
            )}

            {isBiometricAvailable && isRegistered && !loading && (
              <TouchableOpacity
                onPress={handleBiometricAuth}
                style={styles.biometricBtn}
                activeOpacity={0.8}
              >
                <Text style={styles.biometricText}>🔑 Use {biometricType}</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Footer info */}
        <View style={styles.footer}>
          <Text style={styles.footerLabel}>DEVICE ID: {deviceId.substring(0, 16)}...</Text>
          <Text style={styles.footerSubText}>Zero Network Connection Required</Text>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboardView: {
    flex: 1,
    justifyContent: 'space-between',
  },
  badgeWrapper: {
    alignSelf: 'center',
    marginTop: spacing.md,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: spacing.xl,
  },
  header: {
    alignItems: 'center',
    marginBottom: spacing.xl * 1.5,
  },
  welcomeText: {
    fontSize: typography.sizes.xxl + 4,
    fontWeight: typography.weights.bold,
    color: '#FFFFFF',
    fontFamily: typography.fontFamily,
    letterSpacing: 2,
  },
  subText: {
    fontSize: typography.sizes.sm,
    fontWeight: typography.weights.semibold,
    color: colors.primary,
    fontFamily: typography.fontFamily,
    letterSpacing: 1,
    marginTop: 4,
  },
  formContainer: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.lg,
    padding: spacing.lg,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
  formTitle: {
    fontSize: typography.sizes.lg,
    fontWeight: typography.weights.bold,
    color: colors.primary,
    fontFamily: typography.fontFamily,
    marginBottom: spacing.lg,
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  inputContainer: {
    marginBottom: spacing.md,
  },
  label: {
    fontSize: typography.sizes.xs,
    fontWeight: typography.weights.bold,
    color: colors.textSecondary,
    fontFamily: typography.fontFamily,
    marginBottom: 6,
    letterSpacing: 1,
  },
  input: {
    height: 48,
    backgroundColor: colors.surfaceLight,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.md,
    color: '#FFFFFF',
    fontFamily: typography.fontFamily,
    fontSize: typography.sizes.base,
  },
  loader: {
    marginVertical: spacing.md,
  },
  submitBtn: {
    marginTop: spacing.sm,
  },
  biometricBtn: {
    marginTop: spacing.md,
    alignItems: 'center',
    paddingVertical: 8,
  },
  biometricText: {
    color: colors.primary,
    fontWeight: typography.weights.bold,
    fontFamily: typography.fontFamily,
    fontSize: typography.sizes.sm,
  },
  footer: {
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  footerLabel: {
    color: colors.textTertiary,
    fontSize: typography.sizes.xs - 1,
    fontWeight: typography.weights.bold,
    fontFamily: typography.fontFamily,
    letterSpacing: 1,
  },
  footerSubText: {
    color: colors.textSecondary,
    fontSize: typography.sizes.xs,
    fontFamily: typography.fontFamily,
    marginTop: 4,
    letterSpacing: 0.5,
  },
});
