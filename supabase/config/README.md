# Supabase Backend Setup & Migrations

This folder contains database structures, security protocols, and configuration schemas to set up the **Supabase** cloud dashboard backend for EdgeGuard Lite.

## Deployment Steps

Follow these steps to configure your Supabase instance:

### Step 1: Create a Supabase Project
1. Log in to [Supabase Console](https://supabase.com).
2. Click **New Project** and select your organization.
3. Configure your project name, database password, and region.

### Step 2: Apply Migrations
You can apply these migrations using the Supabase CLI, or copy-paste them directly into the **SQL Editor** in the Supabase Dashboard.

Apply in this specific chronological order:
1. `001_create_tables.sql` (Creates core entities)
2. `002_create_rls_policies.sql` (Secures tables with Row Level Security)
3. `003_create_functions.sql` (Aggregates real-time daily metrics)
4. `004_create_realtime.sql` (Adds tables to replication publication)

### Step 3: Configure Client Credentials
1. Obtain your **Project URL** and **API Keys** from the Supabase dashboard (Settings -> API).
2. Copy the credentials.
3. Create a `.env` file in the Next.js `web-dashboard` directory and configure the environment keys.
4. Set the keys in the React Native project's `App.tsx` or environment configuration.

---
*EdgeGuard Lite Cloud Backend — Engineered for low latency, secure transactions, and resilient sync.*
