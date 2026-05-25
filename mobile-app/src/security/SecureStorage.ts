// src/security/SecureStorage.ts

import * as SecureStore from 'expo-secure-store';
import * as Crypto from 'expo-crypto';
import { Platform } from 'react-native';

const KEY_DEVICE_PIN = 'eg_device_pin_hash';
const KEY_ENCRYPTION_SALT = 'eg_encryption_salt';
const KEY_ENCRYPTION_KEY = 'eg_encryption_key';
const KEY_DEVICE_ID = 'eg_device_id';

const webStore: Record<string, string> = {};

async function setSecureItem(key: string, value: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      localStorage.setItem(key, value);
    } else {
      webStore[key] = value;
    }
  } else {
    await SecureStore.setItemAsync(key, value);
  }
}

async function getSecureItem(key: string): Promise<string | null> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      return localStorage.getItem(key);
    } else {
      return webStore[key] || null;
    }
  } else {
    return await SecureStore.getItemAsync(key);
  }
}

async function deleteSecureItem(key: string): Promise<void> {
  if (Platform.OS === 'web') {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(key);
    } else {
      delete webStore[key];
    }
  } else {
    await SecureStore.deleteItemAsync(key);
  }
}

/**
 * Encapsulates the keychain/hardware secure storage on device (iOS Keychain/Android KeyStore)
 * using expo-secure-store for storage of extremely sensitive cryptographic credentials.
 */

export async function storeDevicePIN(pin: string): Promise<void> {
  const pinHash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    pin
  );
  await setSecureItem(KEY_DEVICE_PIN, pinHash);
  
  // Generate and store encryption salt if not exists
  let salt = await getSecureItem(KEY_ENCRYPTION_SALT);
  if (!salt) {
    salt = generateRandomSalt();
    await setSecureItem(KEY_ENCRYPTION_SALT, salt);
  }
}

export async function verifyPIN(pin: string): Promise<boolean> {
  const storedHash = await getSecureItem(KEY_DEVICE_PIN);
  if (!storedHash) {
    // Default PIN for hackathon demo is 123456
    return pin === '123456';
  }
  
  const inputHash = await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    pin
  );
  return inputHash === storedHash;
}

export async function hasDevicePIN(): Promise<boolean> {
  const storedHash = await getSecureItem(KEY_DEVICE_PIN);
  return !!storedHash;
}

export async function getEncryptionSalt(): Promise<string> {
  let salt = await getSecureItem(KEY_ENCRYPTION_SALT);
  if (!salt) {
    salt = generateRandomSalt();
    await setSecureItem(KEY_ENCRYPTION_SALT, salt);
  }
  return salt;
}

export async function storeEncryptionKey(key: string): Promise<void> {
  await setSecureItem(KEY_ENCRYPTION_KEY, key);
}

export async function getEncryptionKey(): Promise<string | null> {
  return await getSecureItem(KEY_ENCRYPTION_KEY);
}

export async function getDeviceId(): Promise<string> {
  let deviceId = await getSecureItem(KEY_DEVICE_ID);
  if (!deviceId) {
    deviceId = `EG-EDGE-${generateRandomUUID()}`;
    await setSecureItem(KEY_DEVICE_ID, deviceId);
  }
  return deviceId;
}

export async function clearAll(): Promise<void> {
  await deleteSecureItem(KEY_DEVICE_PIN);
  await deleteSecureItem(KEY_ENCRYPTION_SALT);
  await deleteSecureItem(KEY_ENCRYPTION_KEY);
  await deleteSecureItem(KEY_DEVICE_ID);
}

// --- HELPERS ---

function generateRandomSalt(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()';
  let salt = '';
  for (let i = 0; i < 32; i++) {
    salt += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return salt;
}

function generateRandomUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16).toUpperCase();
  });
}
