-- supabase/migrations/003_create_functions.sql
-- Realtime analytics triggers and statistical aggregation functions

-- Create function to update daily statistics
CREATE OR REPLACE FUNCTION public.sync_daily_analytics()
RETURNS TRIGGER AS $$
DECLARE
    target_date DATE;
    is_success INTEGER := 0;
    is_failed INTEGER := 0;
    is_spoof INTEGER := 0;
BEGIN
    -- Determine target date from log timestamp or spoof attempt timestamp
    IF TG_TABLE_NAME = 'verification_logs' THEN
        target_date := NEW.timestamp::DATE;
        IF NEW.result = 'SUCCESS' THEN
            is_success := 1;
        ELSIF NEW.result = 'FAILED' THEN
            is_failed := 1;
        ELSIF NEW.result = 'SPOOF_DETECTED' THEN
            is_spoof := 1;
        END IF;
    ELSIF TG_TABLE_NAME = 'spoof_attempts' THEN
        target_date := NEW.attempted_at::DATE;
        is_spoof := 1;
    END IF;

    -- Upsert daily record
    INSERT INTO public.analytics_daily (
        date,
        total_verifications,
        successful_verifications,
        failed_verifications,
        spoof_attempts,
        active_devices,
        updated_at
    )
    VALUES (
        target_date,
        is_success + is_failed + is_spoof,
        is_success,
        is_failed,
        is_spoof,
        (SELECT COUNT(DISTINCT device_id) FROM public.verification_logs WHERE timestamp::DATE = target_date),
        now()
    )
    ON CONFLICT (date) DO UPDATE
    SET 
        total_verifications = public.analytics_daily.total_verifications + EXCLUDED.total_verifications,
        successful_verifications = public.analytics_daily.successful_verifications + EXCLUDED.successful_verifications,
        failed_verifications = public.analytics_daily.failed_verifications + EXCLUDED.failed_verifications,
        spoof_attempts = public.analytics_daily.spoof_attempts + EXCLUDED.spoof_attempts,
        active_devices = (SELECT COUNT(DISTINCT device_id) FROM public.verification_logs WHERE timestamp::DATE = target_date),
        updated_at = now();

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Bind trigger to verification_logs
CREATE OR REPLACE TRIGGER trigger_sync_logs_analytics
AFTER INSERT ON public.verification_logs
FOR EACH ROW
EXECUTE FUNCTION public.sync_daily_analytics();

-- Bind trigger to spoof_attempts
CREATE OR REPLACE TRIGGER trigger_sync_spoofs_analytics
AFTER INSERT ON public.spoof_attempts
FOR EACH ROW
EXECUTE FUNCTION public.sync_daily_analytics();

-- Function to obtain total systems metrics summary (used by API/Dashboard)
CREATE OR REPLACE FUNCTION public.get_system_metrics()
RETURNS TABLE (
    total_users BIGINT,
    total_devices BIGINT,
    total_logs BIGINT,
    total_spoofs BIGINT,
    success_rate REAL
) AS $$
DECLARE
    v_users BIGINT;
    v_devices BIGINT;
    v_logs BIGINT;
    v_spoofs BIGINT;
    v_success BIGINT;
    v_rate REAL;
BEGIN
    SELECT COUNT(*) INTO v_users FROM public.users;
    SELECT COUNT(*) INTO v_devices FROM public.devices;
    SELECT COUNT(*) INTO v_logs FROM public.verification_logs;
    SELECT COUNT(*) INTO v_spoofs FROM public.spoof_attempts;
    
    SELECT COUNT(*) INTO v_success 
    FROM public.verification_logs 
    WHERE result = 'SUCCESS';

    IF v_logs > 0 THEN
        v_rate := (v_success::REAL / v_logs::REAL) * 100.0;
    ELSE
        v_rate := 100.0;
    END IF;

    RETURN QUERY SELECT v_users, v_devices, v_logs, v_spoofs, v_rate;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
