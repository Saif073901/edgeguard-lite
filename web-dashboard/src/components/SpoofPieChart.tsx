// src/components/SpoofPieChart.tsx
'use client';

import React from 'react';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { name: 'Photo Attack', value: 24, color: '#E74C3C' },
  { name: 'Video Replay', value: 12, color: '#F39C12' },
  { name: 'Reprojection', value: 6, color: '#9B59B6' },
];

export const SpoofPieChart: React.FC = () => {
  return (
    <div style={{ width: '100%', height: 200 }}>
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={60}
            outerRadius={80}
            paddingAngle={5}
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: '#12121A',
              borderColor: 'rgba(255,255,255,0.05)',
              borderRadius: '8px',
              color: '#FFFFFF',
              fontFamily: 'Inter, sans-serif',
              fontSize: '12px'
            }}
          />
        </PieChart>
      </ResponsiveContainer>
      
      <div style={{ display: 'flex', justifyContent: 'center', gap: '15px', marginTop: '10px' }}>
        {data.map((entry, index) => (
          <div key={index} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: entry.color }} />
            <span style={{ fontSize: '11px', color: '#9090A0' }}>{entry.name} ({entry.value})</span>
          </div>
        ))}
      </div>
    </div>
  );
};
