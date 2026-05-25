// src/hooks/useAnalytics.ts
import { useState, useEffect } from 'react';
import { VerificationLog, SystemMetrics, DailyAnalytics } from '../types';

// Mock data generator for initial load and offline demonstration
const MOCK_METRICS: SystemMetrics = {
  totalUsers: 148,
  totalDevices: 12,
  totalLogs: 1840,
  totalSpoofs: 42,
  successRate: 97.4
};

const MOCK_WEEKLY_ANALYTICS: DailyAnalytics[] = [
  { date: '05-19', total_verifications: 240, successful_verifications: 236, failed_verifications: 2, spoof_attempts: 2, active_devices: 10, updated_at: '' },
  { date: '05-20', total_verifications: 280, successful_verifications: 272, failed_verifications: 4, spoof_attempts: 4, active_devices: 10, updated_at: '' },
  { date: '05-21', total_verifications: 310, successful_verifications: 304, failed_verifications: 3, spoof_attempts: 3, active_devices: 12, updated_at: '' },
  { date: '05-22', total_verifications: 290, successful_verifications: 282, failed_verifications: 5, spoof_attempts: 3, active_devices: 11, updated_at: '' },
  { date: '05-23', total_verifications: 340, successful_verifications: 331, failed_verifications: 4, spoof_attempts: 5, active_devices: 12, updated_at: '' },
  { date: '05-24', total_verifications: 380, successful_verifications: 368, failed_verifications: 6, spoof_attempts: 6, active_devices: 12, updated_at: '' },
  { date: '05-25', total_verifications: 410, successful_verifications: 397, failed_verifications: 5, spoof_attempts: 8, active_devices: 12, updated_at: '' },
];

export const useAnalytics = () => {
  const [metrics, setMetrics] = useState<SystemMetrics>(MOCK_METRICS);
  const [chartData, setChartData] = useState<DailyAnalytics[]>(MOCK_WEEKLY_ANALYTICS);
  const [loading, setLoading] = useState(false);

  // Function to simulate real-time incremental traffic for presentation wow-factor
  const simulateLiveVerification = (log: Partial<VerificationLog>) => {
    setMetrics((prev) => {
      const isSuccess = log.result === 'SUCCESS';
      const isSpoof = log.result === 'SPOOF_DETECTED';
      const isFailed = log.result === 'FAILED';
      
      const newLogs = prev.totalLogs + 1;
      const newSpoofs = prev.totalSpoofs + (isSpoof ? 1 : 0);
      const newSuccess = Math.round(prev.totalLogs * (prev.successRate / 100)) + (isSuccess ? 1 : 0);
      
      return {
        totalUsers: prev.totalUsers + (log.user_id ? 1 : 0),
        totalDevices: prev.totalDevices,
        totalLogs: newLogs,
        totalSpoofs: newSpoofs,
        successRate: parseFloat(((newSuccess / newLogs) * 100).toFixed(1))
      };
    });

    // Update today's analytics metrics
    setChartData((prev) => {
      const copy = [...prev];
      const todayIdx = copy.length - 1;
      if (todayIdx >= 0) {
        const isSuccess = log.result === 'SUCCESS';
        const isSpoof = log.result === 'SPOOF_DETECTED';
        const isFailed = log.result === 'FAILED';

        copy[todayIdx] = {
          ...copy[todayIdx],
          total_verifications: copy[todayIdx].total_verifications + 1,
          successful_verifications: copy[todayIdx].successful_verifications + (isSuccess ? 1 : 0),
          failed_verifications: copy[todayIdx].failed_verifications + (isFailed ? 1 : 0),
          spoof_attempts: copy[todayIdx].spoof_attempts + (isSpoof ? 1 : 0)
        };
      }
      return copy;
    });
  };

  return { metrics, chartData, loading, simulateLiveVerification };
};
