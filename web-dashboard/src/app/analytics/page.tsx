// src/app/analytics/page.tsx
'use client';

import React from 'react';
import { BarChart3, TrendingUp, ShieldAlert, Zap } from 'lucide-react';
import { VerificationChart } from '../../components/VerificationChart';
import { SpoofPieChart } from '../../components/SpoofPieChart';
import { HourlyChart } from '../../components/HourlyChart';
import { useAnalytics } from '../../hooks/useAnalytics';
import styles from '../../styles/dashboard.module.css';

export const AnalyticsPage: React.FC = () => {
  const { chartData } = useAnalytics();

  return (
    <div className={styles.pageContainer}>
      <h1 className={styles.headerTitle}>Analytics Command Hub</h1>
      <p className={styles.headerSubtitle}>Evaluate network-wide authentication trends, anomaly volumes, and system latencies.</p>

      {/* Analytics KPI grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '20px', marginBottom: '30px' }}>
        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ color: '#C9A84C', backgroundColor: 'rgba(201,168,76,0.1)', padding: '12px', borderRadius: '8px' }}>
            <TrendingUp size={20} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: '#9090A0' }}>Average Matching Confidence</span>
            <h4 style={{ fontSize: '20px', fontWeight: 700, color: '#FFFFFF', marginTop: '4px' }}>94.8%</h4>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ color: '#2ECC71', backgroundColor: 'rgba(46,204,113,0.1)', padding: '12px', borderRadius: '8px' }}>
            <Zap size={20} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: '#9090A0' }}>Average Inference Latency</span>
            <h4 style={{ fontSize: '20px', fontWeight: 700, color: '#FFFFFF', marginTop: '4px' }}>12.4 ms</h4>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '20px', display: 'flex', alignItems: 'center', gap: '16px' }}>
          <div style={{ color: '#E74C3C', backgroundColor: 'rgba(231,76,60,0.1)', padding: '12px', borderRadius: '8px' }}>
            <ShieldAlert size={20} />
          </div>
          <div>
            <span style={{ fontSize: '12px', color: '#9090A0' }}>Total Blocked Spoofs</span>
            <h4 style={{ fontSize: '20px', fontWeight: 700, color: '#FFFFFF', marginTop: '4px' }}>42 Attempts</h4>
          </div>
        </div>
      </div>

      {/* Main visual sections */}
      <div className={styles.chartsGrid} style={{ marginBottom: '30px' }}>
        <div className={`glass-panel ${styles.chartContainer}`}>
          <span className={styles.chartTitle} style={{ display: 'block', marginBottom: '20px' }}>Operational Throughput Analysis</span>
          <VerificationChart data={chartData} />
        </div>

        <div className={`glass-panel ${styles.chartContainer}`}>
          <span className={styles.chartTitle} style={{ display: 'block', marginBottom: '20px' }}>Threat Attack Channels</span>
          <SpoofPieChart />
        </div>
      </div>

      <div className="glass-panel" style={{ padding: '24px' }}>
        <span className={styles.chartTitle} style={{ display: 'block', marginBottom: '20px' }}>Toll Booth Traffic Peaks (Hourly Loads)</span>
        <HourlyChart />
      </div>
    </div>
  );
};

export default AnalyticsPage;
