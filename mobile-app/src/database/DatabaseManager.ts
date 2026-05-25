// src/database/DatabaseManager.ts

import * as SQLite from 'expo-sqlite';
import { Platform } from 'react-native';
import * as WebSQLite from './WebSQLite';
import { runMigrations } from './migrations';

export interface User {
  id: string;
  employee_id: string;
  full_name: string;
  department: string;
  embedding: string; // Hex or base64 AES encrypted vector representation
  face_images_count: number;
  created_at?: string;
  updated_at?: string;
  synced: number;
  device_id: string;
}

export interface VerificationLog {
  id: string;
  user_id: string | null;
  employee_id: string;
  match_confidence: number;
  liveness_passed: number;
  spoof_risk: 'LOW' | 'MEDIUM' | 'HIGH';
  result: 'SUCCESS' | 'FAILED' | 'SPOOF_DETECTED';
  timestamp?: string;
  device_id: string;
  synced: number;
}

export interface SpoofAttempt {
  id: string;
  attempted_at?: string;
  spoof_type: string;
  confidence: number;
  device_id: string;
  image_hash: string;
  synced: number;
}

export interface SyncQueueItem {
  id: string;
  table_name: string;
  record_id: string;
  operation: 'INSERT' | 'UPDATE' | 'DELETE';
  payload: string;
  created_at?: string;
  status: 'PENDING' | 'SYNCING' | 'SYNCED' | 'FAILED';
  retry_count: number;
}

export interface DashboardStats {
  totalVerifications: number;
  successRate: number;
  spoofBlocked: number;
  pendingSync: number;
}

export class DatabaseManager {
  private static instance: DatabaseManager | null = null;
  private db: any = null; // Use any to support both SQLiteDatabase and WebSQLiteDatabase
  private isInitialized = false;

  private constructor() {}

