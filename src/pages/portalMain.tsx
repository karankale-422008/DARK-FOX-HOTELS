import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Building2, Store, QrCode, ArrowUpRight, Radio, Server, CheckCircle2 } from 'lucide-react';
import '../index.css';
import { DarkFoxProvider, useDarkFox } from '../data/store';
import { PageShell } from '../components/PageShell';

function PortalHub() {
  const { hotels, activeHotel, apiConnected, lastApiEvent } = useDarkFox();
  const totalScans = hotels.reduce((s, h) => s + h.totalScans, 0);
  const cities = new Set(hotels.map((h) => h.city)).size;

  const firstHotelId = activeHotel?.id ?? '';
  const firstSlug = activeHotel?.slug ?? '';

  const pages = [
    {
      title: 'Company Dashboard',
      url: '/company.html',
      href: '/company.html',
      icon: <Building2 className="w-6 h-6" />,
      badge: 'HQ Admin',
      description:
        'Monitor total acquired hotels, interactive India locations map, QR scan leaderboards, and onboard new properties.',
      stats: `${hotels.length} hotels · ${cities} cities · ${totalScans.toLocaleString()} scans`,
      apis: ['GET /api/hotels', 'POST /api/hotels', 'GET /api/scans'],
    },
    {
      title: 'Hotel Dashboard',
      url: '/hotel.html',
      href: firstHotelId ? `/hotel.html?hotelId=${encodeURIComponent(firstHotelId)}` : '/hotel.html',
      icon: <Store className="w-6 h-6" />,
      badge: 'Owner Console',
      description:
        'Edit menu dishes & categories, edit hotel profile, inspect QR scan trends, receive live orders, and pick how the menu card looks.',
      stats: 'Menu · Profile · Theme Studio · Live QR',
      apis: ['PATCH /api/hotels/:id', 'POST /api/hotels/:id/menu', 'GET /api/orders'],
    },
    {
      title: 'User QR Menu Page',
      url: '/menu.html',
      href: firstSlug ? `/menu.html?slug=${encodeURIComponent(firstSlug)}` : '/menu.html',
      icon: <QrCode className="w-6 h-6" />,
      badge: 'Guest View',
      description:
        'Standalone mobile-first menu guests reach by scanning the QR code. Automatically logs scans & submits orders via internal API.',
      stats: 'Auto-tracks scans · Live theme sync',
      apis: ['GET /api/hotels/:slug', 'POST /api/scans', 'POST /api/orders'],
    },
  ];

  return (
    <div className="space-y-8 pb-14">
      <div className="max-w-3xl">
        <div className="inline-flex items-center gap-2 rounded-full bg-[#E07A3D]/12 border border-[#E07A3D]/35 px-3 py-1 text-[11px] font-semibold text-[#F2995A] mb-3">
          <Radio className="w-3.5 h-3.5" />
          Multi-Page Architecture · Live Internal API Sync
        </div>
        <h1 className="font-modern text-3xl sm:text-4xl font-bold tracking-tight text-white">
          Dark Fox Hospitality Platform
        </h1>
        <p className="text-sm sm:text-base text-[#949CAE] mt-2 leading-relaxed">
          Each dashboard runs on its own dedicated web page and communicates in real time
          through internal REST APIs (<code className="text-[#F2995A]">/api/*</code>) and a
          Server-Sent Events stream (<code className="text-[#F2995A]">/api/events</code>).
          Open all three in separate tabs to watch updates sync instantly.
        </p>
      </div>

      {/* 3 Separate Dashboard Page Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5">
        {pages.map((page) => (
          <a
            key={page.url}
            href={page.href}
            className="group rounded-2xl bg-[#13151A] hover:bg-[#171A22] border border-[#232732] hover:border-[#E07A3D]/60 p-6 flex flex-col justify-between gap-6 transition shadow-lg"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between gap-3">
                <div className="w-12 h-12 rounded-2xl bg-[#E07A3D]/15 border border-[#E07A3D]/30 text-[#E07A3D] flex items-center justify-center">
                  {page.icon}
                </div>
                <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#1C212C] border border-[#2C3344] text-[#C6CDD9]">
                  {page.badge}
                </span>
              </div>

              <div>
                <h2 className="font-modern text-xl font-bold text-white flex items-center gap-2">
                  {page.title}
                  <ArrowUpRight className="w-4 h-4 text-[#E07A3D] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                </h2>
                <div className="font-mono text-xs text-[#E07A3D] mt-0.5">{page.url}</div>
                <p className="text-sm text-[#8F96A6] mt-2.5 leading-relaxed">
                  {page.description}
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-[#222631]">
              <div className="text-xs font-medium text-[#D5DAE5]">{page.stats}</div>
              <div className="flex flex-wrap gap-1.5">
                {page.apis.map((api) => (
                  <span
                    key={api}
                    className="font-mono text-[10px] px-2 py-0.5 rounded-md bg-[#0C0E13] border border-[#242834] text-[#9BA3B4]"
                  >
                    {api}
                  </span>
                ))}
              </div>
            </div>
          </a>
        ))}
      </div>

      {/* Internal API Status Panel */}
      <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-5 sm:p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-2.5">
            <Server className="w-5 h-5 text-[#E07A3D]" />
            <div>
              <h3 className="font-modern text-base font-semibold text-white">
                Internal API Endpoints
              </h3>
              <p className="text-xs text-[#8F96A6]">
                Shared backend persisted to <code>server/db.json</code> with live SSE broadcast.
              </p>
            </div>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold border ${
              apiConnected
                ? 'bg-[#2EC27E]/12 border-[#2EC27E]/35 text-[#5EE4A4]'
                : 'bg-[#F59E0B]/12 border-[#F59E0B]/35 text-[#FBBF24]'
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            {apiConnected ? 'SSE Stream Connected' : 'Connecting…'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5 font-mono text-[11px]">
          {[
            ['GET', '/api/health', 'Service & network summary'],
            ['GET / POST', '/api/hotels', 'List or acquire hotels'],
            ['GET / PATCH', '/api/hotels/:id', 'Fetch, edit profile or theme'],
            ['GET / POST', '/api/hotels/:id/menu', 'Load or create menu items'],
            ['PATCH / DELETE', '/api/hotels/:id/menu/:itemId', 'Edit, toggle, or remove dish'],
            ['POST', '/api/hotels/:id/categories', 'Create menu category group'],
            ['GET / POST', '/api/scans', 'Read or record QR scans'],
            ['GET / POST', '/api/orders', 'Guest tray orders to hotel'],
            ['GET', '/api/events', 'Live SSE cross-page sync'],
          ].map(([method, endpoint, desc]) => (
            <div
              key={endpoint}
              className="rounded-xl bg-[#0D0F14] border border-[#222631] p-3 flex flex-col gap-1"
            >
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#E07A3D]/18 text-[#F2995A]">
                  {method}
                </span>
                <span className="text-white truncate">{endpoint}</span>
              </div>
              <div className="font-sans text-[11px] text-[#7F8798]">{desc}</div>
            </div>
          ))}
        </div>

        {lastApiEvent && (
          <div className="mt-4 text-[11px] text-[#9BA3B4] font-mono">
            Last broadcast: <span className="text-[#5EE4A4]">{lastApiEvent.type}</span>{' '}
            {lastApiEvent.hotelName ? `(${lastApiEvent.hotelName})` : ''} ·{' '}
            {new Date(lastApiEvent.timestamp).toLocaleTimeString()}
          </div>
        )}
      </div>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DarkFoxProvider>
      <PageShell current="portal">
        <PortalHub />
      </PageShell>
    </DarkFoxProvider>
  </StrictMode>
);
