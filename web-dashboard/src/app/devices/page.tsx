// src/app/devices/page.tsx
'use client';

import React from 'react';
import { Network, Battery, Wifi, ShieldCheck, Heart } from 'lucide-react';
import { StatusIndicator } from '../../components/StatusIndicator';
import styles from '../../styles/dashboard.module.css';
import componentsStyles from '../../styles/components.module.css';

const DEVICES = [
  { id: 'NHAI-EDGE-091A', name: 'Toll Station Node 4', location: 'Delhi-Gurugram Expressway (KM 24)', status: 'ACTIVE', battery: 92, lastPing: 'Just Now', model: 'MobileFaceNet-V1.0' },
  { id: 'NHAI-EDGE-092B', name: 'PIU Office Register', location: 'Regional HQ Reception', status: 'ACTIVE', battery: 100, lastPing: '2 mins ago', model: 'MobileFaceNet-V1.0' },
  { id: 'NHAI-EDGE-093C', name: 'Toll Station Node 7', location: 'Delhi-Gurugram Expressway (KM 24)', status: 'MAINTENANCE', battery: 45, lastPing: '1 hour ago', model: 'MobileFaceNet-V1.0' },
  { id: 'NHAI-EDGE-094D', name: 'Bypass Construction Site', location: 'Dwarka Expressway Phase 2', status: 'INACTIVE', battery: 0, lastPing: '1 day ago', model: 'MobileFaceNet-V1.0' },
];

export const DevicesPage: React.FC = () => {
  return (
    <div className={styles.pageContainer}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <div>
          <h1 className={styles.headerTitle}>Edge Terminals Monitoring</h1>
          <p className={styles.headerSubtitle}>Monitor hardware configuration, battery parameters, and ping heartbeats of biometric nodes.</p>
        </div>

        <button className="btn-gold" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Network size={16} />
          <span>Provision New Node</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        {DEVICES.map((dev) => (
          <div key={dev.id} className="glass-panel" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <CpuIcon />
                <div>
                  <h4 style={{ fontSize: '15px', fontWeight: 600, color: '#FFFFFF' }}>{dev.name}</h4>
                  <span style={{ fontSize: '11px', color: '#9090A0', fontFamily: 'monospace' }}>{dev.id}</span>
                </div>
              </div>

              <StatusIndicator status={dev.status as any} />
            </div>

            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '15px', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '13px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#9090A0', display: 'flex', alignItems: 'center', gap: '6px' }}><Wifi size={14} /> Ping Status:</span>
                <span style={{ color: '#FFFFFF', fontWeight: 500 }}>{dev.lastPing}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#9090A0', display: 'flex', alignItems: 'center', gap: '6px' }}><Battery size={14} /> Battery Load:</span>
                <span style={{ color: dev.battery < 20 ? '#E74C3C' : '#FFFFFF', fontWeight: 500 }}>{dev.battery}%</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#9090A0', display: 'flex', alignItems: 'center', gap: '6px' }}><Heart size={14} /> AI Model Version:</span>
                <span style={{ color: '#C9A84C', fontWeight: 600, fontFamily: 'monospace' }}>{dev.model}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ color: '#9090A0', display: 'flex', alignItems: 'center', gap: '6px' }}><ShieldCheck size={14} /> Encryption Guard:</span>
                <span className={`${componentsStyles.badge} ${componentsStyles.badgeSuccess}`}>ACTIVE</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const CpuIcon = () => (
  <div
    style={{
      width: '36px',
      height: '36px',
      borderRadius: '8px',
      backgroundColor: 'rgba(201,168,76,0.1)',
      color: '#C9A84C',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
    }}
  >
    <Network size={18} />
  </div>
);

export default DevicesPage;
