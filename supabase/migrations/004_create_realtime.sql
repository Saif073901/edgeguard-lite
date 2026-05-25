-- supabase/migrations/004_create_realtime.sql
-- Realtime sync subscription settings

-- Create publication for dashboard streaming
-- If the publication doesn't exist, create it. Otherwise, add tables to it.
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime'
    ) THEN
        CREATE PUBLICATION supabase_realtime;
    END IF;
END $$;

-- Enable Realtime for key operational tables
ALTER PUBLICATION supabase_realtime ADD TABLE public.verification_logs;
ALTER PUBLICATION supabase_realtime ADD TABLE public.spoof_attempts;
ALTER PUBLICATION supabase_realtime ADD TABLE public.devices;
ALTER PUBLICATION supabase_realtime ADD TABLE public.analytics_daily;

-- Adjust tables replication identity to FULL to send complete row on updates
ALTER TABLE public.verification_logs REPLICA IDENTITY FULL;
ALTER TABLE public.spoof_attempts REPLICA IDENTITY FULL;
ALTER TABLE public.devices REPLICA IDENTITY FULL;
ALTER TABLE public.analytics_daily REPLICA IDENTITY FULL;
