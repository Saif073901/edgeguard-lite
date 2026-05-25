// src/components/HourlyChart.tsx
'use client';

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const data = [
  { hour: '08:00', load: 120 },
  { hour: '10:00', load: 240 },
  { hour: '12:00', load: 190 },
  { hour: '14:00', load: 150 },
  { hour: '16:00', load: 290 },
  { hour: '18:00', load: 380 },
  { hour: '20:00', load: 210 },
];

export const HourlyChart: React.FC = () => {
  return (
    <div style={{ width: '100%', height: 200 }}>
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis dataKey="hour" stroke="#9090A0" fontSize={10} tickLine={false} />
          <YAxis stroke="#9090A0" fontSize={10} tickLine={false} axisLine={false} />
          <Tooltip
            contentStyle={{
              backgroundColor: '#12121A',
              borderColor: 'rgba(255,255,255,0.05)',
              borderRadius: '8px',
              color: '#FFFFFF',
              fontFamily: 'Inter, sans-serif',
              fontSize: '11px'
            }}
          />
          <Bar dataKey="load" fill="#C9A84C" radius={[4, 4, 0, 0]} name="Transactions" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};
