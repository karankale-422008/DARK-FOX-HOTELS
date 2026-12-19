import { useState } from 'react';
import { QrCode, Smartphone, Maximize2, CheckCircle2, Palette, SlidersHorizontal } from 'lucide-react';
import { useDarkFox } from '../data/store';
import { MENU_THEME_MAP } from '../data/themes';
import { MenuCardView } from '../components/MenuCardView';
import type { GuestOrderItem } from '../types';

interface UserMenuDashboardProps {
  justScanned?: boolean;
  onEditHotelStyle: (hotelId: string) => void;
}

export function UserMenuDashboard({
  justScanned = false,
  onEditHotelStyle,
}: UserMenuDashboardProps) {
  const { hotels, activeHotel, setActiveHotelId, recordScan, submitOrder } = useDarkFox();
  const [viewMode, setViewMode] = useState<'phone' | 'full'>('phone');
  const [scanFlash, setScanFlash] = useState<boolean>(justScanned);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);
  const [tableNumber, setTableNumber] = useState(() => {
    if (typeof window !== 'undefined') {
      const qTable = new URLSearchParams(window.location.search).get('table');
      if (qTable) return qTable;
    }
    return 'Table 14';
  });

  if (!activeHotel) {
    return (
      <div className="py-16 text-center text-sm text-[#8F96A6]">
        No hotel menu found.
      </div>
    );
  }

  const theme = MENU_THEME_MAP[activeHotel.themeId];

  const handleSimulateScan = async (hotelId: string) => {
    setActiveHotelId(hotelId);
    const target = hotels.find((h) => h.id === hotelId);
    const randomTable = `Table ${String(Math.floor(Math.random() * 20) + 1).padStart(2, '0')}`;
    setTableNumber(randomTable);
    if (target) {
      window.history.replaceState(
        null,
        '',
        `/menu.html?slug=${encodeURIComponent(target.slug)}&table=${encodeURIComponent(randomTable)}`
      );
    }
    await recordScan(hotelId, randomTable);
    setScanFlash(true);
    window.setTimeout(() => setScanFlash(false), 2600);
  };

  const handleSubmitOrder = async (payload: { items: GuestOrderItem[]; total: number }) => {
    await submitOrder({
      hotelId: activeHotel.id,
      tableNumber,
      items: payload.items,
      total: payload.total,
    });
    setOrderNotice(`Order sent to ${activeHotel.name} via POST /api/orders`);
    window.setTimeout(() => setOrderNotice(null), 3200);
  };

  return (
    <div className="space-y-5 pb-12">
      {/* Guest Menu Top Control Strip */}
      <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E07A3D]/15 border border-[#E07A3D]/35 text-[#E07A3D] flex items-center justify-center shrink-0">
            <QrCode className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="font-modern text-base sm:text-lg font-bold text-white">
                User QR Menu View
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#1C212C] border border-[#2B3242] px-2.5 py-0.5 text-[10px] font-semibold text-[#C5CCD9]">
                <Palette className="w-3 h-3 text-[#E07A3D]" />
                {theme.name}
              </span>
              {(scanFlash || justScanned) && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#2EC27E]/15 border border-[#2EC27E]/40 px-2.5 py-0.5 text-[10px] font-semibold text-[#5EE4A4]">
                  <CheckCircle2 className="w-3 h-3" />
                  Scan Logged (POST /api/scans)
                </span>
              )}
              {orderNotice && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/40 px-2.5 py-0.5 text-[10px] font-semibold text-[#7DD3FC]">
                  {orderNotice}
                </span>
              )}
            </div>
            <p className="text-xs text-[#8F96A6] mt-0.5">
              Dedicated page <code className="text-[#F2995A]">/menu.html</code> — synced live with {activeHotel.name}&apos;s hotel dashboard.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={activeHotel.id}
            onChange={(e) => void handleSimulateScan(e.target.value)}
            aria-label="Simulate scanning hotel QR code"
            className="rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-xs font-medium text-white focus:outline-none focus:border-[#E07A3D] cursor-pointer"
          >
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>
                QR: {h.name} ({h.city})
              </option>
            ))}
          </select>

          <button
            onClick={() => void handleSimulateScan(activeHotel.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E07A3D] hover:bg-[#F08C4E] text-[#0B0C0F] font-semibold text-xs px-3.5 py-2 transition cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5" />
            Re-Scan QR
          </button>

          <button
            onClick={() => onEditHotelStyle(activeHotel.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#1D212B] hover:bg-[#272C3A] border border-[#2E3444] text-white font-medium text-xs px-3 py-2 transition cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Customize
          </button>

          <div className="inline-flex items-center rounded-xl bg-[#0D0F14] border border-[#262B38] p-1">
            <button
              onClick={() => setViewMode('phone')}
              title="Phone Preview"
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === 'phone' ? 'bg-[#E07A3D] text-[#0B0C0F]' : 'text-[#8E96A6] hover:text-white'
              }`}
            >
              <Smartphone className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode('full')}
              title="Full Width View"
              className={`p-1.5 rounded-lg transition cursor-pointer ${
                viewMode === 'full' ? 'bg-[#E07A3D] text-[#0B0C0F]' : 'text-[#8E96A6] hover:text-white'
              }`}
            >
              <Maximize2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Rendered Guest Menu */}
      {viewMode === 'phone' ? (
        <div className="flex flex-col items-center">
          <div className="w-full max-w-[430px] rounded-[46px] bg-[#07080B] p-3.5 border-[3px] border-[#2C313F] shadow-[0_30px_90px_rgba(0,0,0,0.75)]">
            <div className="mx-auto w-28 h-5 rounded-b-2xl bg-[#171A21] mb-2 flex items-center justify-center">
              <div className="w-10 h-1 rounded-full bg-[#2C3240]" />
            </div>
            <div className="rounded-[34px] overflow-hidden max-h-[760px] overflow-y-auto border border-white/10">
              <MenuCardView
                hotel={activeHotel}
                tableLabel={tableNumber}
                onSubmitOrder={handleSubmitOrder}
              />
            </div>
          </div>
          <p className="text-[11px] text-[#7D8597] mt-3">
            Live count for <strong className="text-white">{activeHotel.name}</strong>:{' '}
            <span className="text-[#E07A3D] font-semibold tabular-nums">
              {activeHotel.totalScans.toLocaleString()}
            </span>{' '}
            total scans
          </p>
        </div>
      ) : (
        <div className="rounded-3xl overflow-hidden border border-[#252A36] shadow-2xl max-w-4xl mx-auto">
          <MenuCardView
            hotel={activeHotel}
            tableLabel={tableNumber}
            onSubmitOrder={handleSubmitOrder}
          />
        </div>
      )}
    </div>
  );
}
