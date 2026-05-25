// src/database/schema.ts

export const TABLE_USERS = `
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    employee_id TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    department TEXT,
    embedding TEXT NOT NULL, -- AES-256 encrypted 128-D vector represented as JSON string or Hex
    face_images_count INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now')),
    synced INTEGER DEFAULT 0,
    device_id TEXT
  );
`;

export const TABLE_VERIFICATION_LOGS = `
  CREATE TABLE IF NOT EXISTS verification_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    employee_id TEXT,
    match_confidence REAL,
    liveness_passed INTEGER,
    spoof_risk TEXT, -- 'LOW', 'MEDIUM', 'HIGH'
    result TEXT, -- 'SUCCESS', 'FAILED', 'SPOOF_DETECTED'
    timestamp TEXT DEFAULT (datetime('now')),
    device_id TEXT,
    synced INTEGER DEFAULT 0,
    FOREIGN KEY (user_id) REFERENCES users(id)
  );
`;

export const TABLE_SPOOF_ATTEMPTS = `
  CREATE TABLE IF NOT EXISTS spoof_attempts (
    id TEXT PRIMARY KEY,
    attempted_at TEXT DEFAULT (datetime('now')),
    spoof_type TEXT, -- 'PHOTO', 'VIDEO', 'SCREEN', 'UNKNOWN'
    confidence REAL,
    device_id TEXT,
    image_hash TEXT,
    synced INTEGER DEFAULT 0
  );
`;

export const TABLE_SYNC_QUEUE = `
  CREATE TABLE IF NOT EXISTS sync_queue (
    id TEXT PRIMARY KEY,
    table_name TEXT NOT NULL,
    record_id TEXT NOT NULL,
    operation TEXT NOT NULL, -- 'INSERT', 'UPDATE', 'DELETE'
    payload TEXT, -- JSON serialized string
    created_at TEXT DEFAULT (datetime('now')),
    status TEXT DEFAULT 'PENDING', -- 'PENDING', 'SYNCING', 'SYNCED', 'FAILED'
    retry_count INTEGER DEFAULT 0
  );
`;

export const TABLE_DEVICE_CONFIG = `
  CREATE TABLE IF NOT EXISTS device_config (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at TEXT DEFAULT (datetime('now'))
  );
`;

export const CREATE_INDEX_USERS_EMPLOYEE = `
  CREATE INDEX IF NOT EXISTS idx_users_employee_id ON users(employee_id);
`;

export const CREATE_INDEX_LOGS_TIMESTAMP = `
  CREATE INDEX IF NOT EXISTS idx_logs_timestamp ON verification_logs(timestamp);
`;

export const CREATE_INDEX_SYNC_QUEUE_STATUS = `
  CREATE INDEX IF NOT EXISTS idx_sync_queue_status ON sync_queue(status);
`;

export const CREATE_TABLES = [
  TABLE_USERS,
  TABLE_VERIFICATION_LOGS,
  TABLE_SPOOF_ATTEMPTS,
  TABLE_SYNC_QUEUE,
  TABLE_DEVICE_CONFIG,
  CREATE_INDEX_USERS_EMPLOYEE,
  CREATE_INDEX_LOGS_TIMESTAMP,
  CREATE_INDEX_SYNC_QUEUE_STATUS
];
