import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import '../src/globals.css';
import { Providers } from './providers';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Bazario - Your Ultimate Marketplace',
  description: 'Bazario - Premium multi-vendor marketplace connecting you with trusted sellers worldwide. Discover quality products at unbeatable prices.',
  keywords: ['marketplace', 'ecommerce', 'multi-vendor', 'shopping', 'online store', 'bazario'],
  authors: [{ name: 'Bazario Team' }],
  creator: 'Bazario',
  publisher: 'Bazario',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  icons: {
    icon: [
      { url: '/icon.svg', type: 'image/svg+xml' },
    ],
    apple: [
      { url: '/apple-icon.svg', type: 'image/svg+xml' },
    ],
  },
  metadataBase: new URL('http://localhost:3000'),
  openGraph: {
    title: 'Bazario - Your Ultimate Marketplace',
    description: 'Premium multi-vendor marketplace connecting you with trusted sellers worldwide.',
    type: 'website',
    locale: 'en_US',
    siteName: 'Bazario',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Bazario - Your Ultimate Marketplace',
    description: 'Premium multi-vendor marketplace connecting you with trusted sellers worldwide.',
    creator: '@bazario',
  },
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#3B82F6',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
