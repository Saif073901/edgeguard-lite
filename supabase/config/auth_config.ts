// supabase/config/auth_config.ts
// Configuration for Supabase Auth and Edge Device Identity Management

export const AUTH_CONFIG = {
  // Authentication methods supported
  METHODS: {
    DEVICE_API_KEY: true,     // Edge devices authenticating via custom token
    ADMIN_EMAIL_PASSWORD: true, // Dashboard admins using standard credentials
    DASHBOARD_MFA: true,      // Recommended Multi-Factor Auth for admin portals
  },

  // Token life-spans for security compliance
  SESSION_EXPIRY_SECONDS: 2592000, // 30 Days session duration for edge devices
  ADMIN_SESSION_EXPIRY_SECONDS: 86400, // 24 Hours session duration for dashboard

  // Roles specifications
  ROLES: {
    SUPER_ADMIN: 'super_admin',     -- Full organizational access
    HIGHWAY_OPERATOR: 'operator',   -- Toll station or local manager
    EDGE_TERMINAL: 'edge_device'    -- Device node permission levels
  },

  PASSWORD_POLICY: {
    minLength: 12,
    requireNumbers: true,
    requireUppercase: true,
    requireSymbols: true
  }
};
