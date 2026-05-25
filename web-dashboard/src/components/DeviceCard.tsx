// src/components/DeviceCard.tsx
'use client';

import React from 'react';
import { Network, Battery, Wifi, ShieldCheck, Heart, Settings, MoreVertical } from 'lucide-react';
import { StatusIndicator } from './StatusIndicator';
import styles from '../styles/components.module.css';

/* ------------------------------------------------------------------ */
/*  Types                                                             */
/* ------------------------------------------------------------------ */

export interface DeviceCardProps {
  id: string;
  name: string;
  location: string;
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE';
  battery: number;
  lastPing: string;
  model: string;
  firmwareVersion?: string;
  encryptionEnabled?: boolean;
  onManage?: (id: string) => void;
}

/* ------------------------------------------------------------------ */
/*  Battery Indicator                                                 */
/* ------------------------------------------------------------------ */

function BatteryBar({ level }: { level: number }) {
  const color =
    level > 60 ? 'var(--color-success)' : level > 25 ? 'var(--color-warning)' : 'var(--color-danger)';
  return (
    <div
      style={{
        width: '100%',
        height: '6px',
        borderRadius: '3px',
        backgroundColor: 'rgba(255,255,255,0.06)',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          width: `${Math.min(100, Math.max(0, level))}%`,
          height: '100%',
          borderRadius: '3px',
          backgroundColor: color,
          transition: 'width 0.6s ease, background-color 0.3s ease',
        }}
      />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export const DeviceCard: React.FC<DeviceCardProps> = ({
  id,
  name,
  location,
  status,
  battery,
  lastPing,
  model,
  firmwareVersion = 'v2.4.1',
  encryptionEnabled = true,
  onManage,
}) => {
  return (
    <div
      className="glass-panel"
      style={{
        padding: '24px',
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
        transition: 'transform 0.2s ease, box-shadow 0.2s ease',
        cursor: 'default',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 8px 32px rgba(0,0,0,0.35)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = 'none';
      }}
    >
      {/* Header row */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          {/* Icon */}
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background:
                status === 'ACTIVE'
                  ? 'rgba(201,168,76,0.1)'
                  : status === 'MAINTENANCE'
                  ? 'rgba(243,156,18,0.1)'
                  : 'rgba(231,76,60,0.1)',
              color:
                status === 'ACTIVE'
                  ? '#C9A84C'
                  : status === 'MAINTENANCE'
                  ? '#F39C12'
                  : '#E74C3C',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              flexShrink: 0,
            }}
          >
            <Network size={20} />
          </div>

          {/* Name + ID */}
          <div style={{ minWidth: 0 }}>
            <h4
              style={{
                fontSize: '15px',
                fontWeight: 600,
                color: '#FFFFFF',
                marginBottom: '2px',
                whiteSpace: 'nowrap',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {name}
            </h4>
            <span
              style={{
                fontSize: '11px',
                color: '#808098',
                fontFamily: 'monospace',
                letterSpacing: '0.3px',
              }}
            >
              {id}
            </span>
          </div>
        </div>

        {/* Status + Actions */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <StatusIndicator status={status} />
          {onManage && (
            <button
              onClick={() => onManage(id)}
              title="Manage device"
              style={{
                background: 'none',
                border: 'none',
                color: '#808098',
                cursor: 'pointer',
                padding: '4px',
                borderRadius: '4px',
                transition: 'color 0.2s',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.color = '#C9A84C')}
              onMouseLeave={(e) => (e.currentTarget.style.color = '#808098')}
            >
              <MoreVertical size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Location */}
      <p
        style={{
          fontSize: '12px',
          color: '#9090A0',
          lineHeight: 1.5,
          margin: 0,
        }}
      >
        📍 {location}
      </p>

      {/* Divider */}
      <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)' }} />

      {/* Battery section */}
      <div>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '8px',
          }}
        >
          <span
            style={{
              fontSize: '12px',
              color: '#9090A0',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            <Battery size={14} /> Battery
          </span>
          <span
            style={{
              fontSize: '13px',
              fontWeight: 600,
              fontFamily: 'monospace',
              color:
                battery > 60
                  ? 'var(--color-success)'
                  : battery > 25
                  ? 'var(--color-warning)'
                  : 'var(--color-danger)',
            }}
          >
            {battery}%
          </span>
        </div>
        <BatteryBar level={battery} />
      </div>

      {/* Details rows */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '10px',
          fontSize: '13px',
        }}
      >
        {/* Ping */}
        <InfoRow icon={<Wifi size={14} />} label="Last Ping" value={lastPing} />

        {/* AI Model */}
        <InfoRow
          icon={<Heart size={14} />}
          label="AI Model"
          value={model}
          valueStyle={{ color: '#C9A84C', fontFamily: 'monospace', fontWeight: 600 }}
        />

        {/* Firmware */}
        <InfoRow
          icon={<Settings size={14} />}
          label="Firmware"
          value={firmwareVersion}
          valueStyle={{ fontFamily: 'monospace' }}
        />

        {/* Encryption */}
        <InfoRow
          icon={<ShieldCheck size={14} />}
          label="Encryption"
          value={
            <span
              className={`${styles.badge} ${
                encryptionEnabled ? styles.badgeSuccess : styles.badgeDanger
              }`}
            >
              {encryptionEnabled ? 'ACTIVE' : 'DISABLED'}
            </span>
          }
        />
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/*  Info Row                                                          */
/* ------------------------------------------------------------------ */

function InfoRow({
  icon,
  label,
  value,
  valueStyle,
}: {
  icon: React.ReactNode;
  label: string;
  value: React.ReactNode;
  valueStyle?: React.CSSProperties;
}) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
      <span
        style={{
          color: '#9090A0',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        {icon} {label}:
      </span>
      <span style={{ color: '#FFFFFF', fontWeight: 500, ...valueStyle }}>
        {value}
      </span>
    </div>
  );
}

export default DeviceCard;
