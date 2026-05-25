// src/types/index.ts

export interface Device {
  id: string;
  device_name: string;
  location: string;
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
  last_ping_at: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  employee_id: string;
  full_name: string;
  department: string;
  designation?: string;
  face_images_count: number;
  device_id?: string;
  created_at: string;
  updated_at: string;
}

export interface VerificationLog {
  id: string;
  user_id: string | null;
  employee_id: string | null;
  match_confidence: number;
  liveness_passed: boolean;
  spoof_risk: 'LOW' | 'MEDIUM' | 'HIGH';
  result: 'SUCCESS' | 'FAILED' | 'SPOOF_DETECTED';
  device_id: string | null;
  timestamp: string;
  user?: User; // Joined user detail
}

export interface SpoofAttempt {
  id: string;
  attempted_at: string;
  spoof_type: 'PHOTO_ATTACK' | 'VIDEO_REPLAY' | 'SCREEN_REPROJECT';
  confidence: number;
  device_id: string | null;
  image_hash: string;
}

export interface DailyAnalytics {
  date: string;
  total_verifications: number;
  successful_verifications: number;
  failed_verifications: number;
  spoof_attempts: number;
  active_devices: number;
  updated_at: string;
}

export interface SystemMetrics {
  totalUsers: number;
  totalDevices: number;
  totalLogs: number;
  totalSpoofs: number;
  successRate: number;
}
