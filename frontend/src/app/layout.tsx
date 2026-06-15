import type { Metadata } from 'next';
import './globals.css';
import { Providers } from './providers';
import { Toaster } from 'react-hot-toast';

export const metadata: Metadata = {
  title: {
    default: 'CloudHire - Enterprise Job Portal',
    template: '%s | CloudHire',
  },
  description: 'Connect with top companies and find your dream job on CloudHire, the enterprise-grade job portal built for modern hiring.',
  keywords: ['jobs', 'hiring', 'recruitment', 'careers', 'employment'],
  openGraph: {
    title: 'CloudHire - Enterprise Job Portal',
    description: 'Connect with top companies and find your dream job',
    type: 'website',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="font-sans antialiased">
        <Providers>
          {children}
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: 'hsl(var(--card))',
                color: 'hsl(var(--card-foreground))',
                border: '1px solid hsl(var(--border))',
              },
            }}
          />
        </Providers>
      </body>
    </html>
  );
}