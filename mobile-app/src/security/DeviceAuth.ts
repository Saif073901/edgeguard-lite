// src/security/DeviceAuth.ts

import * as LocalAuthentication from 'expo-local-authentication';
import { verifyPIN, hasDevicePIN, getDeviceId, storeDevicePIN } from './SecureStorage';

export interface BiometricStatus {
  available: boolean;
  enrolled: boolean;
  type: string;
}

/**
 * Handles device authentication including PIN input and hardware biometrics (Face ID/Fingerprint).
 */

export async function checkBiometricAvailability(): Promise<BiometricStatus> {
  try {
    const hasHardware = await LocalAuthentication.hasHardwareAsync();
    const isEnrolled = await LocalAuthentication.isEnrolledAsync();
    const supportedTypes = await LocalAuthentication.supportedAuthenticationTypesAsync();
    
    let type = 'None';
    if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FACIAL_RECOGNITION)) {
      type = 'Face ID / Facial recognition';
    } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.FINGERPRINT)) {
      type = 'Touch ID / Fingerprint';
    } else if (supportedTypes.includes(LocalAuthentication.AuthenticationType.IRIS)) {
      type = 'Iris recognition';
    } else if (supportedTypes.length > 0) {
      type = 'Biometrics';
    }

    return {
      available: hasHardware,
      enrolled: isEnrolled,
      type
    };
  } catch (error) {
    console.error('Error checking biometric availability:', error);
    return { available: false, enrolled: false, type: 'Error' };
  }
}

export async function authenticateWithBiometric(): Promise<boolean> {
  try {
    const availability = await checkBiometricAvailability();
    if (!availability.available || !availability.enrolled) {
      console.warn('Biometric authentication is not available or not enrolled.');
      return false;
    }

    const result = await LocalAuthentication.authenticateAsync({
      promptMessage: 'Authenticate to access EdgeGuard Lite',
      fallbackLabel: 'Use Device PIN',
      cancelLabel: 'Cancel',
      disableDeviceFallback: false,
    });

    return result.success;
  } catch (error) {
    console.error('Biometric authentication error:', error);
    return false;
  }
}

export async function authenticateWithPIN(pin: string): Promise<boolean> {
  return await verifyPIN(pin);
}

export async function isDeviceRegistered(): Promise<boolean> {
  return await hasDevicePIN();
}

/**
 * Register device for first time setup
 */
export async function registerDevice(pin: string): Promise<string> {
  await storeDevicePIN(pin);
  return await getDeviceId();
}
