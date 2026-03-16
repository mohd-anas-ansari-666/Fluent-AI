/**
 * app/layout.tsx
 * Root layout — applies fonts, global styles, and metadata.
 */

import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Fluent AI — English Speaking Coach',
  description:
    'Practice speaking English and receive instant AI-powered feedback on grammar, vocabulary, fluency, and confidence.',
  keywords: ['English', 'speaking', 'AI', 'coach', 'fluency', 'grammar'],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased grain">{children}</body>
    </html>
  );
}
