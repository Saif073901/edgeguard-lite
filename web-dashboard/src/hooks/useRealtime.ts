// src/hooks/useRealtime.ts
import { useEffect, useState } from 'react';
import { supabase, hasValidCredentials } from '../lib/supabase';
import { VerificationLog } from '../types';

export const useRealtimeLogs = (initialLogs: VerificationLog[] = []) => {
  const [logs, setLogs] = useState<VerificationLog[]>(initialLogs);

  useEffect(() => {
    if (!hasValidCredentials()) {
      console.warn("Supabase credentials not configured. Realtime disabled.");
      return;
    }

    // Subscribe to Postgres changes on verification_logs table
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'verification_logs',
        },
        (payload) => {
          const newLog = payload.new as VerificationLog;
          setLogs((prev) => [newLog, ...prev].slice(0, 100)); // Keep last 100 logs
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  return { logs, setLogs };
};