  public static getInstance(): DatabaseManager {
    if (!DatabaseManager.instance) {
      DatabaseManager.instance = new DatabaseManager();
    }
    return DatabaseManager.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      if (Platform.OS === 'web') {
        console.log('DatabaseManager: Initializing Web SQLite database mock (localStorage)...');
        this.db = await WebSQLite.openDatabaseAsync('edgeguard_lite.db');
      } else {
        console.log('DatabaseManager: Initializing Native SQLite database...');
        this.db = await SQLite.openDatabaseAsync('edgeguard_lite.db');
      }
      
      await runMigrations(this.db);
      
      // Ensure default user is seeded for existing installations
      const defaultUser = {
        id: 'USR-2024-001',
        employee_id: 'NHAI-2024-0847',
        full_name: 'Rajesh Kumar',
        department: 'Highway Operations',
        embedding: JSON.stringify(Array.from({ length: 128 }, () => 0)),
        face_images_count: 3,
        synced: 0,
        device_id: 'EG-EDGE-DEV-001'
      };
      
      const checkUser = await this.db.getFirstAsync<{ id: string }>('SELECT id FROM users WHERE id = ?', [defaultUser.id]);
      if (!checkUser) {
        console.log('DatabaseManager: Seeding default user Rajesh Kumar...');
        await this.db.runAsync(
          `INSERT OR IGNORE INTO users 
          (id, employee_id, full_name, department, embedding, face_images_count, created_at, updated_at, synced, device_id)
          VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'), ?, ?)`,
          [
            defaultUser.id,
            defaultUser.employee_id,
            defaultUser.full_name,
            defaultUser.department,
            defaultUser.embedding,
            defaultUser.face_images_count,
            defaultUser.synced,
            defaultUser.device_id
          ]
        );

        // Enqueue Rajesh Kumar to sync queue
        const payload = JSON.stringify(defaultUser);
        const queueId = `users_${defaultUser.id}_${Date.now()}`;
        await this.db.runAsync(
          `INSERT OR IGNORE INTO sync_queue (id, table_name, record_id, operation, payload, created_at, status, retry_count)
          VALUES (?, 'users', ?, 'INSERT', ?, datetime('now'), 'PENDING', 0)`,
          [queueId, defaultUser.id, payload]
        );
      }

      // Clear any legacy/corrupted sync queue items from previous debug versions to prevent persistent error loops
      console.log('DatabaseManager: Clearing corrupted legacy sync queue...');
      await this.db.runAsync('DELETE FROM sync_queue WHERE status = "FAILED" OR status = "PENDING"');
      // Reset synced=0 for Rajesh so he is fresh in queue
      if (!checkUser) {
        // Enqueue Rajesh again cleanly since we cleared the queue above
        const payload = JSON.stringify(defaultUser);
        const queueId = `users_${defaultUser.id}_${Date.now()}`;
        await this.db.runAsync(
          `INSERT OR IGNORE INTO sync_queue (id, table_name, record_id, operation, payload, created_at, status, retry_count)
          VALUES (?, 'users', ?, 'INSERT', ?, datetime('now'), 'PENDING', 0)`,
          [queueId, defaultUser.id, payload]
        );
      }

      this.isInitialized = true;
      console.log('Database successfully initialized and seeded.');
    } catch (error) {
      console.error('Failed to initialize local SQLite database:', error);
      throw error;
    }
  }

  private getDB(): any {
    if (!this.db) {
      throw new Error('Database not initialized. Call initialize() first.');
    }
    return this.db;
  }

  // --- USER OPERATIONS ---

  public async insertUser(user: User): Promise<void> {
    const db = this.getDB();
    await db.runAsync(
      `INSERT OR REPLACE INTO users 
      (id, employee_id, full_name, department, embedding, face_images_count, created_at, updated_at, synced, device_id)
      VALUES (?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'), ?, ?)`,
      [
        user.id,
        user.employee_id,
        user.full_name,
        user.department,
        user.embedding,
        user.face_images_count,
        user.synced,
        user.device_id
      ]
    );

    // Enqueue for cloud sync
    await this.addToSyncQueue(
      'users',
      user.id,
      'INSERT',
      JSON.stringify(user)
    );
  }

  public async getUserByEmployeeId(employeeId: string): Promise<User | null> {
    const db = this.getDB();
    const result = await db.getFirstAsync<User>(
      'SELECT * FROM users WHERE employee_id = ?',
      [employeeId]
    );
    return result || null;
  }

  public async getAllUsers(): Promise<User[]> {
    const db = this.getDB();
    return await db.getAllAsync<User>('SELECT * FROM users ORDER BY full_name ASC');
  }

  // --- VERIFICATION LOG OPERATIONS ---

  public async insertVerificationLog(log: VerificationLog): Promise<void> {
    const db = this.getDB();
    await db.runAsync(
      `INSERT INTO verification_logs 
      (id, user_id, employee_id, match_confidence, liveness_passed, spoof_risk, result, timestamp, device_id, synced)
      VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'), ?, ?)`,
      [
        log.id,
        log.user_id,
        log.employee_id,
        log.match_confidence,
        log.liveness_passed,
        log.spoof_risk,
        log.result,
        log.device_id,
        log.synced
      ]
    );

    // Enqueue for cloud sync
    await this.addToSyncQueue(
      'verification_logs',
      log.id,
      'INSERT',
      JSON.stringify(log)
    );
  }

  public async getVerificationLogs(limit = 50, offset = 0): Promise<VerificationLog[]> {
    const db = this.getDB();
    return await db.getAllAsync<VerificationLog>(
      'SELECT * FROM verification_logs ORDER BY timestamp DESC LIMIT ? OFFSET ?',
      [limit, offset]
    );
  }

  // --- SPOOF ATTEMPT OPERATIONS ---

  public async insertSpoofAttempt(attempt: SpoofAttempt): Promise<void> {
    const db = this.getDB();
    await db.runAsync(
      `INSERT INTO spoof_attempts 
      (id, attempted_at, spoof_type, confidence, device_id, image_hash, synced)
      VALUES (?, datetime('now'), ?, ?, ?, ?, ?)`,
      [
        attempt.id,
        attempt.spoof_type,
        attempt.confidence,
        attempt.device_id,
        attempt.image_hash,
        attempt.synced
      ]
    );

    // Enqueue for cloud sync
    await this.addToSyncQueue(
      'spoof_attempts',
      attempt.id,
      'INSERT',
      JSON.stringify(attempt)
    );
  }

  // --- SYNC QUEUE OPERATIONS ---

  public async addToSyncQueue(
    tableName: string,
    recordId: string,
    operation: 'INSERT' | 'UPDATE' | 'DELETE',
    payload: string
  ): Promise<void> {
    const db = this.getDB();
    const id = `${tableName}_${recordId}_${Date.now()}`;
    await db.runAsync(
      `INSERT INTO sync_queue (id, table_name, record_id, operation, payload, created_at, status, retry_count)
      VALUES (?, ?, ?, ?, ?, datetime('now'), 'PENDING', 0)`,
      [id, tableName, recordId, operation, payload]
    );
  }

  public async getUnsyncedRecords(tableName: string): Promise<any[]> {
    const db = this.getDB();
    return await db.getAllAsync<any>(
      `SELECT * FROM ${tableName} WHERE synced = 0`
    );
  }

  public async getPendingSyncItems(): Promise<SyncQueueItem[]> {
    const db = this.getDB();
    return await db.getAllAsync<SyncQueueItem>(
      'SELECT * FROM sync_queue WHERE status = "PENDING" OR status = "FAILED" ORDER BY created_at ASC'
    );
  }

  public async updateSyncQueueStatus(
    id: string,
    status: 'PENDING' | 'SYNCING' | 'SYNCED' | 'FAILED',
    retryIncrement = 0
  ): Promise<void> {
    const db = this.getDB();
    await db.runAsync(
      'UPDATE sync_queue SET status = ?, retry_count = retry_count + ? WHERE id = ?',
      [status, retryIncrement, id]
    );
  }

  public async markRecordAsSynced(tableName: string, recordId: string): Promise<void> {
    const db = this.getDB();
    // Use dynamic table name in safe parameterized queries (not user inputted)
    const allowedTables = ['users', 'verification_logs', 'spoof_attempts'];
    if (!allowedTables.includes(tableName)) {
      throw new Error(`Invalid table name: ${tableName}`);
    }
    await db.runAsync(
      `UPDATE ${tableName} SET synced = 1 WHERE id = ?`,
      [recordId]
    );
  }

  public async clearSyncedFromQueue(): Promise<void> {
    const db = this.getDB();
    await db.runAsync('DELETE FROM sync_queue WHERE status = "SYNCED"');
  }

  // --- DEVICE CONFIG OPERATIONS ---

  public async getConfig(key: string): Promise<string | null> {
    const db = this.getDB();
    const result = await db.getFirstAsync<{ value: string }>(
      'SELECT value FROM device_config WHERE key = ?',
      [key]
    );
    return result ? result.value : null;
  }

  public async setConfig(key: string, value: string): Promise<void> {
    const db = this.getDB();
    await db.runAsync(
      'INSERT OR REPLACE INTO device_config (key, value, updated_at) VALUES (?, ?, datetime("now"))',
      [key, value]
    );
  }

  // --- ANALYTICS / STATS ---

  public async getStats(): Promise<DashboardStats> {
    const db = this.getDB();
    
    // 1. Total verifications
    const totalRow = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM verification_logs'
    );
    const totalVerifications = totalRow ? totalRow.count : 0;

    // 2. Success Rate
    const successRow = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM verification_logs WHERE result = "SUCCESS"'
    );
    const successCount = successRow ? successRow.count : 0;
    const successRate = totalVerifications > 0 ? (successCount / totalVerifications) * 100 : 100;

    // 3. Spoof attempts blocked
    const spoofRow = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM verification_logs WHERE result = "SPOOF_DETECTED"'
    );
    const spoofBlocked = spoofRow ? spoofRow.count : 0;

    // 4. Pending sync
    const syncRow = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM sync_queue WHERE status != "SYNCED"'
    );
    const pendingSync = syncRow ? syncRow.count : 0;

    return {
      totalVerifications,
      successRate,
      spoofBlocked,
      pendingSync
    };
  }
}
export default DatabaseManager;
