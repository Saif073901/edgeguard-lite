// src/app/login/page.tsx
'use client';

import React, { useState } from 'react';
import { Shield, Lock } from 'lucide-react';
import styles from '../../styles/dashboard.module.css';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLoginSuccess }) => {
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password === 'admin123' || password === 'NHAI-Secure-2026') {
      onLoginSuccess();
    } else {
      setError(true);
      setTimeout(() => setError(false), 2000);
    }
  };

  return (
    <div
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundColor: '#0A0A0F',
        fontFamily: 'Inter, sans-serif',
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="glass-panel"
        style={{
          width: '100%',
          maxWidth: '400px',
          padding: '40px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '24px',
        }}
      >
        <div
          style={{
            width: '60px',
            height: '60px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, #C9A84C, #A58430)',
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            color: '#0A0A0F',
            boxShadow: '0 0 20px rgba(201,168,76,0.3)',
          }}
        >
          <Shield size={30} />
        </div>

        <div style={{ textAlign: 'center' }}>
          <h2 style={{ fontSize: '20px', fontWeight: 700, color: '#FFFFFF', marginBottom: '8px' }}>
            NHAI Central Access
          </h2>
          <p style={{ fontSize: '13px', color: '#9090A0' }}>
            Authenticate administrative session for EdgeGuard Lite
          </p>
        </div>

        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '8px' }}>
          <label style={{ fontSize: '12px', color: '#FFFFFF', fontWeight: 600 }}>Access Key Password</label>
          <div style={{ position: 'relative' }}>
            <Lock
              size={16}
              color="#9090A0"
              style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter secure master credential..."
              style={{
                width: '100%',
                padding: '14px 16px 14px 42px',
                backgroundColor: '#12121A',
                border: error ? '1px solid #E74C3C' : '1px solid rgba(255,255,255,0.05)',
                borderRadius: '8px',
                color: '#FFFFFF',
                fontSize: '14px',
                transition: 'all 0.3s ease',
              }}
            />
          </div>
          {error && <span style={{ fontSize: '11px', color: '#E74C3C' }}>Invalid administrative key</span>}
        </div>

        <button type="submit" className="btn-gold" style={{ width: '100%', padding: '14px' }}>
          Verify Credentials
        </button>

        <span style={{ fontSize: '11px', color: '#606070', textAlign: 'center' }}>
          Master PIN: admin123 or NHAI-Secure-2026
        </span>
      </form>
    </div>
  );
};

export default function LoginPageContainer() {
  return <LoginPage onLoginSuccess={() => {}} />;
}
