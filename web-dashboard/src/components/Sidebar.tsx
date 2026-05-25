// src/components/Sidebar.tsx
'use client';

import React from 'react';
import { ShieldAlert, Users, Network, Settings, BarChart3, Database, LogOut } from 'lucide-react';
import styles from '../styles/components.module.css';

interface SidebarProps {
  activePage: string;
  setActivePage: (page: string) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activePage, setActivePage }) => {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: ShieldAlert },
    { id: 'employees', label: 'Employees', icon: Users },
    { id: 'verifications', label: 'Verifications', icon: Database },
    { id: 'devices', label: 'Edge Devices', icon: Network },
    { id: 'analytics', label: 'Analytics Hub', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.logoArea}>
        <div className={styles.logoIcon}>EG</div>
        <span className={styles.logoText}>
          EDGE<span className={styles.logoGold}>GUARD</span>
        </span>
      </div>

      <nav className={styles.navigation}>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`${styles.navLink} ${isActive ? styles.activeNavLink : ''}`}
              style={{ background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer', width: '100%' }}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className={styles.sidebarFooter}>
        <div className={styles.userCard}>
          <div className={styles.avatar}>A</div>
          <div>
            <div className={styles.userName}>Administrator</div>
            <div className={styles.userRole}>NHAI-Control</div>
          </div>
          <button 
            onClick={() => localStorage.removeItem('admin_session')}
            style={{ background: 'none', border: 'none', cursor: 'pointer', marginLeft: 'auto', color: '#9090A0' }}
          >
            <LogOut size={16} />
          </button>
        </div>
      </div>
    </aside>
  );
};
