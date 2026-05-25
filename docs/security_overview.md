# Security & Compliance Overview

EdgeGuard Lite is designed with strict enterprise cybersecurity protocols, making it ready for high-security government and infrastructure applications (like NHAI toll booths).

## 1. Threat Mitigation Matrix

| Threat Category | Potential Attack Vector | EdgeGuard Lite Mitigation |
|-----------------|-------------------------|---------------------------|
| **Biometric Spoofing** | Static printed photo or screen video playback | **Active Liveness Challenge**: Blink patterns via EAR, and multi-axis head rotations (yaw/pitch). Blur/flatness texture checking via Laplacian Variance. |
| **Physical Theft** | Extraction of device storage or SQLite databases | **Biometric Key Derivation**: Reference face embeddings are encrypted in SQLite using AES-256-CBC. Keys are generated via PBKDF2 from a 6-digit PIN and hardware UUID, secured in OS TEE hardware sandboxes. |
| **Man-in-the-Middle** | Intercepting data sync payloads over network | **Cryptographic Transport**: Strict HTTPS sessions over TLS 1.3. No sensitive biometric data (raw images) is ever transmitted over the network. |
| **Privilege Escalation** | Unauthorized device configuration edits | **Device Biometric Authorization**: Admin configurations require local biometric/PIN confirmation before changes are unlocked. |

## 2. Privacy Compliance (By Design)

We follow strict privacy principles:

- **Zero Raw Image Storage**: The system extracts the 128-D facial vector in volatile RAM, encrypts it, and writes it to SQLite. **Raw facial pictures are never saved to disk or uploaded to the cloud.** This eliminates identity theft liability.
- **Biometric Minimization**: The 128-D embedding vector is a mathematical projection. It is a **one-way hash**; it is mathematically impossible to reconstruct the human face from the 128 float values.
- **Local Access Control**: Local operators see only filtered operational status dashboards. Forensic logs and user records require administrator authentication.
