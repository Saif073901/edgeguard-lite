# Pitch Judge Q&A Guide

Prepare these concise, engineering-focused answers to common questions judges ask.

## 1. "How do you achieve offline verification under 1 second?"
* **Response**: *"We move the entire pipeline to the edge. Instead of sending frames to a cloud REST endpoint, we compile a quantized MobileFaceNet model into a 5MB TFLite runtime on-device. Combined with a local JSI frame processor, face localization takes <2ms, alignment <1ms, embedding extraction ~12ms, and SQLite cosine matching <1ms. This yields a sub-500ms total authentication time."*

## 2. "Printed photos have high quality. How does your liveness engine reject high-res printed attacks?"
* **Response**: *"We implement three layers of defense. First, we use Google ML Kit's landmark structures to track eye closures, checking for physical blinks. Second, we randomize dynamic challenges (e.g. turning the head left/right). A printed photo cannot tilt on a vertical axis. Third, we use Laplacian Variance Analysis on the face crop segment. Flat papers lack 3D depth and display texture blurs, which yields a focus score below our 80.0 threshold, triggering immediate rejection."*

## 3. "What happens if two operators update the same employee profile concurrently? How do you handle sync conflicts?"
* **Response**: *"We use a write-ahead sync queue in SQLite. Transactions are uploaded in FIFO order. For transactional events like verifications and spoof attempts, they are append-only, so there are no conflicts. For employee profile updates, we enforce a Last-Write-Wins (LWW) resolution rule by evaluating ISO timestamps to merge conflicts."*

## 4. "If the device is stolen, can't someone dump the SQLite database and extract the face embeddings?"
* **Response**: *"No. Every facial template is encrypted at rest using AES-256-CBC before writing to SQLite. The encryption keys are derived on-the-fly using PBKDF2 with 10,000 iterations, combining the administrator's PIN with the device's hardware UUID. The derived key is protected in iOS Keychain or Android Keystore sandboxes. If a device is physically compromised, the database yields only encrypted ciphertext."*

## 5. "Why use MobileFaceNet instead of standard FaceNet?"
* **Response**: *"Standard FaceNet has over 140 million parameters, resulting in a model size exceeding 100MB, which causes massive battery drain and high latency on edge hardware. MobileFaceNet is specifically engineered for edge environments, using depthwise separable convolutions with only ~0.99M parameters. This reduces model size to 5MB, making it extremely lightweight and lightning-fast without sacrificing matching accuracy."*
