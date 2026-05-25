# Cryptographic Key Lifecycle and Management Protocol

Secure biometric operations depend on robust key isolation. In EdgeGuard Lite, keys are never hardcoded or stored in cleartext.

## 1. Key Derivation on Setup

Upon device initialization, the local highway administrator enters a secure **6-digit Device PIN**. The application pulls the device's hardware-bound **Secure UUID** from the OS.

The encryption key is generated on the fly using PBKDF2:

```typescript
const key = PBKDF2(
  Device_PIN, 
  Device_UUID, // Used as salt
  {
    iterations: 10000,
    keySize: 256 / 32,
    hasher: SHA256
  }
);
```

## 2. Secure Hardware Storage

Sensitive outputs (keys, PIN hashes, tokens) are saved into the mobile operating system's secure hardware sandbox:

- **iOS**: Secure Keychain Services.
- **Android**: Android Keystore Provider (utilizing hardware-backed TEE / StrongBox if available).

We interface with these hardware containers via **Expo SecureStore**.

## 3. Key Rotation Policy

To satisfy enterprise compliance, the system supports secure **in-place key rotation**:

1. Administrator triggers Key Rotation from the Settings dashboard.
2. Administrator enters current PIN and specifies a new secure PIN.
3. System derives the **New Key** via PBKDF2.
4. System queries all local user profiles from SQLite.
5. In memory, each user's face embedding is decrypted using the **Old Key**, re-encrypted using the **New Key**, and written back to SQLite.
6. The Secure Key store is updated with the new derived key hashes.
7. System triggers an instant diagnostics self-test to verify embedding matching operates correctly.
