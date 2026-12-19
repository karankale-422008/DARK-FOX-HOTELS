import React from 'react';
import { Building2, Store, QrCode, RotateCcw, Home, Wifi, WifiOff } from 'lucide-react';
import { FoxLogo } from './FoxLogo';
import { useDarkFox } from '../data/store';
import type { DashboardView } from '../types';

interface PageShellProps {
  current: DashboardView | 'portal';
  children: React.ReactNode;
}

export function PageShell({ current, children }: PageShellProps) {
  const { hotels, activeHotel, apiConnected, lastApiEvent, resetDemoData, loading, error } =
    useDarkFox();

  const totalScans = hotels.reduce((sum, h) => sum + h.totalScans, 0);
  const hotelHref = activeHotel ? `/hotel.html?hotelId=${encodeURIComponent(activeHotel.id)}` : '/hotel.html';
  const menuHref = activeHotel ? `/menu.html?slug=${encodeURIComponent(activeHotel.slug)}` : '/menu.html';

  const navItems: {
    id: DashboardView | 'portal';
    label: string;
    subtitle: string;
    href: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'portal',
      label: 'Hub',
      subtitle: 'All Pages',
      href: '/',
      icon: <Home className="w-4 h-4" />,
    },
    {
      id: 'company',
      label: 'Company',
      subtitle: `${hotels.length || '—'} Hotels`,
      href: '/company.html',
      icon: <Building2 className="w-4 h-4" />,
    },
    {
      id: 'hotel',
      label: 'Hotel',
      subtitle: 'Edit & Style',
      href: hotelHref,
      icon: <Store className="w-4 h-4" />,
    },
    {
      id: 'user',
      label: 'User Menu',
      subtitle: 'QR View',
      href: menuHref,
      icon: <QrCode className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0C0F] text-[#F4F5F7] flex flex-col">
      {/* Real Multi-Page Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#0B0C0F]/92 backdrop-blur-xl border-b border-[#1E222C]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <a href="/" className="focus:outline-none shrink-0">
            <FoxLogo size={34} />
          </a>

          <nav
            aria-label="Dark Fox web pages"
            className="inline-flex items-center gap-1 rounded-2xl bg-[#13151A] border border-[#242834] p-1"
          >
            {navItems.map((item) => {
              const active = current === item.id;
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`inline-flex items-center gap-2 rounded-xl px-2.5 sm:px-3.5 py-2 text-xs sm:text-[13px] font-semibold transition ${
                    active
                      ? 'bg-[#E07A3D] text-[#0B0C0F] shadow-[0_4px_16px_rgba(224,122,61,0.3)]'
                      : 'text-[#9BA3B4] hover:text-white hover:bg-[#1B1F28]'
                  }`}
                >
                  {item.icon}
                  <span className={item.id === 'portal' ? 'hidden sm:inline' : ''}>
                    {item.label}
                  </span>
                  <span
                    className={`hidden xl:inline text-[10px] font-medium px-1.5 py-0.5 rounded-md ${
                      active ? 'bg-black/15 text-[#0B0C0F]' : 'bg-[#1D212B] text-[#7D8597]'
                    }`}
                  >
                    {item.subtitle}
                  </span>
                </a>
              );
            })}
          </nav>

          {/* Internal API Live Status + Total Scans */}
          <div className="hidden lg:flex items-center gap-3">
            <span
              title={
                lastApiEvent
                  ? `Last API event: ${lastApiEvent.type} at ${new Date(lastApiEvent.timestamp).toLocaleTimeString()}`
                  : 'Connected to /api/events live stream'
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold border ${
                apiConnected
                  ? 'bg-[#2EC27E]/12 border-[#2EC27E]/35 text-[#5EE4A4]'
                  : 'bg-[#F59E0B]/12 border-[#F59E0B]/35 text-[#FBBF24]'
              }`}
            >
              {apiConnected ? (
                <Wifi className="w-3 h-3" />
              ) : (
                <WifiOff className="w-3 h-3" />
              )}
              {apiConnected ? 'API Live' : 'Reconnecting'}
            </span>

            <div className="text-right leading-tight">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#7C8496]">
                Network Scans
              </div>
              <div className="font-modern text-sm font-bold text-white tabular-nums">
                {totalScans.toLocaleString()}
              </div>
            </div>

            <button
              onClick={() => void resetDemoData()}
              title="POST /api/reset — reset database to demo seed"
              className="p-2 rounded-xl bg-[#13151A] hover:bg-[#1D212B] border border-[#242834] text-[#8F96A6] hover:text-white transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 pt-6">
        {loading && hotels.length === 0 ? (
          <div className="py-24 text-center space-y-2">
            <div className="w-8 h-8 border-2 border-[#E07A3D] border-t-transparent rounded-full animate-spin mx-auto" />
            <div className="text-sm text-[#9BA3B4]">
              Connecting to Dark Fox internal API…
            </div>
          </div>
        ) : error && hotels.length === 0 ? (
          <div className="my-12 max-w-lg mx-auto rounded-2xl bg-[#1D1313] border border-red-500/40 p-6 text-center space-y-2">
            <div className="font-modern font-bold text-white text-lg">
              Internal API Unavailable
            </div>
            <p className="text-xs text-red-200/80">{error}</p>
            <p className="text-[11px] text-[#9BA3B4]">
              Start the app using <code className="text-white">npm run dev</code> or{' '}
              <code className="text-white">npm start</code> so the <code>/api/*</code> routes are active.
            </p>
          </div>
        ) : (
          children
        )}
      </main>
    </div>
  );
}
