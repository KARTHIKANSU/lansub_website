import type { Metadata } from 'next';
import { Inter, Azeret_Mono, Fraunces } from 'next/font/google';
import './globals.css';
import { BriefingProvider } from '@/context/BriefingContext';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { BriefingModal } from '@/components/BriefingModal';

const inter = Inter({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700', '800'],
  variable: '--font-inter',
});

const azeretMono = Azeret_Mono({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-mono',
});

const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-fraunces',
});

export const metadata: Metadata = {
  title: 'LANSUB',
  description:
    'Enterprise SaaS Product Platforms & Full-Stack Engineering Services: Oil & Gas Digital Twins, GIS Drone/Satcom Inspection, Vision AI, Air-Gapped Sovereign SLMs, Opensmartroute AI, Embedded & FPGA/ASIC Engineering.',
  icons: {
    icon: [
      { url: '/favicon-32x32.png?v=2', sizes: '32x32', type: 'image/png' },
      { url: '/logo-icon.png?v=2', sizes: '512x512', type: 'image/png' },
    ],
    shortcut: '/favicon-32x32.png?v=2',
    apple: '/apple-touch-icon.png?v=2',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${azeretMono.variable} ${fraunces.variable} scroll-smooth`}>
      <body className="bg-white text-navy-900 font-sans antialiased selection:bg-cobalt-600 selection:text-white overflow-x-hidden flex flex-col min-h-screen">
        <BriefingProvider>
          <Navbar />
          <main id="app-viewport" className="flex-grow">
            {children}
          </main>
          <Footer />
          <BriefingModal />
        </BriefingProvider>
      </body>
    </html>
  );
}
