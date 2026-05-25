// src/sync/SyncQueue.ts

import { DatabaseManager, SyncQueueItem } from '../database/DatabaseManager';

/**
 * Orchestrates SQLite transaction records queued up for Supabase synchronization.
 */
export class SyncQueue {
  private static instance: SyncQueue | null = null;
  private dbManager: DatabaseManager;

  private constructor() {
    this.dbManager = DatabaseManager.getInstance();
  }

  public static getInstance(): SyncQueue {
    if (!SyncQueue.instance) {
      SyncQueue.instance = new SyncQueue();
    }
    return SyncQueue.instance;
  }

  /**
   * Enqueue a new operation.
   */
  public async enqueue(
    tableName: string,
    recordId: string,
    operation: 'INSERT' | 'UPDATE' | 'DELETE',
    payload: any
  ): Promise<void> {
    await this.dbManager.addToSyncQueue(
      tableName,
      recordId,
      operation,
      JSON.stringify(payload)
    );
  }

  /**
   * Fetch all outstanding pending records in order of creation.
   */
  public async getPendingItems(): Promise<SyncQueueItem[]> {
    return await this.dbManager.getPendingSyncItems();
  }

  /**
   * Mark an item in the queue as successfully processed and synced.
   */
  public async markCompleted(queueId: string, tableName: string, recordId: string): Promise<void> {
    // 1. Mark in queue as synced
    await this.dbManager.updateSyncQueueStatus(queueId, 'SYNCED');
    // 2. Mark actual record in its table as synced
    try {
      await this.dbManager.markRecordAsSynced(tableName, recordId);
    } catch (err) {
      console.warn(`SyncQueue: Couldn't mark record ${recordId} as synced in table ${tableName}:`, err);
    }
  }

  /**
   * Mark item as failed, incrementing the retry counts.
   */
  public async markFailed(queueId: string): Promise<void> {
    await this.dbManager.updateSyncQueueStatus(queueId, 'FAILED', 1);
  }

  /**
   * Retrieve total number of pending items in sync queue.
   */
  public async getPendingCount(): Promise<number> {
    const stats = await this.dbManager.getStats();
    return stats.pendingSync;
  }

  /**
   * Clean up successfully synced entries to conserve disk space.
   */
  public async purgeCompleted(): Promise<void> {
    await this.dbManager.clearSyncedFromQueue();
  }
}

export default SyncQueue;
