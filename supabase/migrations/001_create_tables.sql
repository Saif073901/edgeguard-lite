-- supabase/migrations/001_create_tables.sql
-- Core schemas for Supabase PostgreSQL Centralized Edge Sync DB

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table for edge devices
CREATE TABLE IF NOT EXISTS public.devices (
    id TEXT PRIMARY KEY,               -- e.g., 'NHAI-EDGE-091A'
    device_name TEXT NOT NULL,
    location TEXT NOT NULL,
    status TEXT DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE', 'INACTIVE', 'MAINTENANCE')),
    last_ping_at TIMESTAMPTZ DEFAULT now(),
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Table for synced users
CREATE TABLE IF NOT EXISTS public.users (
    id TEXT PRIMARY KEY,               -- UUID format from mobile app
    employee_id TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    department TEXT NOT NULL,
    designation TEXT,
    face_images_count INTEGER DEFAULT 1,
    device_id TEXT REFERENCES public.devices(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Table for verification logs
CREATE TABLE IF NOT EXISTS public.verification_logs (
    id TEXT PRIMARY KEY,
    user_id TEXT REFERENCES public.users(id) ON DELETE SET NULL,
    employee_id TEXT,
    match_confidence REAL NOT NULL,
    liveness_passed BOOLEAN NOT NULL,
    spoof_risk TEXT CHECK (spoof_risk IN ('LOW', 'MEDIUM', 'HIGH')),
    result TEXT CHECK (result IN ('SUCCESS', 'FAILED', 'SPOOF_DETECTED')),
    device_id TEXT REFERENCES public.devices(id) ON DELETE SET NULL,
    timestamp TIMESTAMPTZ DEFAULT now()
);

-- Table for detailed forensic spoof records
CREATE TABLE IF NOT EXISTS public.spoof_attempts (
    id TEXT PRIMARY KEY,
    attempted_at TIMESTAMPTZ DEFAULT now(),
    spoof_type TEXT CHECK (spoof_type IN ('PHOTO_ATTACK', 'VIDEO_REPLAY', 'SCREEN_REPROJECT')),
    confidence REAL NOT NULL,
    device_id TEXT REFERENCES public.devices(id) ON DELETE SET NULL,
    image_hash TEXT UNIQUE
);

-- Table for Daily Pre-Aggregated Analytics for dashboard performance
CREATE TABLE IF NOT EXISTS public.analytics_daily (
    date DATE PRIMARY KEY,
    total_verifications INTEGER DEFAULT 0,
    successful_verifications INTEGER DEFAULT 0,
    failed_verifications INTEGER DEFAULT 0,
    spoof_attempts INTEGER DEFAULT 0,
    active_devices INTEGER DEFAULT 0,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Indexing for dashboard performance
CREATE INDEX IF NOT EXISTS idx_users_emp_id ON public.users(employee_id);
CREATE INDEX IF NOT EXISTS idx_logs_timestamp_pg ON public.verification_logs(timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_logs_result_pg ON public.verification_logs(result);
CREATE INDEX IF NOT EXISTS idx_spoof_time_pg ON public.spoof_attempts(attempted_at DESC);
