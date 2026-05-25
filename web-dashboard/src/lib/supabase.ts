// src/lib/supabase.ts
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://your-project-id.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-anon-key-placeholder';

// Create a single supabase client instance for browser-side usage
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

/**
 * Validate credentials before starting realtime syncing
 */
export const hasValidCredentials = (): boolean => {
  return !supabaseUrl.includes('your-project-id') && !supabaseAnonKey.includes('your-anon-key-placeholder');
};
