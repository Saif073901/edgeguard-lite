// src/lib/auth.ts
// Basic admin authentication helpers (Mock authentication for local presentation)

export const validateAdminSession = (): boolean => {
  if (typeof window === 'undefined') return false;
  return localStorage.getItem('admin_session') === 'active';
};

export const loginAdmin = (password: string): boolean => {
  if (password === 'admin123' || password === 'NHAI-Secure-2026') {
    localStorage.setItem('admin_session', 'active');
    localStorage.setItem('admin_role', 'SUPER_ADMIN');
    return true;
  }
  return false;
};

export const logoutAdmin = () => {
  localStorage.removeItem('admin_session');
  localStorage.removeItem('admin_role');
  if (typeof window !== 'undefined') {
    window.location.href = '/login';
  }
};
