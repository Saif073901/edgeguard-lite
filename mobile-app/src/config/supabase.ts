// src/config/supabase.ts

import { createClient } from '@supabase/supabase-js';

// These are placeholder credentials for the NHAI Hackathon.
// The user should replace these with their actual Supabase project credentials.
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-supabase-project.supabase.co';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'your-supabase-anon-key-placeholder';

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: false,
  },
});

console.log('Supabase client initialized in offline-first mode.');
