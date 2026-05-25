# SQLite Database Architecture

EdgeGuard Lite uses **SQLite** as its primary on-device transaction engine, implementing an offline-first architecture. The device requires no internet access for its core functions: verification, face enrollment, anti-spoofing logic, and log tracking. 

## Schema Tables

1. **`users`**: Contains registered employees, their metadata, and their AES-encrypted 128-dimensional facial embedding vectors.
2. **`verification_logs`**: Logs every verification attempt with the outcome (`SUCCESS`, `FAILED`, `SPOOF_DETECTED`), confidence score, liveness check status, and spoof risk.
3. **`spoof_attempts`**: Holds detailed forensic records of intercepted spoofing attacks.
4. **`sync_queue`**: Serves as a write-ahead log to buffer insert/update transactions that must be propagated to Supabase once an active internet connection is detected.
5. **`device_config`**: Stores local key-value settings like device identifiers, decision thresholds, and operation flags.

## Sync Flow (Offline-First)

1. Write transaction to local tables (e.g. `verification_logs` or `users`).
2. Add a corresponding mutation task to the `sync_queue` table with payload details.
3. The background sync worker (`SyncManager`) polls `sync_queue` periodically when online, processes transactions in chronological order, uploads to Supabase, updates remote databases, and updates local records setting `synced = 1`.
4. Delete successfully synced queue items to prevent memory bloat.

## Quick Start Development Testing

Initialize and seed the local database:

```bash
# From the project root
sqlite3 edgeguard.db < database/schema.sql
sqlite3 edgeguard.db < database/seed_data.sql
```
