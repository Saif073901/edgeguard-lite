-- database/schema.sql
-- SQLite Schema for EdgeGuard Lite (Offline-First Local Storage)

PRAGMA foreign_keys = ON;

-- Users / Employees table
CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    employee_id TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    department TEXT NOT NULL,
    designation TEXT,
    embedding BLOB NOT NULL,          -- AES-256 encrypted 128-D float array (512 bytes)
    face_images_count INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    updated_at TEXT DEFAULT (datetime('now', 'localtime')),
    synced INTEGER DEFAULT 0,         -- 0 = pending, 1 = synced
    device_id TEXT NOT NULL
);

-- Indexing for fast face lookup or search by employee_id/name
CREATE INDEX IF NOT EXISTS idx_users_employee_id ON users(employee_id);
CREATE INDEX IF NOT EXISTS idx_users_full_name ON users(full_name);
CREATE INDEX IF NOT EXISTS idx_users_synced ON users(synced);

-- Verification Logs
CREATE TABLE IF NOT EXISTS verification_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,                     -- Can be NULL if identity unknown
    employee_id TEXT,                 -- Captured or claimed ID
    match_confidence REAL NOT NULL,    -- Similarity score [0.0 - 1.0]
    liveness_passed INTEGER NOT NULL,  -- 0 = failed, 1 = passed
    spoof_risk TEXT NOT NULL,         -- 'LOW', 'MEDIUM', 'HIGH'
    result TEXT NOT NULL,             -- 'SUCCESS', 'FAILED', 'SPOOF_DETECTED'
    timestamp TEXT DEFAULT (datetime('now', 'localtime')),
    device_id TEXT NOT NULL,
    synced INTEGER DEFAULT 0,         -- 0 = pending, 1 = synced
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON verification_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_logs_result ON verification_logs(result);
CREATE INDEX IF NOT EXISTS idx_logs_synced ON verification_logs(synced);

-- Spoof Attempts Detail Table
CREATE TABLE IF NOT EXISTS spoof_attempts (
    id TEXT PRIMARY KEY,
    attempted_at TEXT DEFAULT (datetime('now', 'localtime')),
    spoof_type TEXT NOT NULL,         -- 'PHOTO_ATTACK', 'VIDEO_REPLAY', 'SCREEN_REPROJECT'
    confidence REAL NOT NULL,         -- Spoof likelihood confidence
    device_id TEXT NOT NULL,
    image_hash TEXT UNIQUE,           -- Unique hash to prevent duplicate logs of same attempt
    synced INTEGER DEFAULT 0          -- 0 = pending, 1 = synced
);

CREATE INDEX IF NOT EXISTS idx_spoof_synced ON spoof_attempts(synced);

-- Synchronization Queue Table
CREATE TABLE IF NOT EXISTS sync_queue (
    id TEXT PRIMARY KEY,
    table_name TEXT NOT NULL,         -- 'users', 'verification_logs', 'spoof_attempts'
    record_id TEXT NOT NULL,          -- Primary key of the target table record
    operation TEXT NOT NULL,           -- 'INSERT', 'UPDATE', 'DELETE'
    payload TEXT,                      -- JSON string representing state changes
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    status TEXT DEFAULT 'PENDING',     -- 'PENDING', 'SYNCING', 'FAILED'
    retry_count INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON sync_queue(status);

-- Device Local Settings and Configurations
CREATE TABLE IF NOT EXISTS device_config (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL,
    updated_at TEXT DEFAULT (datetime('now', 'localtime'))
);

-- Trigger to auto-update users timestamp
CREATE TRIGGER IF NOT EXISTS update_users_timestamp 
AFTER UPDATE ON users
BEGIN
    UPDATE users SET updated_at = datetime('now', 'localtime') WHERE id = NEW.id;
END;
