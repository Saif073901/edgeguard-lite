// src/components/MetricCard.tsx
'use client';

import React from 'react';
import { ArrowUpRight, ArrowDownRight, LucideIcon } from 'lucide-react';
import styles from '../styles/components.module.css';

interface MetricCardProps {
  label: string;
  value: string | number;
  trend: string;
  isUp: boolean;
  icon: LucideIcon;
}

export const MetricCard: React.FC<MetricCardProps> = ({ label, value, trend, isUp, icon: Icon }) => {
  return (
    <div className={`glass-panel ${styles.metricCard}`}>
      <div className={styles.metricInfo}>
        <span className={styles.metricLabel}>{label}</span>
        <span className={styles.metricValue}>{value}</span>
        <span className={`${styles.metricTrend} ${isUp ? styles.trendUp : styles.trendDown}`}>
          {isUp ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
          <span>{trend}</span>
        </span>
      </div>
      <div className={styles.metricIcon}>
        <Icon size={22} />
      </div>
    </div>
  );
};
