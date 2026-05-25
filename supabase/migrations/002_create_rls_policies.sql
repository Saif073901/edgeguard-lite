-- supabase/migrations/002_create_rls_policies.sql
-- Security configuration: Row Level Security (RLS)

-- Enable RLS on all tables
ALTER TABLE public.devices ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.verification_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.spoof_attempts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_daily ENABLE ROW LEVEL SECURITY;

-- 1. Create a policy to allow read/write to Authenticated Admin Dashboard users for all tables
CREATE POLICY "Admins have full access to devices"
ON public.devices FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Admins have full access to users"
ON public.users FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Admins have full access to verification_logs"
ON public.verification_logs FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Admins have full access to spoof_attempts"
ON public.spoof_attempts FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

CREATE POLICY "Admins have full access to analytics_daily"
ON public.analytics_daily FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- 2. Create a policy to allow Anonymous/Edge Device APIs to insert logs and read config
-- (Using Service Role or Client Anon Key tied to device API keys)

CREATE POLICY "Edge devices can view devices status"
ON public.devices FOR SELECT
TO anon
USING (status = 'ACTIVE');

CREATE POLICY "Edge devices can sync user directories"
ON public.users FOR SELECT
TO anon
USING (true);

CREATE POLICY "Edge devices can upload new enrollments"
ON public.users FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Edge devices can submit verification logs"
ON public.verification_logs FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Edge devices can submit spoof alerts"
ON public.spoof_attempts FOR INSERT
TO anon
WITH CHECK (true);

-- Allow reading daily metrics anonymously for dashboard overview landing screens if necessary
CREATE POLICY "Enable read access for daily metrics to everyone"
ON public.analytics_daily FOR SELECT
TO anon, authenticated
USING (true);

-- 3. Additional policies for edge device sync operations (INSERT/UPDATE via upsert)

CREATE POLICY "Edge devices can register themselves"
ON public.devices FOR INSERT
TO anon
WITH CHECK (true);

CREATE POLICY "Edge devices can update their status"
ON public.devices FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);

CREATE POLICY "Edge devices can update user records"
ON public.users FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);

CREATE POLICY "Edge devices can update verification logs"
ON public.verification_logs FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);

CREATE POLICY "Edge devices can update spoof attempts"
ON public.spoof_attempts FOR UPDATE
TO anon
USING (true)
WITH CHECK (true);
