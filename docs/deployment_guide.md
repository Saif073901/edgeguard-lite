# EdgeGuard Lite Deployment Manual

This manual explains how to configure and deploy the EdgeGuard Lite ecosystem, including the mobile application, cloud backend, and web administrator dashboard.

## 1. Supabase Cloud Configuration

1. Create a free account at [Supabase](https://supabase.com).
2. Create a new project called `EdgeGuard Lite`.
3. Open the **SQL Editor** in your Supabase project dashboard.
4. Copy the SQL definitions from:
   - `supabase/migrations/001_create_tables.sql`
   - `supabase/migrations/002_create_rls_policies.sql`
   - `supabase/migrations/003_create_functions.sql`
   - `supabase/migrations/004_create_realtime.sql`
5. Paste and run them in sequence inside the SQL editor. This sets up your schema, security policies, realtime publications, and daily metrics aggregation.

## 2. Web Dashboard Deployment (Next.js & Vercel)

1. Open your Next.js project directory `/web-dashboard`.
2. Create a `.env.local` file with your Supabase credentials:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```
3. Test locally by running:
   ```bash
   npm install
   npm run dev
   ```
4. Deploy to Vercel:
   - Push your code to a GitHub repository.
   - Import the repository inside your [Vercel Dashboard](https://vercel.com).
   - Configure the environment variables (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`) in the Vercel project configuration.
   - Click **Deploy**.

## 3. Mobile Application Build (React Native & Expo)

1. Open your React Native directory `/mobile-app`.
2. Configure your Supabase client settings in `src/config/supabase.ts` or set Expo environment variables:
   ```env
   EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
   ```
3. Build the Expo development client (required for native camera and frame processing modules):
   ```bash
   npm install
   # Run iOS build simulator
   npx expo run:ios
   # Run Android build simulator
   npx expo run:android
   ```
4. Once built, open the application on your test device. Initialize the local database with a 6-digit Device PIN, register a face profile, toggle airplane mode, and execute the offine verification workflow.
