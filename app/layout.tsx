import './globals.css';
import type { Metadata } from 'next';
import Sidebar from '@/components/Sidebar';
import MobileNav from '@/components/MobileNav';
import { IconPulse } from '@/components/icons';

export const metadata: Metadata = {
  title: 'ABDM Console — M1+M2+M3+NHCX · LORDSSOFT',
  description: 'ABDM V3 sandbox console: ABHA identity, HIP linking, HIU consent, NHCX claims across multi-software multi-facility setups.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* ABDM uses Roboto */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,300;0,400;0,500;0,700;0,900;1,400&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-mist-50">
        <Sidebar />

        {/* Mobile top bar — ABDM navy gradient */}
        <div className="sticky top-0 z-40 bg-nav shadow-nav lg:hidden">
          <div className="flex items-center gap-3 px-4 py-3">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-accent-500 text-white shadow-sm">
              <IconPulse className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div className="truncate text-sm font-bold text-white">ABDM Console</div>
              <div className="truncate text-[11px] text-brand-100/80">LORDSSOFT · sandbox</div>
            </div>
          </div>
          <MobileNav />
        </div>

        <div className="lg:pl-64">
          <main className="mx-auto w-full max-w-[1400px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </main>
          {/* ABDM-style footer band */}
          <footer className="mt-4 border-t border-mist-200 bg-white">
            <div className="mx-auto flex w-full max-w-[1400px] flex-wrap items-center justify-between gap-3 px-4 py-6 sm:px-6 lg:px-8">
              <div className="flex items-center gap-3">
                <div className="grid h-9 w-9 place-items-center rounded-lg bg-nav text-white shadow-sm">
                  <IconPulse className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-sm font-bold text-brand-800">ABDM Console · LORDSSOFT</div>
                  <div className="text-[11px] text-ink-500">One bridgeUrl routes by HIP ID · callbacks ack 202 immediately · purge data on revoke</div>
                </div>
              </div>
              <div className="text-[11px] text-ink-400">
                <span className="font-mono">docs/WORKFLOW.md · abdm@localhost:5432 · :3200</span>
              </div>
            </div>
          </footer>
        </div>
      </body>
    </html>
  );
}
