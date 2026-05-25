// src/components/VerificationChart.tsx
'use client';

import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { DailyAnalytics } from '../types';

interface VerificationChartProps {
  data: DailyAnalytics[];
}

export const VerificationChart: React.FC<VerificationChartProps> = ({ data }) => {
  return (
    <div style={{ width: '100%', height: 300 }}>
      <ResponsiveContainer>
        <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#C9A84C" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#C9A84C" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorSuccess" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#2ECC71" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#2ECC71" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
          <XAxis 
            dataKey="date" 
            stroke="#9090A0" 
            fontSize={11}
            tickLine={false} 
          />
          <YAxis 
            stroke="#9090A0" 
            fontSize={11}
            tickLine={false}
            axisLine={false}
          />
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
          <Area 
            type="monotone" 
            dataKey="total_verifications" 
            stroke="#C9A84C" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorTotal)" 
            name="Total Operations"
          />
          <Area 
            type="monotone" 
            dataKey="successful_verifications" 
            stroke="#2ECC71" 
            strokeWidth={2}
            fillOpacity={1} 
            fill="url(#colorSuccess)" 
            name="Success Matches"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};
