import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/manrope';
import './globals.css';
import { Providers } from './providers';

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'),
  title: { default: 'Finsckool Career Accelerator | Finance Career Assessment', template: '%s | Finsckool' },
  description: 'Take the Finsckool Finance Career Assessment. A 45-minute test of financial modeling, equity research, investment banking and valuation skills with a personalised career readiness report.',
  openGraph: { title: 'Your Finance Skills Could Be Worth More', description: 'Discover your industry readiness and skill gaps with the Finsckool Finance Career Assessment.', type: 'website', siteName: 'Finsckool' },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: '#2D2D2E', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN">
      <body>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[200] focus:rounded-lg focus:bg-ink focus:px-3 focus:py-2 focus:text-sm focus:text-white">Skip to content</a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
