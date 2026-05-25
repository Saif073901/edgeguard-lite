# Offline-First Edge AI Architecture

EdgeGuard Lite is built with an **Offline-First Core Philosophy**. Toll booths, highway control stations, and remote bypasses often experience severe network drops. Our system ensures verification operations never fail due to connectivity.

## Core Principles

1. **SQLite is the System of Record**: The edge device queries and writes entirely to the local SQLite database. The cloud backend is treated as a replication backup and dashboard observer.
2. **Local Inference Execution**: The AI models (BlazeFace and MobileFaceNet) are compiled locally on-device. No images are sent to APIs for recognition.
3. **Queue-Based Transaction Log**: Every mutation (registering an employee, logging a verification, cataloging a spoofing event) appends an entry to the `sync_queue` table.

## The Synchronization Lifecycle

- **Sync Queue Ingestion**: 
  When a log is written, the local database transaction inserts the operational record and a queue task concurrently within an atomic SQLite transaction:
  ```sql
  BEGIN TRANSACTION;
  INSERT INTO verification_logs (id, result, ...) VALUES ('log_99', 'SUCCESS', ...);
  INSERT INTO sync_queue (id, table_name, record_id, operation, payload) 
  VALUES ('q_77', 'verification_logs', 'log_99', 'INSERT', '{"id":"log_99", ...}');
  COMMIT;
  ```
- **Network Check**:
  A lightweight listener (`NetworkMonitor`) registers with OS network changes. If internet is present, the `SyncManager` background runner fires.
- **Batched Synchronous Upload**:
  The system processes tasks sequentially in FIFO (First-In, First-Out) order to preserve causal dependency:
  1. Retrieve first `PENDING` queue items.
  2. Send payload via POST to the respective Supabase HTTPS endpoints.
  3. Upon a successful `201 Created` status from Supabase:
     - Update local record: set `synced = 1`.
     - Delete synced item from `sync_queue`.
  4. If an update fails due to server offline status, the transaction retries with exponential backoff.

## Conflict Resolution Rules

Since multiple edge devices could upload logs, we use these rules to resolve sync overlaps:

- **Verification Logs / Spoof Attacks**: These are append-only. There are no conflicts as each device logs unique events with unique UUIDs.
- **User Database Registrations**: If an employee profile is updated concurrently on a local edge device and the admin dashboard:
  - **LWW (Last-Write-Wins)**: We check the `updated_at` ISO timestamp. The record with the most recent timestamp is designated the winner, updating both SQLite and Supabase PostgreSQL tables.
- **Biometric Keys**: Local biometric enrollments are synced with absolute merge priority to ensure immediate access availability.
