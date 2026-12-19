import { useEffect, useState } from 'react';
import { Building2, Store, QrCode, RotateCcw } from 'lucide-react';
import { DarkFoxProvider, useDarkFox } from './data/store';
import { FoxLogo } from './components/FoxLogo';
import { CompanyDashboard } from './dashboards/CompanyDashboard';
import { HotelDashboard } from './dashboards/HotelDashboard';
import { UserMenuDashboard } from './dashboards/UserMenuDashboard';
import type { DashboardView } from './types';

function DarkFoxShell() {
  const { hotels, activeHotel, setActiveHotelId, recordScan, resetDemoData } = useDarkFox();
  const [view, setView] = useState<DashboardView>('company');
  const [justScanned, setJustScanned] = useState(false);

  // Support deep links like #menu/<hotel-slug> when someone scans a real QR code!
  useEffect(() => {
    const applyHash = () => {
      const hash = window.location.hash;
      if (hash.startsWith('#menu/')) {
        const slug = hash.replace('#menu/', '').trim();
        const found = hotels.find((h) => h.slug === slug);
        if (found) {
          setActiveHotelId(found.id);
          recordScan(found.id);
          setJustScanned(true);
          setView('user');
        }
      } else if (hash === '#hotel') {
        setView('hotel');
      } else if (hash === '#company') {
        setView('company');
      }
    };

    applyHash();
    window.addEventListener('hashchange', applyHash);
    return () => window.removeEventListener('hashchange', applyHash);
    // Run intentionally on mount & hash changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const openHotelDashboard = (hotelId: string) => {
    setActiveHotelId(hotelId);
    setView('hotel');
    window.history.replaceState(null, '', '#hotel');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openUserMenu = (hotelId: string) => {
    setActiveHotelId(hotelId);
    recordScan(hotelId);
    setJustScanned(true);
    setView('user');
    const target = hotels.find((h) => h.id === hotelId);
    if (target) {
      window.history.replaceState(null, '', `#menu/${target.slug}`);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const switchView = (next: DashboardView) => {
    setJustScanned(false);
    setView(next);
    if (next === 'company') window.history.replaceState(null, '', '#company');
    if (next === 'hotel') window.history.replaceState(null, '', '#hotel');
    if (next === 'user') window.history.replaceState(null, '', `#menu/${activeHotel.slug}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const totalScans = hotels.reduce((sum, h) => sum + h.totalScans, 0);

  const navItems: {
    id: DashboardView;
    label: string;
    subtitle: string;
    icon: React.ReactNode;
  }[] = [
    {
      id: 'company',
      label: 'Company',
      subtitle: `${hotels.length} Hotels`,
      icon: <Building2 className="w-4 h-4" />,
    },
    {
      id: 'hotel',
      label: 'Hotel',
      subtitle: 'Edit & Style',
      icon: <Store className="w-4 h-4" />,
    },
    {
      id: 'user',
      label: 'User Menu',
      subtitle: 'QR View',
      icon: <QrCode className="w-4 h-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#0B0C0F] text-[#F4F5F7] flex flex-col">
      {/* Global Sticky Top Navigation */}
      <header className="sticky top-0 z-40 bg-[#0B0C0F]/90 backdrop-blur-xl border-b border-[#1E222C]">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <button
            onClick={() => switchView('company')}
            className="cursor-pointer focus:outline-none shrink-0"
          >
            <FoxLogo size={34} />
          </button>

          {/* Primary 3-Dashboard Switcher */}
          <nav
            aria-label="Switch dashboard"
            className="inline-flex items-center gap-1 rounded-2xl bg-[#13151A] border border-[#242834] p-1"
          >
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => switchView(item.id)}
                  className={`inline-flex items-center gap-2 rounded-xl px-3 sm:px-4 py-2 text-xs sm:text-[13px] font-semibold transition cursor-pointer ${
                    active
                      ? 'bg-[#E07A3D] text-[#0B0C0F] shadow-[0_4px_16px_rgba(224,122,61,0.3)]'
                      : 'text-[#9BA3B4] hover:text-white hover:bg-[#1B1F28]'
                  }`}
                >
                  {item.icon}
                  <span>{item.label}</span>
                  <span
                    className={`hidden md:inline text-[10px] font-medium px-1.5 py-0.5 rounded-md ${
                      active
                        ? 'bg-black/15 text-[#0B0C0F]'
                        : 'bg-[#1D212B] text-[#7D8597]'
                    }`}
                  >
                    {item.subtitle}
                  </span>
                </button>
              );
            })}
          </nav>

          {/* Right Live Indicator & Reset */}
          <div className="hidden lg:flex items-center gap-3">
            <div className="text-right leading-tight">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-[#7C8496]">
                Network Scans
              </div>
              <div className="font-modern text-sm font-bold text-white tabular-nums">
                {totalScans.toLocaleString()}
              </div>
            </div>

            <button
              onClick={resetDemoData}
              title="Reset demo data"
              className="p-2 rounded-xl bg-[#13151A] hover:bg-[#1D212B] border border-[#242834] text-[#8F96A6] hover:text-white transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-[1380px] w-full mx-auto px-4 sm:px-6 pt-6">
        {view === 'company' && (
          <CompanyDashboard
            onOpenHotelDashboard={openHotelDashboard}
            onOpenUserMenu={openUserMenu}
          />
        )}
        {view === 'hotel' && <HotelDashboard onOpenUserMenu={openUserMenu} />}
        {view === 'user' && (
          <UserMenuDashboard
            justScanned={justScanned}
            onEditHotelStyle={openHotelDashboard}
          />
        )}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <DarkFoxProvider>
      <DarkFoxShell />
    </DarkFoxProvider>
  );
}
