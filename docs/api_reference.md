# Sync API Integration and Data Formats

EdgeGuard Lite communicates with Supabase via RESTful HTTPS APIs backed by Row Level Security (RLS). Below are the target table sync endpoints and payload specifications.

## 1. Sync User Enrollment (`/rest/v1/users`)

- **Method**: `POST`
- **Headers**:
  - `apikey`: `SUPABASE_ANON_KEY`
  - `Content-Type`: `application/json`
  - `Prefer`: `resolution=merge-duplicates`
- **Request Payload**:
```json
{
  "id": "usr_89201a0b",
  "employee_id": "NHAI-EMP-501",
  "full_name": "Rajesh Kumar Singh",
  "department": "Project Implementation Unit (PIU)",
  "designation": "Senior Project Director",
  "face_images_count": 1,
  "device_id": "NHAI-EDGE-091A",
  "created_at": "2026-05-25T12:00:00Z",
  "updated_at": "2026-05-25T12:00:00Z"
}
```

## 2. Sync Verification Attempt (`/rest/v1/verification_logs`)

- **Method**: `POST`
- **Request Payload**:
```json
{
  "id": "log_004",
  "user_id": null,
  "employee_id": "NHAI-EMP-501",
  "match_confidence": 0.781,
  "liveness_passed": false,
  "spoof_risk": "HIGH",
  "result": "SPOOF_DETECTED",
  "device_id": "NHAI-EDGE-091A",
  "timestamp": "2026-05-25T12:05:00Z"
}
```

## 3. Upload Spoof Forensics (`/rest/v1/spoof_attempts`)

- **Method**: `POST`
- **Request Payload**:
```json
{
  "id": "spf_001",
  "attempted_at": "2026-05-25T12:05:00Z",
  "spoof_type": "PHOTO_ATTACK",
  "confidence": 0.94,
  "device_id": "NHAI-EDGE-091A",
  "image_hash": "hash_bf291a027bc889d"
}
```

## 4. Heartbeat Device Ping (`/rest/v1/devices`)

- **Method**: `POST`
- **Prefer**: `resolution=merge-duplicates`
- **Request Payload**:
```json
{
  "id": "NHAI-EDGE-091A",
  "device_name": "Toll Station Node 4",
  "location": "Delhi-Gurugram Expressway (KM 24)",
  "status": "ACTIVE",
  "last_ping_at": "2026-05-25T12:09:00Z"
}
```

## Error Resolution Reference

| Error Code | Cause | Mitigation Strategy |
|------------|-------|---------------------|
| **401 Unauthorized** | Missing or expired anon token | Device refresh token using Supabase Auth Session |
| **409 Conflict** | Primary key constraint failure | Apply `Prefer: resolution=merge-duplicates` |
| **429 Rate Limit** | Too many operations syncing at once | Backoff sync execution using exponential jitter |
| **503 Unavailable** | Supabase database or net down | Keep task in local SQLite sync queue, try again |
