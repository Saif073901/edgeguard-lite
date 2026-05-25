// src/sync/SyncManager.ts

import { supabase } from '../config/supabase';
import { DatabaseManager } from '../database/DatabaseManager';
import { SyncQueue } from './SyncQueue';
import { NetworkMonitor } from './NetworkMonitor';
import { ConflictResolver } from './ConflictResolver';
import { getDeviceId } from '../security/SecureStorage';

export interface SyncResult {
  uploaded: number;
  downloaded: number;
  failed: number;
  durationMs: number;
}

export interface SyncStatus {
  lastSync: Date | null;
  pendingCount: number;
  isSyncing: boolean;
}

/**
 * Dependency-order priority for sync: tables that other tables depend on
 * must be synced first to avoid foreign key constraint violations.
 * devices → users → verification_logs / spoof_attempts
 */
const TABLE_SYNC_ORDER: Record<string, number> = {
  'devices': 0,
  'users': 1,
  'verification_logs': 2,
  'spoof_attempts': 2,
};

/**
 * High-performance offline-first synchronization coordinator.
 * Synchronizes local SQLite databases with Supabase cloud infrastructure in background/auto-triggered modes.
 */
export class SyncManager {
  private static instance: SyncManager | null = null;
  private dbManager: DatabaseManager;
  private syncQueue: SyncQueue;
  private networkMonitor: NetworkMonitor;
  
  private lastSyncTime: Date | null = null;
  private syncing = false;
  private autoSyncIntervalId: NodeJS.Timeout | null = null;
  private deviceRegistered = false;

  private constructor() {
    this.dbManager = DatabaseManager.getInstance();
    this.syncQueue = SyncQueue.getInstance();
    this.networkMonitor = NetworkMonitor.getInstance();
    
    // Automatically trigger sync on network reconnection
    this.networkMonitor.addListener((isConnected) => {
      if (isConnected) {
        console.log('SyncManager: Network connected! Auto-triggering sync queue.');
        this.syncNow().catch(err => console.error('Auto reconnection sync failed:', err));
      }
    });
  }

  public static getInstance(): SyncManager {
    if (!SyncManager.instance) {
      SyncManager.instance = new SyncManager();
    }
    return SyncManager.instance;
  }

  public getSyncStatus(): SyncStatus {
    return {
      lastSync: this.lastSyncTime,
      pendingCount: 0, // Will be resolved asynchronously in components
      isSyncing: this.syncing
    };
  }

  /**
   * Starts periodic background auto syncing.
   */
  public startAutoSync(intervalMins = 15): void {
    this.stopAutoSync();
    console.log(`SyncManager: Auto-sync started. Interval: every ${intervalMins} minutes.`);
    
    this.autoSyncIntervalId = setInterval(() => {
      this.syncNow().catch(err => console.error('Periodic background sync failed:', err));
    }, intervalMins * 60 * 1000);
  }

  public stopAutoSync(): void {
    if (this.autoSyncIntervalId) {
      clearInterval(this.autoSyncIntervalId);
      this.autoSyncIntervalId = null;
      console.log('SyncManager: Auto-sync stopped.');
    }
  }

  /**
   * Ensures this edge device is registered in the Supabase `devices` table.
   * Must be called before pushing any users/logs/spoofs because they all
   * have a foreign key referencing devices(id).
   */
  private async ensureDeviceRegistered(): Promise<void> {
    if (this.deviceRegistered) return;

    try {
      // IMPORTANT: Use the same getDeviceId() that RegistrationScreen and
      // VerificationScreen use, so the device_id in all records matches.
      const deviceId = await getDeviceId();
      const deviceName = await this.dbManager.getConfig('device_name') || 'NHAI Toll Plaza Checkpoint Alpha';

      console.log(`SyncManager: Ensuring device '${deviceId}' is registered in Supabase...`);

      const { error } = await supabase
        .from('devices')
        .upsert({
          id: deviceId,
          device_name: deviceName,
          location: 'Edge Deployment',
          status: 'ACTIVE',
          last_ping_at: new Date().toISOString(),
        }, { onConflict: 'id' });

      if (error) {
        console.error('SyncManager: Failed to register device in Supabase:', error);
        // Don't set deviceRegistered to true so it retries next time
      } else {
        console.log(`SyncManager: Device '${deviceId}' registered/updated successfully.`);
        this.deviceRegistered = true;
      }
    } catch (e) {
      console.error('SyncManager: Error during device registration:', e);
    }
  }

