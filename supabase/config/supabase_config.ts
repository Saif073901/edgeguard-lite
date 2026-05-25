// supabase/config/supabase_config.ts
// Supabase Client Initialization configurations

export const SUPABASE_CONFIG = {
  // Replace these with your actual Supabase project keys for production deployment.
  // In development, they fall back to mock strings so the compilation succeeds.
  SUPABASE_URL: process.env.EXPO_PUBLIC_SUPABASE_URL || 'https://your-project-id.supabase.co',
  SUPABASE_ANON_KEY: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.your-anon-key-placeholder',
  
  // Realtime subscription options
  REALTIME_OPTIONS: {
    eventsPerSecond: 10,
  },
  
  // Storage bucket names
  BUCKETS: {
    FORENSIC_IMAGES: 'forensic-spoof-captures',
    MODEL_UPDATES: 'edge-models-dist'
  }
};

/**
 * Helper to validate credentials before launching cloud sync.
 */
export const validateCredentials = (): boolean => {
  const isUrlMocked = SUPABASE_CONFIG.SUPABASE_URL.includes('your-project-id');
  const isKeyMocked = SUPABASE_CONFIG.SUPABASE_ANON_KEY.includes('your-anon-key-placeholder');
  return !isUrlMocked && !isKeyMocked;
};
