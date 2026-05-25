// src/app/layout.tsx
import React from 'react';
import './globals.css';

export const metadata = {
  title: 'EdgeGuard Lite Console',
  description: 'Enterprise Offline-First Face Verification Admin Portal',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        {children}
      </body>
    </html>
  );
}