  /**
   * Executes the full upstream upload and downstream pull processes.
   */
  public async syncNow(): Promise<SyncResult> {
    if (this.syncing) {
      console.log('SyncManager: Sync already in progress, skipping.');
      return { uploaded: 0, downloaded: 0, failed: 0, durationMs: 0 };
    }

    const isConnected = await this.networkMonitor.isConnected();
    if (!isConnected) {
      console.log('SyncManager: Device offline. Skipping sync.');
      return { uploaded: 0, downloaded: 0, failed: 0, durationMs: 0 };
    }

    const startTime = Date.now();
    this.syncing = true;
    let uploaded = 0;
    let downloaded = 0;
    let failed = 0;

    console.log('SyncManager: Starting database synchronization process...');

    try {
      // 0. Ensure this device exists in Supabase (must happen BEFORE any other pushes)
      await this.ensureDeviceRegistered();

      // 1. Process local SQLite sync queue (Upstream Sync)
      const pendingItems = await this.syncQueue.getPendingItems();
      console.log(`SyncManager: Found ${pendingItems.length} items to push to Supabase.`);

      // Sort items by foreign-key dependency order:
      // devices(0) → users(1) → verification_logs/spoof_attempts(2)
      const sortedItems = [...pendingItems].sort((a, b) => {
        const orderA = TABLE_SYNC_ORDER[a.table_name] ?? 99;
        const orderB = TABLE_SYNC_ORDER[b.table_name] ?? 99;
        return orderA - orderB;
      });

      for (const item of sortedItems) {
        try {
          const payload = JSON.parse(item.payload);
          
          let uploadError = null;

          // Perform Supabase API upserts based on table and operations
          if (item.table_name === 'users') {
            // Strip local-only columns that don't exist in Supabase schema
            const { synced, embedding, ...uploadPayload } = payload;
            const { error } = await supabase
              .from('users')
              .upsert(uploadPayload, { onConflict: 'id' });
            uploadError = error;
          } else if (item.table_name === 'verification_logs') {
            // Strip local-only 'synced' column; convert liveness_passed to boolean for PostgreSQL
            const { synced, ...rest } = payload;
            const uploadPayload = {
              ...rest,
              liveness_passed: rest.liveness_passed === 1 || rest.liveness_passed === true,
            };
            const { error } = await supabase
              .from('verification_logs')
              .upsert(uploadPayload, { onConflict: 'id' });
            uploadError = error;
          } else if (item.table_name === 'spoof_attempts') {
            // Strip local-only 'synced' column
            const { synced, ...uploadPayload } = payload;
            const { error } = await supabase
              .from('spoof_attempts')
              .upsert(uploadPayload, { onConflict: 'id' });
            uploadError = error;
          }

          if (uploadError) {
            console.error(`SyncManager: Failed to push ${item.table_name} record ${item.record_id}:`, uploadError);
            await this.syncQueue.markFailed(item.id);
            failed++;
          } else {
            await this.syncQueue.markCompleted(item.id, item.table_name, item.record_id);
            uploaded++;
          }
        } catch (e) {
          console.error(`SyncManager: JSON parsing or push error on queue item ${item.id}:`, e);
          await this.syncQueue.markFailed(item.id);
          failed++;
        }
      }

      // 2. Fetch new employee configurations and users (Downstream Sync)
      console.log('SyncManager: Pulling latest employee updates from cloud...');
      const { data: remoteUsers, error: fetchError } = await supabase
        .from('users')
        .select('*');

      if (fetchError) {
        console.error('SyncManager: Failed to fetch remote users:', fetchError);
      } else if (remoteUsers) {
        console.log(`SyncManager: Fetched ${remoteUsers.length} users from Supabase.`);
        
        for (const remoteUser of remoteUsers) {
          // Check if user exists locally
          const localUser = await this.dbManager.getUserByEmployeeId(remoteUser.employee_id);
          if (localUser) {
            // Check for conflict
            const result = ConflictResolver.resolve(localUser, remoteUser);
            if (result.resolution === 'REMOTE_WINS') {
              await this.dbManager.insertUser({
                ...remoteUser,
                embedding: remoteUser.embedding || JSON.stringify(Array.from({ length: 128 }, () => 0)),
                synced: 1 // Already synced
              });
              downloaded++;
            }
          } else {
            // New remote user, insert locally
            await this.dbManager.insertUser({
              ...remoteUser,
              embedding: remoteUser.embedding || JSON.stringify(Array.from({ length: 128 }, () => 0)),
              synced: 1
            });
            downloaded++;
          }
        }
      }

      // Purge all synced entries from SQLite sync_queue to clean storage
      await this.syncQueue.purgeCompleted();
      
      this.lastSyncTime = new Date();
      console.log(`SyncManager: Synchronization complete. Uploaded: ${uploaded}, Downloaded: ${downloaded}, Failed: ${failed}`);
    } catch (error) {
      console.error('SyncManager: Fatal error during sync:', error);
    } finally {
      this.syncing = false;
    }

    return {
      uploaded,
      downloaded,
      failed,
      durationMs: Date.now() - startTime
    };
  }
}

export default SyncManager;
