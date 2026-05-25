// src/components/StatusIndicator.tsx
'use client';

import React from 'react';

interface StatusIndicatorProps {
  status: 'ACTIVE' | 'INACTIVE' | 'MAINTENANCE' | 'SUCCESS' | 'FAILED' | 'SPOOF_DETECTED';
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({ status }) => {
  const getColor = () => {
    switch (status) {
      case 'ACTIVE':
      case 'SUCCESS':
        return '#2ECC71'; // Green
      case 'MAINTENANCE':
      case 'FAILED':
        return '#F39C12'; // Orange
      case 'INACTIVE':
      case 'SPOOF_DETECTED':
        return '#E74C3C'; // Red
      default:
        return '#606070';
    }
  };

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
      <span
        style={{
          width: '8px',
          height: '8px',
          backgroundColor: getColor(),
          borderRadius: '50%',
          boxShadow: `0 0 8px ${getColor()}`,
          display: 'inline-block',
        }}
      />
      <span style={{ fontSize: '13px', fontWeight: 500, color: '#FFFFFF' }}>{status}</span>
    </div>
  );
};
