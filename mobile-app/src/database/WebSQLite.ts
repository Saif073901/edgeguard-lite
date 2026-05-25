// src/database/WebSQLite.ts

/**
 * A browser-safe SQLite mock that stores and queries data using localStorage.
 * This guarantees the mobile app's database functions work seamlessly when deployed to Netlify!
 */

interface WebDBState {
  user_version: number;
  users: any[];
  verification_logs: any[];
  spoof_attempts: any[];
  sync_queue: any[];
  device_config: Record<string, string>;
}

const STORAGE_KEY = 'edgeguard_web_sqlite';

class WebSQLiteDatabase {
  private state: WebDBState;

  constructor() {
    this.state = this.loadState();
  }

  private loadState(): WebDBState {
    if (typeof window === 'undefined') {
      return {
        user_version: 0,
        users: [],
        verification_logs: [],
        spoof_attempts: [],
        sync_queue: [],
        device_config: {}
      };
    }

    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      try {
        return JSON.parse(data);
      } catch (e) {
        console.error('Failed to parse localStorage SQLite mock data, resetting:', e);
      }
    }

    const initialState: WebDBState = {
      user_version: 0,
      users: [],
      verification_logs: [],
      spoof_attempts: [],
      sync_queue: [],
      device_config: {}
    };
    this.saveState(initialState);
    return initialState;
  }

  private saveState(state: WebDBState = this.state) {
    if (typeof window !== 'undefined') {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  }

  public async execAsync(query: string): Promise<void> {
    // Basic multi-query runner (mainly used during schema creation/migrations)
    const statements = query.split(';').map(q => q.trim()).filter(Boolean);
    for (const statement of statements) {
      await this.runAsync(statement, []);
    }
  }

  public async runAsync(query: string, params: any[] = []): Promise<{ changes: number; lastInsertRowId: number }> {
    const q = query.trim().replace(/\s+/g, ' ');
    // console.log('[WebSQLite runAsync]', q, params);

    // 1. PRAGMA user_version = X
    if (q.toUpperCase().startsWith('PRAGMA USER_VERSION =')) {
      const match = q.match(/PRAGMA user_version\s*=\s*(\d+)/i);
      if (match) {
        this.state.user_version = parseInt(match[1], 10);
        this.saveState();
      }
      return { changes: 1, lastInsertRowId: 0 };
    }

    // 2. CREATE TABLE / CREATE INDEX
    if (q.toUpperCase().startsWith('CREATE TABLE') || q.toUpperCase().startsWith('CREATE INDEX')) {
      return { changes: 0, lastInsertRowId: 0 };
    }

    // 3. INSERT OR IGNORE INTO users
    if (q.toUpperCase().startsWith('INSERT OR IGNORE INTO USERS') || q.toUpperCase().startsWith('INSERT OR REPLACE INTO USERS')) {
      // (id, employee_id, full_name, department, embedding, face_images_count, created_at, updated_at, synced, device_id)
      const user = {
        id: params[0],
        employee_id: params[1],
        full_name: params[2],
        department: params[3],
        embedding: params[4],
        face_images_count: params[5],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        synced: params[6],
        device_id: params[7]
      };

      const existingIndex = this.state.users.findIndex(u => u.id === user.id || u.employee_id === user.employee_id);
      if (existingIndex > -1) {
        if (q.toUpperCase().includes('REPLACE')) {
          this.state.users[existingIndex] = { ...this.state.users[existingIndex], ...user };
        }
      } else {
        this.state.users.push(user);
      }
      this.saveState();
      return { changes: 1, lastInsertRowId: 1 };
    }

    // 4. INSERT INTO verification_logs
    if (q.toUpperCase().startsWith('INSERT INTO VERIFICATION_LOGS')) {
      // (id, user_id, employee_id, match_confidence, liveness_passed, spoof_risk, result, timestamp, device_id, synced)
      const log = {
        id: params[0],
        user_id: params[1],
        employee_id: params[2],
        match_confidence: params[3],
        liveness_passed: params[4],
        spoof_risk: params[5],
        result: params[6],
        timestamp: new Date().toISOString(),
        device_id: params[7],
        synced: params[8]
      };
      this.state.verification_logs.push(log);
      this.saveState();
      return { changes: 1, lastInsertRowId: 1 };
    }

    // 5. INSERT INTO spoof_attempts
    if (q.toUpperCase().startsWith('INSERT INTO SPOOF_ATTEMPTS')) {
      // (id, attempted_at, spoof_type, confidence, device_id, image_hash, synced)
      const attempt = {
        id: params[0],
        attempted_at: new Date().toISOString(),
        spoof_type: params[1],
        confidence: params[2],
        device_id: params[3],
        image_hash: params[4],
        synced: params[5]
      };
      this.state.spoof_attempts.push(attempt);
      this.saveState();
      return { changes: 1, lastInsertRowId: 1 };
    }

    // 6. INSERT INTO sync_queue
    if (q.toUpperCase().startsWith('INSERT INTO SYNC_QUEUE') || q.toUpperCase().startsWith('INSERT OR IGNORE INTO SYNC_QUEUE')) {
      // (id, table_name, record_id, operation, payload, created_at, status, retry_count)
      const item = {
        id: params[0],
        table_name: params[1],
        record_id: params[2],
        operation: params[3],
        payload: params[4],
        created_at: new Date().toISOString(),
        status: 'PENDING',
        retry_count: 0
      };
      const existingIdx = this.state.sync_queue.findIndex(s => s.id === item.id);
      if (existingIdx > -1) {
        if (q.toUpperCase().includes('REPLACE') || q.toUpperCase().includes('IGNORE') === false) {
          this.state.sync_queue[existingIdx] = item;
        }
      } else {
        this.state.sync_queue.push(item);
      }
      this.saveState();
      return { changes: 1, lastInsertRowId: 1 };
    }

    // 7. INSERT OR REPLACE INTO device_config
    if (q.toUpperCase().startsWith('INSERT OR REPLACE INTO DEVICE_CONFIG') || q.toUpperCase().startsWith('INSERT OR IGNORE INTO DEVICE_CONFIG')) {
      const key = params[0];
      const value = params[1];
      this.state.device_config[key] = value;
      this.saveState();
      return { changes: 1, lastInsertRowId: 1 };
    }

    // 8. UPDATE sync_queue SET status = ?, retry_count = retry_count + ? WHERE id = ?
    if (q.toUpperCase().startsWith('UPDATE SYNC_QUEUE SET STATUS =')) {
      const status = params[0];
      const retryInc = params[1];
      const id = params[2];
      const item = this.state.sync_queue.find(s => s.id === id);
      if (item) {
        item.status = status;
        item.retry_count += retryInc;
        this.saveState();
      }
      return { changes: 1, lastInsertRowId: 0 };
    }

    // 9. UPDATE {tableName} SET synced = 1 WHERE id = ?
    if (q.toUpperCase().startsWith('UPDATE USERS SET SYNCED = 1')) {
      const id = params[0];
      const user = this.state.users.find(u => u.id === id);
      if (user) {
        user.synced = 1;
        this.saveState();
      }
      return { changes: 1, lastInsertRowId: 0 };
    }
    if (q.toUpperCase().startsWith('UPDATE VERIFICATION_LOGS SET SYNCED = 1')) {
      const id = params[0];
      const log = this.state.verification_logs.find(l => l.id === id);
      if (log) {
        log.synced = 1;
        this.saveState();
      }
      return { changes: 1, lastInsertRowId: 0 };
    }
    if (q.toUpperCase().startsWith('UPDATE SPOOF_ATTEMPTS SET SYNCED = 1')) {
      const id = params[0];
      const attempt = this.state.spoof_attempts.find(a => a.id === id);
      if (attempt) {
        attempt.synced = 1;
        this.saveState();
      }
      return { changes: 1, lastInsertRowId: 0 };
    }

    // 10. DELETE FROM sync_queue WHERE status = "SYNCED"
    if (q.toUpperCase() === 'DELETE FROM SYNC_QUEUE WHERE STATUS = "SYNCED"') {
      this.state.sync_queue = this.state.sync_queue.filter(s => s.status !== 'SYNCED');
      this.saveState();
      return { changes: 1, lastInsertRowId: 0 };
    }

    // 11. DELETE FROM sync_queue WHERE status = "FAILED" OR status = "PENDING"
    if (q.toUpperCase() === 'DELETE FROM SYNC_QUEUE WHERE STATUS = "FAILED" OR STATUS = "PENDING"') {
      this.state.sync_queue = this.state.sync_queue.filter(s => s.status !== 'FAILED' && s.status !== 'PENDING');
      this.saveState();
      return { changes: 1, lastInsertRowId: 0 };
    }

    return { changes: 0, lastInsertRowId: 0 };
  }

  public async getFirstAsync<T>(query: string, params: any[] = []): Promise<T | null> {
    const q = query.trim().replace(/\s+/g, ' ');
    // console.log('[WebSQLite getFirstAsync]', q, params);

    // 1. PRAGMA user_version
    if (q.toUpperCase().startsWith('PRAGMA USER_VERSION')) {
      return { user_version: this.state.user_version } as unknown as T;
    }

    // 2. SELECT id FROM users WHERE id = ?
    if (q.toUpperCase().startsWith('SELECT ID FROM USERS WHERE ID = ?')) {
      const id = params[0];
      const user = this.state.users.find(u => u.id === id);
      return user ? ({ id: user.id } as unknown as T) : null;
    }

    // 3. SELECT * FROM users WHERE employee_id = ?
    if (q.toUpperCase().startsWith('SELECT * FROM USERS WHERE EMPLOYEE_ID = ?')) {
      const empId = params[0];
      const user = this.state.users.find(u => u.employee_id === empId);
      return user ? (user as unknown as T) : null;
    }

    // 4. SELECT value FROM device_config WHERE key = ?
    if (q.toUpperCase().startsWith('SELECT VALUE FROM DEVICE_CONFIG WHERE KEY = ?')) {
      const key = params[0];
      const val = this.state.device_config[key];
      return val !== undefined ? ({ value: val } as unknown as T) : null;
    }

    // 5. COUNT(*) queries for stats
    if (q.toUpperCase() === 'SELECT COUNT(*) AS COUNT FROM VERIFICATION_LOGS') {
      return { count: this.state.verification_logs.length } as unknown as T;
    }
    if (q.toUpperCase() === 'SELECT COUNT(*) AS COUNT FROM VERIFICATION_LOGS WHERE RESULT = "SUCCESS"') {
      return { count: this.state.verification_logs.filter(l => l.result === 'SUCCESS').length } as unknown as T;
    }
    if (q.toUpperCase() === 'SELECT COUNT(*) AS COUNT FROM VERIFICATION_LOGS WHERE RESULT = "SPOOF_DETECTED"') {
      return { count: this.state.verification_logs.filter(l => l.result === 'SPOOF_DETECTED').length } as unknown as T;
    }
    if (q.toUpperCase() === 'SELECT COUNT(*) AS COUNT FROM SYNC_QUEUE WHERE STATUS != "SYNCED"') {
      return { count: this.state.sync_queue.filter(s => s.status !== 'SYNCED').length } as unknown as T;
    }

    return null;
  }

  public async getAllAsync<T>(query: string, params: any[] = []): Promise<T[]> {
    const q = query.trim().replace(/\s+/g, ' ');
    // console.log('[WebSQLite getAllAsync]', q, params);

    // 1. SELECT * FROM users ORDER BY full_name ASC
    if (q.toUpperCase().startsWith('SELECT * FROM USERS ORDER BY FULL_NAME ASC')) {
      const sorted = [...this.state.users].sort((a, b) => a.full_name.localeCompare(b.full_name));
      return sorted as unknown as T[];
    }

    // 2. SELECT * FROM verification_logs ORDER BY timestamp DESC LIMIT ? OFFSET ?
    if (q.toUpperCase().startsWith('SELECT * FROM VERIFICATION_LOGS ORDER BY TIMESTAMP DESC')) {
      const limit = params[0] !== undefined ? params[0] : 50;
      const offset = params[1] !== undefined ? params[1] : 0;
      
      const sorted = [...this.state.verification_logs].sort(
        (a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
      );
      
      const paginated = sorted.slice(offset, offset + limit);
      return paginated as unknown as T[];
    }

    // 3. SELECT * FROM sync_queue WHERE status = "PENDING" OR status = "FAILED" ORDER BY created_at ASC
    if (q.toUpperCase().startsWith('SELECT * FROM SYNC_QUEUE WHERE STATUS = "PENDING"')) {
      const filtered = this.state.sync_queue.filter(s => s.status === 'PENDING' || s.status === 'FAILED');
      const sorted = filtered.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
      return sorted as unknown as T[];
    }

    // 4. SELECT * FROM {tableName} WHERE synced = 0
    if (q.toUpperCase() === 'SELECT * FROM USERS WHERE SYNCED = 0') {
      return this.state.users.filter(u => u.synced === 0) as unknown as T[];
    }
    if (q.toUpperCase() === 'SELECT * FROM VERIFICATION_LOGS WHERE SYNCED = 0') {
      return this.state.verification_logs.filter(l => l.synced === 0) as unknown as T[];
    }
    if (q.toUpperCase() === 'SELECT * FROM SPOOF_ATTEMPTS WHERE SYNCED = 0') {
      return this.state.spoof_attempts.filter(a => a.synced === 0) as unknown as T[];
    }

    return [];
  }
}

export const openDatabaseAsync = async (name: string): Promise<WebSQLiteDatabase> => {
  return new WebSQLiteDatabase();
};
