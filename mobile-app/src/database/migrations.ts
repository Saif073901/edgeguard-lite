// src/database/migrations.ts

import { SQLiteDatabase } from 'expo-sqlite';
import { CREATE_TABLES } from './schema';

export interface Migration {
  version: number;
  up: (db: SQLiteDatabase) => Promise<void>;
}

// Simple migration schema
export const MIGRATIONS: Migration[] = [
  {
    version: 1,
    up: async (db: SQLiteDatabase) => {
      // Execute the standard tables as initial version
      for (const query of CREATE_TABLES) {
        await db.execAsync(query);
      }
      // Insert initial default device configurations
      const defaultConfigs = [
        { key: 'device_id', value: 'EG-EDGE-DEV-001' },
        { key: 'device_name', value: 'NHAI Toll Plaza Checkpoint Alpha' },
        { key: 'auto_sync', value: 'true' },
        { key: 'sync_interval_mins', value: '15' },
        { key: 'biometrics_enabled', value: 'false' },
        { key: 'model_version', value: 'MobileFaceNet v2.1' },
      ];
      
      for (const cfg of defaultConfigs) {
        await db.runAsync(
          'INSERT OR IGNORE INTO device_config (key, value, updated_at) VALUES (?, ?, datetime("now"))',
          [cfg.key, cfg.value]
        );
      }

      // Insert initial default user Rajesh Kumar to prevent FK violation for mock logs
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

      await db.runAsync(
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
      await db.runAsync(
        `INSERT OR IGNORE INTO sync_queue (id, table_name, record_id, operation, payload, created_at, status, retry_count)
        VALUES (?, 'users', ?, 'INSERT', ?, datetime('now'), 'PENDING', 0)`,
        [queueId, defaultUser.id, payload]
      );
    }
  }
];

export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  // Pragma queries are best read using db.getFirstAsync in expo-sqlite
  const result = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let currentVersion = result ? result.user_version : 0;
  
  console.log(`Current SQLite user_version: ${currentVersion}`);
  
  for (const migration of MIGRATIONS) {
    if (migration.version > currentVersion) {
      console.log(`Applying migration version ${migration.version}...`);
      await migration.up(db);
      await db.execAsync(`PRAGMA user_version = ${migration.version};`);
      currentVersion = migration.version;
      console.log(`Migration to version ${currentVersion} completed successfully.`);
    }
  }
}
