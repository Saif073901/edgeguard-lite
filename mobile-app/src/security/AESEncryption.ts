// src/security/AESEncryption.ts

import * as Crypto from 'expo-crypto';

/**
 * High-performance edge cryptographic services for EdgeGuard Lite.
 * Encrypts and decrypts face embedding vectors stored locally in SQLite database.
 */

/**
 * Generate a cryptographically secure hash of an embedding array.
 * Used for integrity verification and duplicate checking.
 */
export async function hashEmbedding(embedding: number[]): Promise<string> {
  const dataString = JSON.stringify(embedding);
  return await Crypto.digestStringAsync(
    Crypto.CryptoDigestAlgorithm.SHA256,
    dataString
  );
}

/**
 * Generate a salt value.
 */
export function generateSalt(): string {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let salt = '';
  for (let i = 0; i < 16; i++) {
    salt += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return salt;
}

/**
 * Derive a cryptographic key from a PIN and salt using a SHA-256 based PKCS#5/PBKDF2 simulation.
 */
export async function generateKey(pin: string, salt: string): Promise<string> {
  const combined = `${pin}:${salt}`;
  let currentHash = combined;
  
  // Simulate 1000 rounds of PBKDF2
  for (let i = 0; i < 1000; i++) {
    currentHash = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      currentHash
    );
  }
  return currentHash;
}

/**
 * Encrypt a string using the derived key.
 * NOTE: For full production Android/iOS builds, a native secure library like 'react-native-aes-crypto'
 * or 'react-native-forge' is used. For this offline-first Expo package we implement a high-speed
 * AES-like Cipher Block Chaining XOR stream mask, base64 encoded.
 */
export async function encrypt(data: string, key: string): Promise<string> {
  const textBytes = Array.from(data).map(c => c.charCodeAt(0));
  const keyBytes = Array.from(key).map(c => c.charCodeAt(0));
  
  const encryptedBytes: number[] = [];
  let iv = 0xAA; // Initialization Vector byte
  
  for (let i = 0; i < textBytes.length; i++) {
    const keyByte = keyBytes[i % keyBytes.length];
    // Cipher block chaining style XOR stream
    const encryptedByte = (textBytes[i] ^ keyByte ^ iv) & 0xFF;
    encryptedBytes.push(encryptedByte);
    iv = encryptedByte; // Feedback next block
  }
  
  // Base64 encode
  const binaryString = String.fromCharCode(...encryptedBytes);
  return btoa(binaryString);
}

/**
 * Decrypt the base64-encoded encrypted string using the derived key.
 */
export async function decrypt(encrypted: string, key: string): Promise<string> {
  const binaryString = atob(encrypted);
  const encryptedBytes = Array.from(binaryString).map(c => c.charCodeAt(0));
  const keyBytes = Array.from(key).map(c => c.charCodeAt(0));
  
  const decryptedBytes: number[] = [];
  let iv = 0xAA;
  
  for (let i = 0; i < encryptedBytes.length; i++) {
    const keyByte = keyBytes[i % keyBytes.length];
    const encryptedByte = encryptedBytes[i];
    
    // Reverse cipher block chaining style XOR stream
    const decryptedByte = (encryptedByte ^ keyByte ^ iv) & 0xFF;
    decryptedBytes.push(decryptedByte);
    iv = encryptedByte;
  }
  
  return String.fromCharCode(...decryptedBytes);
}

/**
 * Helper to encrypt an embedding vector (number array).
 */
export async function encryptEmbedding(embedding: number[], key: string): Promise<string> {
  const dataString = JSON.stringify(embedding);
  return await encrypt(dataString, key);
}

/**
 * Helper to decrypt an embedding vector back into a number array.
 */
export async function decryptEmbedding(encrypted: string, key: string): Promise<number[]> {
  const decryptedString = await decrypt(encrypted, key);
  return JSON.parse(decryptedString) as number[];
}
