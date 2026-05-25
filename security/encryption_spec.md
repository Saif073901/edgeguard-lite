# Cryptographic Encryption Specification for Biometric Embeddings

To ensure biometric privacy and comply with national security standards, EdgeGuard Lite encrypts all 128-dimensional facial embedding vectors at rest on the edge device before writing them to the SQLite database.

## Cryptographic Standards

| Component | Standard |
|-----------|----------|
| **Encryption Algorithm** | AES-256 (Advanced Encryption Standard) |
| **Cipher Block Mode** | CBC (Cipher Block Chaining) |
| **Key Derivation** | PBKDF2 (Password-Based Key Derivation Function 2) |
| **Key Size** | 256 bits (32 bytes) |
| **Hashing Algorithm** | SHA-256 |
| **Salt Size** | 128 bits (16 bytes) |
| **PBKDF2 Iterations** | 10,000 |

## Data Flow (Encryption)

```
[ 128-D Float Array ] (512 Bytes)
       │
       ▼
[ Raw Byte Buffer ]
       │
       ▼
[ AES-256-CBC Encryptor ] ◀─── [ 256-bit Key derived from PBKDF2(Device_PIN, Device_UUID) ]
  (16-byte random IV)
       │
       ▼
[ Encrypted Ciphertext + 16-byte IV ]
       │
       ▼
[ Encoded BLOB ] ──▶ Stored in SQLite (users.embedding)
```

## Binary Representation

The stored BLOB contains the **Initialization Vector (IV)** and the **Ciphertext**:

```
┌───────────────────────────┬──────────────────────────────────────┐
│  Initialization Vector   │             Ciphertext               │
│        (16 Bytes)         │             (528 Bytes)              │
└───────────────────────────┴──────────────────────────────────────┘
```

Total BLOB size: **544 Bytes**.

## Embedding Matching Protocol
1. Query user record from SQLite, obtaining the encrypted BLOB.
2. Separate the first 16 bytes (IV) from the remaining 528 bytes (Ciphertext).
3. Decrypt the Ciphertext using the derived AES-256-CBC key and IV, producing the raw float array.
4. Compare the decrypted embedding vector with the live camera-captured embedding using the Cosine Similarity Engine.
5. Wipe decrypted arrays from RAM immediately after similarity matching to prevent memory extraction.
