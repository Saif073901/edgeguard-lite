# System Architecture Specification

EdgeGuard Lite is designed with an **Offline-First Edge AI** architecture. Local devices execute real-time model inference, liveness verification, and SQLite reads/writes without any internet. Supabase is used purely as a synchronization, central management, and analytics dashboard reporting layer.

## 1. Physical Architecture

```mermaid
graph TD
    subgraph MobileDevice ["Edge Device (Offline Sandbox)"]
        Camera[Viewfinder Camera] ──▶ FrameProcessor[Vision Frame Processor]
        FrameProcessor ──▶ BlazeFace[BlazeFace Detector]
        BlazeFace ──▶ FaceCrop[Aligned Face Crop]
        FaceCrop ──▶ MobileFaceNet[MobileFaceNet TFLite]
        MobileFaceNet ──▶ Vector[128-D Embedding]
        
        EAR[Eyelid Landmark EAR] ──▶ Liveness[Liveness Challenge Engine]
        Pose[Head Orientation Pitch/Yaw] ──▶ Liveness
        
        Vector ──▶ Matcher[Cosine Similarity Matcher]
        Liveness ──▶ Matcher
        
        Matcher ──▶ SQLite[(Encrypted SQLite)]
        SQLite ──▶ SyncQueue[Sync Transaction Queue]
    end
    
    subgraph CloudCloud ["Supabase Backend Network (Online)"]
        SyncQueue ──▶|Sync Protocol over HTTPS| Postgres[(Supabase PostgreSQL)]
        Postgres ──▶ Realtime[Realtime PubSub engine]
    end

    subgraph AdminDashboard ["Vercel Monitoring Dashboard"]
        Realtime ──▶|Live Stream| NextJS[Next.js 15 Web Console]
        Postgres ──▶|Analytical Queries| NextJS
    end
```

## 2. Sync State Transition

```mermaid
stateDiagram-v2
    [*] --> DeviceOffline: Device Disconnected
    DeviceOffline --> LocalTransaction: Execute Verification/Enrollment
    LocalTransaction --> SQLiteWrite: Write Encrypted Payload to DB
    SQLiteWrite --> SyncQueueWrite: Push INSERT Task to Sync Queue
    SyncQueueWrite --> NetworkPolling: NetworkMonitor Checks Link Status
    NetworkPolling --> DeviceOffline: Link Down (Keep Retrying)
    NetworkPolling --> DeviceOnline: Link Up (Internet Detected)
    DeviceOnline --> ProcessSyncItem: Read Sync Queue (FIFO Order)
    ProcessSyncItem --> PostToSupabase: Upload Payload to Postgres API
    PostToSupabase --> MarkLocalSynced: Update Local Synced Column = 1
    MarkLocalSynced --> DeleteQueueItem: Remove task from queue
    DeleteQueueItem --> ProcessSyncItem: Next Item in Queue?
    ProcessSyncItem --> DeviceOnline: Queue Empty
```

## 3. Component Details

- **Vision Frame Processor**: Built on React Native JSI thread, enabling raw camera frames analysis at 30 FPS.
- **SQLite Engine**: Handled via `expo-sqlite` (or native wrapper), storing users, verification logs, and spoof attempts.
- **Sync Manager**: Network detection subsystem utilizing polling or platform networking APIs to trigger background sync batches in sequence.
- **Supabase Cloud Interface**: Ingests verification transactions, stores centralized registry of employees, and triggers real-time updates for dashboard charts.
