// src/app/verifications/page.tsx
'use client';

import React, { useState } from 'react';
import { Search, Download, Filter } from 'lucide-react';
import { StatusIndicator } from '../../components/StatusIndicator';
import styles from '../../styles/dashboard.module.css';
import componentsStyles from '../../styles/components.module.css';

const INITIAL_LOGS = [
  { id: 'log_001', employee_id: 'NHAI-EMP-501', name: 'Rajesh Kumar Singh', confidence: 0.912, liveness: 'PASS', risk: 'LOW', result: 'SUCCESS', date: '2026-05-25', time: '12:00:15', device: 'NHAI-EDGE-091A' },
  { id: 'log_002', employee_id: 'NHAI-EMP-782', name: 'Priyanka Sharma', confidence: 0.884, liveness: 'PASS', risk: 'LOW', result: 'SUCCESS', date: '2026-05-25', time: '11:45:30', device: 'NHAI-EDGE-091A' },
  { id: 'log_003', employee_id: 'NHAI-EMP-304', name: 'Amit Chaudhury', confidence: 0.988, liveness: 'PASS', risk: 'LOW', result: 'SUCCESS', date: '2026-05-25', time: '11:15:10', device: 'NHAI-EDGE-091A' },
  { id: 'log_004', employee_id: 'NHAI-EMP-501', name: 'Spoof Attempt', confidence: 0.781, liveness: 'FAIL', risk: 'HIGH', result: 'SPOOF_DETECTED', date: '2026-05-25', time: '10:30:22', device: 'NHAI-EDGE-091A' },
  { id: 'log_005', employee_id: 'NHAI-EMP-209', name: 'Sanjay Dutt', confidence: 0.354, liveness: 'PASS', risk: 'LOW', result: 'FAILED', date: '2026-05-24', time: '18:10:44', device: 'NHAI-EDGE-092B' },
  { id: 'log_006', employee_id: 'NHAI-EMP-102', name: 'Megha Nair', confidence: 0.945, liveness: 'PASS', risk: 'LOW', result: 'SUCCESS', date: '2026-05-24', time: '15:20:12', device: 'NHAI-EDGE-092B' },
  { id: 'log_007', employee_id: 'NHAI-EMP-403', name: 'Rohan Gupta', confidence: 0.899, liveness: 'PASS', risk: 'LOW', result: 'SUCCESS', date: '2026-05-24', time: '09:40:02', device: 'NHAI-EDGE-091A' },
  { id: 'log_008', employee_id: 'UNKNOWN', name: 'Video Spoof', confidence: 0.822, liveness: 'FAIL', risk: 'HIGH', result: 'SPOOF_DETECTED', date: '2026-05-23', time: '16:05:40', device: 'NHAI-EDGE-091A' },
];

export const VerificationsPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const filteredLogs = INITIAL_LOGS.filter((log) => {
    const matchesSearch =
      log.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.employee_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.id.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus =
      statusFilter === 'ALL' ||
      (statusFilter === 'SUCCESS' && log.result === 'SUCCESS') ||
      (statusFilter === 'FAILED' && log.result === 'FAILED') ||
      (statusFilter === 'SPOOF' && log.result === 'SPOOF_DETECTED');

    return matchesSearch && matchesStatus;
  });

  const handleExportCSV = () => {
    const headers = ['Transaction ID', 'Employee ID', 'Name', 'Confidence', 'Liveness', 'Risk', 'Result', 'Device', 'Date', 'Time'];
    const csvContent = [
      headers.join(','),
      ...filteredLogs.map(log => 
        [log.id, log.employee_id, log.name, log.confidence, log.liveness, log.risk, log.result, log.device, log.date, log.time].join(',')
      )
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `verification_logs.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={styles.pageContainer}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
        <div>
          <h1 className={styles.headerTitle}>Verification Transactions Database</h1>
          <p className={styles.headerSubtitle}>Complete history of facial validations executed across toll stations.</p>
        </div>
        
        <button className="btn-outline" onClick={handleExportCSV} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Download size={16} />
          <span>Export logs CSV</span>
        </button>
      </div>

      {/* Toolbar Search / Filter */}
      <div className={styles.toolbar}>
        <div className={styles.searchWrapper}>
          <Search size={16} color="#9090A0" style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }} />
          <input
            type="text"
            placeholder="Search by Employee ID, Name, or Transaction..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className={styles.searchInput}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
          <Filter size={16} color="#9090A0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className={styles.filterSelect}
          >
            <option value="ALL">All Outcomes</option>
            <option value="SUCCESS">Success Matches</option>
            <option value="FAILED">Failed Matches</option>
            <option value="SPOOF">Spoof Interventions</option>
          </select>
        </div>
      </div>

      {/* Logs Table */}
      <div className={`glass-panel ${componentsStyles.tableContainer}`}>
        <table className={componentsStyles.table}>
          <thead>
            <tr>
              <th className={componentsStyles.th}>Transaction ID</th>
              <th className={componentsStyles.th}>Employee ID</th>
              <th className={componentsStyles.th}>Full Name</th>
              <th className={componentsStyles.th}>Confidence</th>
              <th className={componentsStyles.th}>Liveness Check</th>
              <th className={componentsStyles.th}>Outcome Status</th>
              <th className={componentsStyles.th}>Terminal ID</th>
              <th className={componentsStyles.th}>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {filteredLogs.map((log) => (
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
                <td className={componentsStyles.td} style={{ fontFamily: 'monospace' }}>{log.device}</td>
                <td className={componentsStyles.td} style={{ color: '#9090A0' }}>{log.date} {log.time}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default VerificationsPage;
