// src/app/page.tsx
'use client';

import React, { useState } from 'react';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { MetricCard } from '../components/MetricCard';
import { VerificationChart } from '../components/VerificationChart';
import { SpoofPieChart } from '../components/SpoofPieChart';
import { HourlyChart } from '../components/HourlyChart';
import { StatusIndicator } from '../components/StatusIndicator';
import { useAnalytics } from '../hooks/useAnalytics';
import { Users, ShieldAlert, Cpu, Activity, Play } from 'lucide-react';
import styles from '../styles/dashboard.module.css';
import componentsStyles from '../styles/components.module.css';

// Import sub-pages directly for clean navigation routing in a single-page view structure
import { EmployeesPage } from './employees/page';
import { VerificationsPage } from './verifications/page';
import { DevicesPage } from './devices/page';
import { AnalyticsPage } from './analytics/page';
import { SettingsPage } from './settings/page';
import { LoginPage } from './login/page';

export default function Home() {
  const [activePage, setActivePage] = useState('dashboard');
  const [isLoggedIn, setIsLoggedIn] = useState(true); // default true for simple demonstration
  const { metrics, chartData, simulateLiveVerification } = useAnalytics();

  // Pre-seed some logs for initial rendering
  const [logs, setLogs] = useState([
    { id: 'log_001', employee_id: 'NHAI-EMP-501', name: 'Rajesh Kumar Singh', confidence: 0.912, liveness: 'PASS', risk: 'LOW', result: 'SUCCESS', time: '12:00:15' },
    { id: 'log_002', employee_id: 'NHAI-EMP-782', name: 'Priyanka Sharma', confidence: 0.884, liveness: 'PASS', risk: 'LOW', result: 'SUCCESS', time: '11:45:30' },
    { id: 'log_003', employee_id: 'NHAI-EMP-304', name: 'Amit Chaudhury', confidence: 0.988, liveness: 'PASS', risk: 'LOW', result: 'SUCCESS', time: '11:15:10' },
    { id: 'log_004', employee_id: 'NHAI-EMP-501', name: 'Spoof Attempt', confidence: 0.781, liveness: 'FAIL', risk: 'HIGH', result: 'SPOOF_DETECTED', time: '10:30:22' },
  ]);

  if (!isLoggedIn) {
    return <LoginPage onLoginSuccess={() => setIsLoggedIn(true)} />;
  }

  // Trigger simulated offline-to-online edge sync (The ultimate wow factor for presentations)
  const triggerSimulation = () => {
    // Generate new mock verification log
    const randomResults = ['SUCCESS', 'SPOOF_DETECTED', 'FAILED'];
    const selectedRes = randomResults[Math.floor(Math.random() * randomResults.length)];
    
    let simulatedLog = {
      id: `log_sim_${Date.now()}`,
      employee_id: selectedRes === 'SPOOF_DETECTED' ? 'UNKNOWN' : `NHAI-EMP-${Math.floor(100 + Math.random() * 800)}`,
      name: selectedRes === 'SPOOF_DETECTED' ? 'Spoof Attempt' : (selectedRes === 'FAILED' ? 'Access Denied' : 'Karan Johar'),
      confidence: selectedRes === 'SUCCESS' ? parseFloat((0.85 + Math.random() * 0.14).toFixed(3)) : parseFloat((0.2 + Math.random() * 0.4).toFixed(3)),
      liveness: selectedRes === 'SUCCESS' ? 'PASS' : 'FAIL',
      risk: selectedRes === 'SUCCESS' ? 'LOW' : (selectedRes === 'FAILED' ? 'MEDIUM' : 'HIGH'),
      result: selectedRes as 'SUCCESS' | 'FAILED' | 'SPOOF_DETECTED',
      time: new Date().toLocaleTimeString()
    };

    // Update charts and headers
    simulateLiveVerification({ result: simulatedLog.result });
    
    // Add to table
    setLogs((prev) => [simulatedLog, ...prev].slice(0, 10));
  };

  return (
    <div className={styles.container}>
      <Sidebar activePage={activePage} setActivePage={setActivePage} />
      
      <main className={styles.mainContent}>
        <Header />

        {/* Content routing wrapper */}
        {activePage === 'dashboard' && (
          <div className={styles.pageContainer}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
              <div>
                <h1 className={styles.headerTitle}>System Status Overview</h1>
                <p className={styles.headerSubtitle}>Real-time monitoring panel for edge highway authentication nodes.</p>
              </div>
              
              {/* Sync Sim Engine Button */}
              <button 
                onClick={triggerSimulation}
                className="btn-gold pulse-glow-element"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '12px 24px' }}
              >
                <Play size={16} />
                <span>Simulate Edge Node Sync</span>
              </button>
            </div>

            {/* Metrics cards grid */}
            <div className={styles.metricsGrid}>
              <MetricCard label="Registered Employees" value={metrics.totalUsers} trend="+3.4% this week" isUp={true} icon={Users} />
              <MetricCard label="Total Verifications" value={metrics.totalLogs} trend="+12.2% vs yesterday" isUp={true} icon={Activity} />
              <MetricCard label="Threats Intercepted" value={metrics.totalSpoofs} trend="-8.4% vs last week" isUp={false} icon={ShieldAlert} />
              <MetricCard label="Core Success Rate" value={`${metrics.successRate}%`} trend="Steady high perf" isUp={true} icon={Cpu} />
            </div>

            {/* Visual analytics grid */}
            <div className={styles.chartsGrid}>
              <div className={`glass-panel ${styles.chartContainer}`}>
                <div className={styles.chartHeader}>
                  <span className={styles.chartTitle}>Authentication Trends (Weekly volume)</span>
                  <div className={styles.chartLegend}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#C9A84C' }} />
                      <span style={{ fontSize: '11px', color: '#9090A0' }}>Attempts</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#2ECC71' }} />
                      <span style={{ fontSize: '11px', color: '#9090A0' }}>Success Matches</span>
                    </div>
                  </div>
                </div>
                <VerificationChart data={chartData} />
              </div>

              <div className={`glass-panel ${styles.chartContainer}`}>
                <span className={styles.chartTitle} style={{ display: 'block', marginBottom: '20px' }}>Anti-Spoof Metrics</span>
                <SpoofPieChart />
              </div>
            </div>

            {/* Grid for secondary analytics / activity */}
            <div className={styles.chartsGrid}>
              <div className={`glass-panel ${styles.chartContainer}`}>
                <span className={styles.chartTitle} style={{ display: 'block', marginBottom: '20px' }}>Hourly Traffic load</span>
                <HourlyChart />
              </div>

              <div className={`glass-panel ${styles.chartContainer}`} style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '24px' }}>
                <span style={{ fontSize: '14px', fontWeight: 600, color: '#C9A84C', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '1px' }}>Engine Diagnostics</span>
                <h3 style={{ fontSize: '20px', fontWeight: 700, color: '#FFFFFF', marginBottom: '12px' }}>NHAI Infrastructure Safe</h3>
                <p style={{ fontSize: '13px', color: '#9090A0', lineHeight: 1.6, marginBottom: '20px' }}>
                  All 12 biometric edge nodes are working correctly. Quantized models loaded, encryption logs secure, latency average sitting at 340ms.
                </p>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <span className={`${componentsStyles.badge} ${componentsStyles.badgeSuccess}`}>SQLite OK</span>
                  <span className={`${componentsStyles.badge} ${componentsStyles.badgeSuccess}`}>TFLite OK</span>
                  <span className={`${componentsStyles.badge} ${componentsStyles.badgeSuccess}`}>AES-256 OK</span>
                </div>
              </div>
            </div>

            {/* Table of recent activities */}
            <div className={styles.activitySection}>
              <div className={styles.sectionHeader}>
                <h2 className={styles.sectionTitle}>Live Node Sync stream</h2>
                <span className={`${componentsStyles.badge} ${componentsStyles.badgeSuccess}`}>Live updating</span>
              </div>

              <div className={`glass-panel ${componentsStyles.tableContainer}`}>
                <table className={componentsStyles.table}>
                  <thead>
                    <tr>
                      <th className={componentsStyles.th}>Transaction ID</th>
                      <th className={componentsStyles.th}>Employee ID</th>
                      <th className={componentsStyles.th}>Name</th>
                      <th className={componentsStyles.th}>Confidence</th>
                      <th className={componentsStyles.th}>Liveness</th>
                      <th className={componentsStyles.th}>Result</th>
                      <th className={componentsStyles.th}>Time Ingested</th>
                    </tr>
                  </thead>
                  <tbody>
                    {logs.map((log) => (
                      <tr key={log.id} className={componentsStyles.tr}>
                        <td className={componentsStyles.td} style={{ fontFamily: 'monospace', color: '#C9A84C' }}>{log.id}</td>
                        <td className={componentsStyles.td} style={{ fontWeight: 600 }}>{log.employee_id}</td>
                        <td className={componentsStyles.td}>{log.name}</td>
                        <td className={componentsStyles.td} style={{ fontFamily: 'monospace' }}>{(log.confidence * 100).toFixed(1)}%</td>
                        <td className={componentsStyles.td}>
                          <span className={`${componentsStyles.badge} ${log.liveness === 'PASS' ? componentsStyles.badgeSuccess : componentsStyles.badgeDanger}`}>
                            {log.liveness}
                          </span>
                        </td>
                        <td className={componentsStyles.td}>
                          <StatusIndicator status={log.result} />
                        </td>
                        <td className={componentsStyles.td} style={{ color: '#9090A0' }}>{log.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Content routing rendering for other screens */}
        {activePage === 'employees' && <EmployeesPage />}
        {activePage === 'verifications' && <VerificationsPage />}
        {activePage === 'devices' && <DevicesPage />}
        {activePage === 'analytics' && <AnalyticsPage />}
        {activePage === 'settings' && <SettingsPage />}
      </main>
    </div>
  );
}
