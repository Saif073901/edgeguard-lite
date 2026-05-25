-- database/seed_data.sql
-- Seed data for testing EdgeGuard Lite SQLite database local operations

-- Set device identification
INSERT OR REPLACE INTO device_config (key, value) VALUES ('device_id', 'NHAI-EDGE-091A');
INSERT OR REPLACE INTO device_config (key, value) VALUES ('model_version', 'MobileFaceNet-V1.0.TFLITE');
INSERT OR REPLACE INTO device_config (key, value) VALUES ('threshold_cosine', '0.65');
INSERT OR REPLACE INTO device_config (key, value) VALUES ('liveness_challenge_active', '1');

-- Mock users (Reference embeddings are 128 float arrays serialized, represented here as encrypted BLOB hex mocks)
-- Embeddings are L2 normalized, encrypted. Here we store mock hex data representing a 512 byte encrypted block.
INSERT OR REPLACE INTO users (id, employee_id, full_name, department, designation, embedding, face_images_count, device_id, synced)
VALUES (
    'usr_89201a0b',
    'NHAI-EMP-501',
    'Rajesh Kumar Singh',
    'Project Implementation Unit (PIU)',
    'Senior Project Director',
    X'a1f9c8d20e2410a8b96c7e3f2d1c0b9a8f7e6d5c4b3a2910fedcba9876543210a1f9c8d20e2410a8b96c7e3f2d1c0b9a8f7e6d5c4b3a2910fedcba9876543210',
    1,
    'NHAI-EDGE-091A',
    1
);

INSERT OR REPLACE INTO users (id, employee_id, full_name, department, designation, embedding, face_images_count, device_id, synced)
VALUES (
    'usr_b82a0d92',
    'NHAI-EMP-782',
    'Priyanka Sharma',
    'Toll Operations Division',
    'Regional Revenue Manager',
    X'9876543210fedcba9876543210fedcba9876543210fedcba9876543210fedcbaa1f9c8d20e2410a8b96c7e3f2d1c0b9a8f7e6d5c4b3a2910fedcba9876543210',
    1,
    'NHAI-EDGE-091A',
    1
);

INSERT OR REPLACE INTO users (id, employee_id, full_name, department, designation, embedding, face_images_count, device_id, synced)
VALUES (
    'usr_d74102ef',
    'NHAI-EMP-304',
    'Amit Chaudhury',
    'Highways Development',
    'Site Engineer',
    X'c0ffee0000000000000000000000000000000000000000000000000000000000f00dbabe00000000000000000000000000000000000000000000000000000000',
    1,
    'NHAI-EDGE-091A',
    0 -- Unsynced local registration
);

-- Seed Verification logs (mix of success, failure, spoof)
INSERT INTO verification_logs (id, user_id, employee_id, match_confidence, liveness_passed, spoof_risk, result, timestamp, device_id, synced)
VALUES (
    'log_001',
    'usr_89201a0b',
    'NHAI-EMP-501',
    0.912,
    1,
    'LOW',
    'SUCCESS',
    datetime('now', '-3 hours'),
    'NHAI-EDGE-091A',
    1
);

INSERT INTO verification_logs (id, user_id, employee_id, match_confidence, liveness_passed, spoof_risk, result, timestamp, device_id, synced)
VALUES (
    'log_002',
    'usr_b82a0d92',
    'NHAI-EMP-782',
    0.884,
    1,
    'LOW',
    'SUCCESS',
    datetime('now', '-2 hours'),
    'NHAI-EDGE-091A',
    1
);

INSERT INTO verification_logs (id, user_id, employee_id, match_confidence, liveness_passed, spoof_risk, result, timestamp, device_id, synced)
VALUES (
    'log_003',
    NULL,
    'NHAI-EMP-999',
    0.342,
    1,
    'LOW',
    'FAILED',
    datetime('now', '-1 hours'),
    'NHAI-EDGE-091A',
    1
);

INSERT INTO verification_logs (id, user_id, employee_id, match_confidence, liveness_passed, spoof_risk, result, timestamp, device_id, synced)
VALUES (
    'log_004',
    NULL,
    'NHAI-EMP-501',
    0.781,
    0,
    'HIGH',
    'SPOOF_DETECTED',
    datetime('now', '-30 minutes'),
    'NHAI-EDGE-091A',
    0 -- Needs syncing
);

-- Seed Spoof attempts
INSERT INTO spoof_attempts (id, attempted_at, spoof_type, confidence, device_id, image_hash, synced)
VALUES (
    'spf_001',
    datetime('now', '-30 minutes'),
    'PHOTO_ATTACK',
    0.94,
    'NHAI-EDGE-091A',
    'hash_bf291a027bc889d',
    0
);

-- Sync Queue entries for unsynced logs and records
INSERT INTO sync_queue (id, table_name, record_id, operation, payload, status)
VALUES (
    'q_001',
    'users',
    'usr_d74102ef',
    'INSERT',
    '{"id":"usr_d74102ef","employee_id":"NHAI-EMP-304","full_name":"Amit Chaudhury","department":"Highways Development","designation":"Site Engineer","face_images_count":1,"device_id":"NHAI-EDGE-091A"}',
    'PENDING'
);

INSERT INTO sync_queue (id, table_name, record_id, operation, payload, status)
VALUES (
    'q_002',
    'verification_logs',
    'log_004',
    'INSERT',
    '{"id":"log_004","user_id":null,"employee_id":"NHAI-EMP-501","match_confidence":0.781,"liveness_passed":0,"spoof_risk":"HIGH","result":"SPOOF_DETECTED","device_id":"NHAI-EDGE-091A"}',
    'PENDING'
);

INSERT INTO sync_queue (id, table_name, record_id, operation, payload, status)
VALUES (
    'q_003',
    'spoof_attempts',
    'spf_001',
    'INSERT',
    '{"id":"spf_001","spoof_type":"PHOTO_ATTACK","confidence":0.94,"device_id":"NHAI-EDGE-091A","image_hash":"hash_bf291a027bc889d"}',
    'PENDING'
);
