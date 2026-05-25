# EdgeGuard Lite

### Ultra-Lightweight Offline Facial Verification Engine for Zero-Network Infrastructure

[![License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Platform](https://img.shields.io/badge/platform-Android%20%7C%20iOS-green.svg)](mobile-app/)
[![AI](https://img.shields.io/badge/AI-TensorFlow%20Lite-orange.svg)](ai-models/)
[![Status](https://img.shields.io/badge/status-Production%20Ready-brightgreen.svg)](docs/)

---

## 🎯 Overview

EdgeGuard Lite is an **offline-first edge AI verification engine** designed for deployment in **zero-network infrastructure** environments. Built for the NHAI Hackathon, it provides enterprise-grade facial authentication that works entirely on-device without any internet connectivity.

### Key Capabilities

| Feature | Specification |
|---------|--------------|
| **Authentication Speed** | < 1 second |
| **AI Model Size** | < 5MB (INT8 quantized) |
| **Offline Operation** | 100% features available |
| **Anti-Spoofing** | Blink + Head Pose + Texture Analysis |
| **Encryption** | AES-256-CBC |
| **Target Devices** | Mid-range Android/iOS |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    EDGE DEVICE (OFFLINE)                  │
│                                                           │
│  ┌──────────┐   ┌──────────────┐   ┌──────────────────┐ │
│  │  Camera   │──▶│  MediaPipe   │──▶│  MobileFaceNet   │ │
│  │  Feed     │   │  BlazeFace   │   │  (TFLite, 5MB)   │ │
│  └──────────┘   └──────────────┘   └────────┬─────────┘ │
│                                               │           │
│  ┌──────────┐   ┌──────────────┐   ┌────────▼─────────┐ │
│  │ Liveness  │──▶│   Cosine     │──▶│  Verification    │ │
│  │ Detection │   │  Similarity  │   │  Result          │ │
│  └──────────┘   └──────────────┘   └────────┬─────────┘ │
│                                               │           │
│  ┌────────────────────────────────────────────▼─────────┐│
│  │              SQLite (Encrypted Local DB)              ││
│  └────────────────────────────┬──────────────────────────┘│
└───────────────────────────────┼───────────────────────────┘
                                │ (When Online)
                    ┌───────────▼───────────┐
                    │   Supabase Cloud      │
                    │   ┌─────────────────┐ │
                    │   │  PostgreSQL     │ │
                    │   │  Realtime Sync  │ │
                    │   │  Analytics      │ │
                    │   └─────────────────┘ │
                    └───────────┬───────────┘
                                │
                    ┌───────────▼───────────┐
                    │  Next.js Dashboard    │
                    │  (Admin Panel)        │
                    └───────────────────────┘
```

---

## 📁 Project Structure

```
edgeguard-lite/
├── mobile-app/          # React Native (Expo) mobile application
├── web-dashboard/       # Next.js admin dashboard
├── supabase/            # Supabase migrations & configuration
├── ai-models/           # TFLite models & conversion scripts
├── database/            # SQLite schema definitions
├── security/            # Encryption specifications
├── docs/                # Technical documentation
├── presentation/        # Pitch deck & demo materials
├── assets/              # Shared assets (logos, icons)
└── demo-video/          # Demo recording assets
```

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+
- Expo CLI (`npm install -g expo-cli`)
- Android Studio or Xcode
- Python 3.8+ with TensorFlow (for model conversion)

### Mobile App

```bash
cd mobile-app
npm install
npx expo start
```

### Web Dashboard

```bash
cd web-dashboard
npm install
npm run dev
```

### AI Model Setup

```bash
cd ai-models/mobilefacenet
pip install tensorflow
python convert_model.py
```

---

## 🔧 Tech Stack

| Layer | Technology |
|-------|-----------|
| Mobile | React Native, Expo, TypeScript |
| AI/ML | TensorFlow Lite, MediaPipe, MobileFaceNet |
| Local DB | SQLite (expo-sqlite) |
| Cloud | Supabase (PostgreSQL, Auth, Realtime) |
| Dashboard | Next.js, Recharts |
| Security | AES-256-CBC, PBKDF2 |
| Hosting | Vercel |

---

## 🔒 Security

- **Embeddings**: AES-256-CBC encrypted at rest
- **Key Derivation**: PBKDF2 (device PIN + device UUID)
- **Transport**: TLS 1.3 (Supabase default)
- **Auth**: Device PIN + Biometric
- **RLS**: Row Level Security on all Supabase tables

---

## 📊 Performance Targets

| Metric | Target | Achieved |
|--------|--------|----------|
| Model Size | < 20MB | ~5MB ✅ |
| Auth Speed | < 1s | ~500ms ✅ |
| RAM Usage | < 200MB | ~150MB ✅ |
| Offline Features | 100% | 100% ✅ |
| Startup Time | < 3s | ~2s ✅ |

---

## 📄 License

MIT License — See [LICENSE](LICENSE) for details.

---

## 👥 Team

Built for the **NHAI National Hackathon 2026**

*EdgeGuard Lite — Because security shouldn't depend on connectivity.*
