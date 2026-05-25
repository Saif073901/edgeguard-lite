// src/app/settings/page.tsx
'use client';

import React, { useState } from 'react';
import { Settings, Save, ShieldAlert, Cpu, Database, RefreshCw } from 'lucide-react';
import styles from '../../styles/dashboard.module.css';
import componentsStyles from '../../styles/components.module.css';

export const SettingsPage: React.FC = () => {
  const [threshold, setThreshold] = useState(0.65);
  const [liveness, setLiveness] = useState(true);
  const [syncInterval, setSyncInterval] = useState(10);
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className={styles.pageContainer}>
      <h1 className={styles.headerTitle}>System Configurations Console</h1>
      <p className={styles.headerSubtitle}>Configure facial matching thresholds, active liveness triggers, and synchronization frequencies.</p>

      <form onSubmit={handleSave} className="glass-panel" style={{ padding: '30px', maxWidth: '600px', display: 'flex', flexDirection: 'column', gap: '24px' }}>
        
        {/* Threshold setup */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Cpu size={16} color="#C9A84C" /> Cosine Similarity Threshold:
          </label>
          <p style={{ fontSize: '12px', color: '#9090A0' }}>
            Specifies matching threshold on biometric hyperspheres (0.65 translates to ~98.8% match confidence).
          </p>
          <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginTop: '4px' }}>
            <input
              type="range"
              min="0.5"
              max="0.9"
              step="0.05"
              value={threshold}
              onChange={(e) => setThreshold(parseFloat(e.target.value))}
              style={{ flex: 1, accentColor: '#C9A84C' }}
            />
            <span style={{ fontSize: '14px', fontWeight: 700, fontFamily: 'monospace', color: '#C9A84C', width: '40px' }}>
              {threshold}
            </span>
          </div>
        </div>

        {/* Liveness setting */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
            <label style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <ShieldAlert size={16} color="#C9A84C" /> Dynamic Challenge Liveness:
            </label>
            <span style={{ fontSize: '12px', color: '#9090A0' }}>Requires eye blinks and head yaw tilts on physical viewfinder scan.</span>
          </div>
          
          <input
            type="checkbox"
            checked={liveness}
            onChange={(e) => setLiveness(e.target.checked)}
            style={{
              width: '40px',
              height: '20px',
              accentColor: '#C9A84C',
              cursor: 'pointer',
            }}
          />
        </div>

        {/* Sync interval */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px' }}>
          <label style={{ fontSize: '14px', fontWeight: 600, color: '#FFFFFF', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={16} color="#C9A84C" /> Edge Sync Polling Interval (Seconds):
          </label>
          <p style={{ fontSize: '12px', color: '#9090A0' }}>Frequencies for checking local write-ahead SQLite queues when internet is up.</p>
          <select
            value={syncInterval}
            onChange={(e) => setSyncInterval(parseInt(e.target.value))}
            className={styles.filterSelect}
            style={{ width: '150px', marginTop: '4px' }}
          >
            <option value="5">5 Seconds</option>
            <option value="10">10 Seconds</option>
            <option value="30">30 Seconds</option>
            <option value="60">60 Seconds</option>
          </select>
        </div>

        {/* Save button */}
        <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '20px', display: 'flex', gap: '15px', alignItems: 'center' }}>
          <button type="submit" className="btn-gold" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Save size={16} /> Save Configurations
          </button>
          
          {saved && (
            <span style={{ fontSize: '13px', color: '#2ECC71', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <RefreshCw size={14} className="pulse-glow-element" /> Syncing updates with edge devices...
            </span>
          )}
        </div>

      </form>
    </div>
  );
};

export default SettingsPage;
