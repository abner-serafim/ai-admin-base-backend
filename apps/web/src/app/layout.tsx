import './globals.css';
import React from 'react';
import { Providers } from './providers';

export const metadata = {
  title: 'Enterprise Admin Monorepo',
  description: 'Metadata-driven dynamic admin platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-BR">
      <body className="min-h-screen antialiased bg-gray-50 text-gray-900">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
