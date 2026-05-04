import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Event Listings MVP',
  description: 'Browse, search, and manage event listings.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  );
}
