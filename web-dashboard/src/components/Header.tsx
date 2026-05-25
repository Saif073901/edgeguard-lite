// src/components/Header.tsx
'use client';

import React from 'react';
import { Search, Bell, Wifi, Radio } from 'lucide-react';
import styles from '../styles/components.module.css';

export const Header: React.FC = () => {
  return (
    <header className={styles.header}>
      <div className={styles.headerSearch}>
        <Search size={16} color="#9090A0" />
        <input type="text" placeholder="Search system transactions..." />
      </div>

      <div className={styles.headerActions}>
        <div className={styles.syncState}>
          <Wifi size={14} color="#2ECC71" />
          <span>Realtime Node Sync</span>
          <span className={`${styles.badge} ${styles.badgeSuccess}`}>Active</span>
        </div>

        <div 
          style={{ position: 'relative', cursor: 'pointer' }}
          onClick={() => alert('System Notifications:\n\n- 2 New Edge AI terminals connected\n- 1 High-Risk spoof attempt blocked\n- SQLite Database sync completed')}
        >
          <Bell size={18} color="#FFFFFF" />
          <span
            style={{
              position: 'absolute',
              top: '-2px',
              right: '-2px',
              width: '6px',
              height: '6px',
              backgroundColor: '#C9A84C',
              borderRadius: '50%',
            }}
          />
        </div>
      </div>
    </header>
  );
};
