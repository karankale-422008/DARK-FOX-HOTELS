import { useMemo, useRef, useState } from 'react';
import {
  QrCode,
  UtensilsCrossed,
  Palette,
  Store,
  Plus,
  Pencil,
  Trash2,
  Check,
  X,
  Download,
  ExternalLink,
  Copy,
  Sparkles,
  Flame,
  TrendingUp,
  Eye,
  EyeOff,
  Save,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { QRCodeSVG } from 'qrcode.react';
import { useDarkFox } from '../data/store';
import { ACCENT_SWATCHES, MENU_LAYOUTS, MENU_THEMES } from '../data/themes';
import { MenuCardView } from '../components/MenuCardView';
import type { DietaryType, Hotel, MenuItem } from '../types';

interface HotelDashboardProps {
  onOpenUserMenu: (hotelId: string) => void;
}

type HotelTab = 'scans' | 'menu' | 'style' | 'profile';

export function HotelDashboard({ onOpenUserMenu }: HotelDashboardProps) {
  const { activeHotel } = useDarkFox();
  if (!activeHotel) {
    return (
      <div className="py-16 text-center text-sm text-[#8F96A6]">
        No hotel selected yet.
      </div>
    );
  }
  return (
    <HotelDashboardInner
      key={activeHotel.id}
      activeHotel={activeHotel}
      onOpenUserMenu={onOpenUserMenu}
    />
  );
}

function HotelDashboardInner({
  activeHotel,
  onOpenUserMenu,
}: {
  activeHotel: Hotel;
  onOpenUserMenu: (hotelId: string) => void;
}) {
  const {
    hotels,
    orders,
    setActiveHotelId,
    updateHotelProfile,
    updateHotelAppearance,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleItemAvailability,
    addCategory,
    recordScan,
  } = useDarkFox();

  const hotelOrders = orders.filter((o) => o.hotelId === activeHotel.id);

  const [tab, setTab] = useState<HotelTab>('scans');
  const [menuCategoryFilter, setMenuCategoryFilter] = useState<string>('All');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [showItemModal, setShowItemModal] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [savedToast, setSavedToast] = useState<string | null>(null);

  const qrContainerRef = useRef<HTMLDivElement>(null);

  const [itemForm, setItemForm] = useState<Omit<MenuItem, 'id'>>({
    name: '',
    category: activeHotel.categories[0] ?? 'Mains',
    price: 550,
    description: '',
    dietary: 'veg',
    available: true,
    popular: false,
    spicy: false,
    prepTime: '12 min',
    image: '',
  });

  const [profileDraft, setProfileDraft] = useState({
    name: activeHotel.name,
    tagline: activeHotel.tagline,
    description: activeHotel.description,
    city: activeHotel.city,
    state: activeHotel.state,
    address: activeHotel.address,
    phone: activeHotel.phone,
    email: activeHotel.email,
    hours: activeHotel.hours,
    wifiName: activeHotel.wifiName,
    tableCount: activeHotel.tableCount,
    currency: activeHotel.currency,
  });

  const syncProfileDraft = (hotelId: string) => {
    const h = hotels.find((item) => item.id === hotelId);
    if (!h) return;
    setProfileDraft({
      name: h.name,
      tagline: h.tagline,
      description: h.description,
      city: h.city,
      state: h.state,
      address: h.address,
      phone: h.phone,
      email: h.email,
      hours: h.hours,
      wifiName: h.wifiName,
      tableCount: h.tableCount,
      currency: h.currency,
    });
    setMenuCategoryFilter('All');
  };

  const showToast = (message: string) => {
    setSavedToast(message);
    window.setTimeout(() => setSavedToast(null), 2400);
  };

  const qrUrl = useMemo(() => {
    const origin =
      typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
    return `${origin}/menu.html?slug=${encodeURIComponent(activeHotel.slug)}`;
  }, [activeHotel.slug]);

  const filteredMenu = useMemo(() => {
    if (menuCategoryFilter === 'All') return activeHotel.menu;
    return activeHotel.menu.filter((m) => m.category === menuCategoryFilter);
  }, [activeHotel.menu, menuCategoryFilter]);

  const openAddItem = () => {
    setEditingItem(null);
    setItemForm({
      name: '',
      category: activeHotel.categories[0] ?? 'Mains',
      price: 550,
      description: '',
      dietary: 'veg',
      available: true,
      popular: false,
      spicy: false,
      prepTime: '12 min',
      image: '',
    });
    setShowItemModal(true);
  };

  const openEditItem = (item: MenuItem) => {
    setEditingItem(item);
    setItemForm({
      name: item.name,
      category: item.category,
      price: item.price,
      description: item.description,
      dietary: item.dietary,
      available: item.available,
      popular: Boolean(item.popular),
      spicy: Boolean(item.spicy),
      prepTime: item.prepTime ?? '12 min',
      image: item.image ?? '',
    });
    setShowItemModal(true);
  };

  const handleSaveItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemForm.name.trim()) return;
    const cleanPayload = {
      ...itemForm,
      name: itemForm.name.trim(),
      description: itemForm.description.trim(),
      price: Number(itemForm.price) || 0,
      image: itemForm.image?.trim() || undefined,
    };

    if (editingItem) {
      updateMenuItem(activeHotel.id, editingItem.id, cleanPayload);
      showToast('Menu dish updated');
    } else {
      addMenuItem(activeHotel.id, cleanPayload);
      showToast('New dish added to live menu');
    }
    setShowItemModal(false);
  };

  const handleAddCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    addCategory(activeHotel.id, newCategoryName.trim());
    setNewCategoryName('');
    showToast('Category added');
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    updateHotelProfile(activeHotel.id, {
      ...profileDraft,
      tableCount: Number(profileDraft.tableCount) || activeHotel.tableCount,
    });
    showToast('Hotel profile saved & published');
  };

  const handleCopyQrLink = async () => {
    try {
      await navigator.clipboard.writeText(qrUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 1800);
    } catch {
      showToast('Link copied');
    }
  };

  const handleDownloadQR = () => {
    const svg = qrContainerRef.current?.querySelector('svg');
    if (!svg) return;
    const serializer = new XMLSerializer();
    const source = serializer.serializeToString(svg);
    const blob = new Blob([source], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${activeHotel.slug}-qr-menu.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('QR code downloaded (SVG)');
  };

  const tabs: { id: HotelTab; label: string; icon: React.ReactNode }[] = [
    { id: 'scans', label: 'QR & Scans', icon: <QrCode className="w-4 h-4" /> },
    { id: 'menu', label: 'Edit Menu', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { id: 'style', label: 'Menu Card Look', icon: <Palette className="w-4 h-4" /> },
    { id: 'profile', label: 'Edit Profile', icon: <Store className="w-4 h-4" /> },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Toast Notification */}
      {savedToast && (
        <div className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-xl bg-[#1A2420] border border-[#2EC27E]/50 text-[#7CE7B2] px-4 py-2.5 text-xs font-semibold shadow-2xl">
          <Check className="w-4 h-4 text-[#2EC27E]" />
          {savedToast}
        </div>
      )}

      {/* Hotel Header & Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div
            className="w-12 h-12 rounded-2xl flex items-center justify-center font-modern text-base font-bold text-white border border-white/15 shrink-0 shadow-lg"
            style={{ background: activeHotel.coverGradient }}
          >
            {activeHotel.logoInitials}
          </div>
          <div>
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E07A3D]">
              Hotel Owner Console
            </div>
            <h1 className="font-modern text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {activeHotel.name}
            </h1>
            <p className="text-xs sm:text-sm text-[#8F96A6]">
              {activeHotel.city}, {activeHotel.state} · {activeHotel.menu.length} menu dishes ·{' '}
              <span className="text-white font-semibold tabular-nums">
                {activeHotel.totalScans.toLocaleString()}
              </span>{' '}
              total QR scans
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={activeHotel.id}
            onChange={(e) => {
              setActiveHotelId(e.target.value);
              syncProfileDraft(e.target.value);
            }}
            aria-label="Select Hotel"
            className="rounded-xl bg-[#13151A] border border-[#282D3A] px-3 py-2 text-xs sm:text-sm font-medium text-white focus:outline-none focus:border-[#E07A3D] cursor-pointer"
          >
            {hotels.map((h) => (
              <option key={h.id} value={h.id}>
                {h.name} ({h.city})
              </option>
            ))}
          </select>

          <button
            onClick={() => onOpenUserMenu(activeHotel.id)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#E07A3D] hover:bg-[#F08C4E] text-[#0B0C0F] font-semibold text-xs sm:text-sm px-4 py-2 transition cursor-pointer"
          >
            <ExternalLink className="w-4 h-4" />
            Open Guest Menu
          </button>
        </div>
      </div>

      {/* Sub-navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar border-b border-[#222631] pb-3">
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => {
                setTab(t.id);
                if (t.id === 'profile') syncProfileDraft(activeHotel.id);
              }}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs sm:text-sm font-semibold whitespace-nowrap border transition cursor-pointer ${
                active
                  ? 'bg-[#E07A3D] text-[#0B0C0F] border-[#E07A3D]'
                  : 'bg-[#13151A] text-[#A2AAB9] border-[#242834] hover:text-white hover:border-[#373E50]'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: QR & SCANS ANALYTICS */}
      {tab === 'scans' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          {/* Left: Metrics & Chart */}
          <div className="xl:col-span-8 space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
              <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5">
                <div className="text-xs text-[#8F96A6]">Total QR Scans</div>
                <div className="font-modern text-2xl sm:text-3xl font-bold text-white mt-1.5 tabular-nums">
                  {activeHotel.totalScans.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#2EC27E] mt-1 font-medium inline-flex items-center gap-1">
                  <TrendingUp className="w-3 h-3" />+{activeHotel.monthlyGrowthPct}% this month
                </div>
              </div>

              <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5">
                <div className="text-xs text-[#8F96A6]">Scans Today</div>
                <div className="font-modern text-2xl sm:text-3xl font-bold text-[#E07A3D] mt-1.5 tabular-nums">
                  {activeHotel.todayScans.toLocaleString()}
                </div>
                <div className="text-[11px] text-[#8F96A6] mt-1">
                  Across {activeHotel.tableCount} tables
                </div>
              </div>

              <div className="col-span-2 sm:col-span-1 rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5">
                <div className="text-xs text-[#8F96A6]">Active Menu Items</div>
                <div className="font-modern text-2xl sm:text-3xl font-bold text-white mt-1.5 tabular-nums">
                  {activeHotel.menu.filter((m) => m.available).length}
                  <span className="text-sm font-medium text-[#7C8496]">
                    /{activeHotel.menu.length}
                  </span>
                </div>
                <div className="text-[11px] text-[#8F96A6] mt-1">
                  In {activeHotel.categories.length} categories
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-modern text-base sm:text-lg font-semibold text-white">
                    QR Scan Trend (Last 14 Days)
                  </h2>
                  <p className="text-xs text-[#8F96A6]">
                    Every time a guest scans your table QR code, the count updates live here and at Dark Fox HQ.
                  </p>
                </div>
                <button
                  onClick={() => {
                    recordScan(activeHotel.id);
                    showToast('+1 scan recorded!');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1D212B] hover:bg-[#272C3A] border border-[#2E3444] px-3 py-1.5 text-[11px] font-semibold text-white transition cursor-pointer shrink-0"
                >
                  <QrCode className="w-3.5 h-3.5 text-[#E07A3D]" />
                  Simulate Scan
                </button>
              </div>

              <div className="h-[260px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={activeHotel.scanHistory} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                    <defs>
                      <linearGradient id="scanAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#E07A3D" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#E07A3D" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#222631" vertical={false} />
                    <XAxis dataKey="date" stroke="#6C7485" fontSize={11} tickLine={false} axisLine={false} />
                    <YAxis stroke="#6C7485" fontSize={11} tickLine={false} axisLine={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#161922',
                        borderColor: '#2E3444',
                        borderRadius: '12px',
                        fontSize: '12px',
                        color: '#F4F5F7',
                      }}
                      formatter={(val: unknown) => [Number(val).toLocaleString(), 'Scans']}
                    />
                    <Area
                      type="monotone"
                      dataKey="scans"
                      stroke="#E07A3D"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#scanAreaGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            {/* Live Guest Orders received via POST /api/orders from /menu.html */}
            <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="font-modern text-sm sm:text-base font-semibold text-white">
                    Live Guest Tray Orders (via Internal API)
                  </h3>
                  <p className="text-[11px] text-[#8F96A6]">
                    Orders submitted on <code>/menu.html</code> arrive here instantly via{' '}
                    <code>POST /api/orders</code>.
                  </p>
                </div>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E07A3D]/15 text-[#F2995A] tabular-nums">
                  {hotelOrders.length}
                </span>
              </div>

              {hotelOrders.length === 0 ? (
                <div className="text-xs text-[#7D8597] py-4 text-center rounded-xl bg-[#0F1116] border border-[#222631]">
                  No orders yet. Open the Guest Menu, add items to the tray, and send to server to see live cross-page sync.
                </div>
              ) : (
                <div className="space-y-2">
                  {hotelOrders.slice(0, 5).map((order) => (
                    <div
                      key={order.id}
                      className="rounded-xl bg-[#0F1116] border border-[#232732] p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-white">
                          {order.tableNumber} ·{' '}
                          <span className="text-[#8F96A6] font-normal">
                            {order.items.map((i) => `${i.qty}× ${i.name}`).join(', ')}
                          </span>
                        </div>
                        <div className="text-[10px] text-[#7C8496] mt-0.5">
                          {new Date(order.createdAt).toLocaleTimeString()}
                        </div>
                      </div>
                      <span className="font-modern text-sm font-bold text-[#E07A3D] shrink-0 tabular-nums">
                        {activeHotel.currency}
                        {order.total.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Live Printable QR Card */}
          <div className="xl:col-span-4 rounded-2xl bg-[#13151A] border border-[#232732] p-5 flex flex-col items-center text-center justify-between">
            <div className="w-full">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#E07A3D] mb-1">
                <Sparkles className="w-3.5 h-3.5" />
                Live Table Stand QR
              </div>
              <h3 className="font-modern text-lg font-bold text-white">
                {activeHotel.name}
              </h3>
              <p className="text-xs text-[#8F96A6] mt-0.5">
                Scan with any phone camera to open the guest menu.
              </p>
            </div>

            <div
              ref={qrContainerRef}
              className="my-5 p-5 rounded-3xl bg-white shadow-[0_12px_40px_rgba(0,0,0,0.45)] border-4 border-[#E07A3D]/25"
            >
              <QRCodeSVG
                value={qrUrl}
                size={196}
                level="M"
                bgColor="#FFFFFF"
                fgColor="#111318"
              />
              <div className="mt-3 text-[10px] font-bold uppercase tracking-[0.18em] text-[#111318]">
                Powered by Dark Fox
              </div>
            </div>

            <div className="w-full space-y-2">
              <div className="rounded-xl bg-[#0D0F14] border border-[#242834] px-3 py-2 text-[11px] text-[#9BA3B4] truncate font-mono">
                /menu.html?slug={activeHotel.slug}
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={handleCopyQrLink}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1D212B] hover:bg-[#272C3A] border border-[#2D3342] py-2 px-3 text-xs font-semibold text-white transition cursor-pointer"
                >
                  {copiedLink ? <Check className="w-3.5 h-3.5 text-[#2EC27E]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedLink ? 'Copied' : 'Copy Link'}
                </button>
                <button
                  onClick={handleDownloadQR}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1D212B] hover:bg-[#272C3A] border border-[#2D3342] py-2 px-3 text-xs font-semibold text-white transition cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Save SVG
                </button>
              </div>

              <button
                onClick={() => onOpenUserMenu(activeHotel.id)}
                className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#E07A3D] hover:bg-[#F08C4E] text-[#0B0C0F] font-semibold text-xs py-2.5 px-4 transition cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                Scan &amp; Open User Menu (+1 Scan)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: EDIT MENU */}
      {tab === 'menu' && (
        <div className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {['All', ...activeHotel.categories].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setMenuCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border whitespace-nowrap transition cursor-pointer ${
                    menuCategoryFilter === cat
                      ? 'bg-[#E07A3D] text-[#0B0C0F] border-[#E07A3D]'
                      : 'bg-[#13151A] text-[#9BA3B4] border-[#262B38] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <form onSubmit={handleAddCategory} className="flex items-center gap-1.5">
                <input
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="New category..."
                  className="w-36 rounded-xl bg-[#13151A] border border-[#282D3A] px-3 py-2 text-xs text-white focus:outline-none focus:border-[#E07A3D]"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#1D212B] hover:bg-[#272C3A] border border-[#2E3444] px-3 py-2 text-xs font-semibold text-white cursor-pointer"
                >
                  + Group
                </button>
              </form>

              <button
                onClick={openAddItem}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#E07A3D] hover:bg-[#F08C4E] text-[#0B0C0F] font-semibold text-xs px-4 py-2 transition cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add Menu Item
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredMenu.map((item) => (
              <div
                key={item.id}
                className={`rounded-2xl bg-[#13151A] border p-4 flex gap-3.5 items-start justify-between transition ${
                  item.available ? 'border-[#232732]' : 'border-[#232732] opacity-60'
                }`}
              >
                <div className="flex gap-3 min-w-0 flex-1">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 rounded-xl object-cover shrink-0 border border-white/10"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-xl bg-[#1B1F28] border border-[#282D3A] flex items-center justify-center text-[#7A8294] shrink-0">
                      <UtensilsCrossed className="w-5 h-5" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[10px] font-bold uppercase px-1.5 py-0.5 rounded ${
                          item.dietary === 'non-veg'
                            ? 'bg-red-500/15 text-red-400'
                            : item.dietary === 'vegan'
                            ? 'bg-emerald-500/15 text-emerald-400'
                            : 'bg-green-500/15 text-green-400'
                        }`}
                      >
                        {item.dietary}
                      </span>
                      <span className="text-[11px] text-[#7D8597]">{item.category}</span>
                      {item.popular && (
                        <span className="text-[10px] text-[#E07A3D] font-semibold inline-flex items-center gap-0.5">
                          <Sparkles className="w-2.5 h-2.5" /> Popular
                        </span>
                      )}
                      {item.spicy && <Flame className="w-3 h-3 text-[#E56B45]" />}
                    </div>

                    <div className="font-semibold text-sm text-white mt-1 truncate">
                      {item.name}
                    </div>
                    <p className="text-xs text-[#8E96A6] line-clamp-2 mt-0.5">
                      {item.description}
                    </p>
                    <div className="mt-2 font-modern font-bold text-sm text-white tabular-nums">
                      {activeHotel.currency}
                      {item.price}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <button
                    onClick={() => {
                      toggleItemAvailability(activeHotel.id, item.id);
                      showToast(item.available ? 'Marked as Sold Out' : 'Marked Available');
                    }}
                    title={item.available ? 'Hide / mark sold out' : 'Show on menu'}
                    className={`p-1.5 rounded-lg border transition cursor-pointer ${
                      item.available
                        ? 'bg-[#2EC27E]/12 border-[#2EC27E]/30 text-[#2EC27E]'
                        : 'bg-[#1D212B] border-[#2E3444] text-[#8A92A4]'
                    }`}
                  >
                    {item.available ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => openEditItem(item)}
                    className="p-1.5 rounded-lg bg-[#1D212B] hover:bg-[#272C3A] border border-[#2E3444] text-[#D0D5E0] cursor-pointer"
                    title="Edit dish"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => {
                      deleteMenuItem(activeHotel.id, item.id);
                      showToast('Dish removed');
                    }}
                    className="p-1.5 rounded-lg bg-[#1D212B] hover:bg-red-500/20 border border-[#2E3444] hover:border-red-500/40 text-[#9BA3B4] hover:text-red-400 cursor-pointer"
                    title="Delete dish"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: CHOOSE HOW THE MENU CARD LOOKS */}
      {tab === 'style' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Controls */}
          <div className="xl:col-span-7 space-y-5">
            {/* Theme Selector */}
            <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-5 space-y-4">
              <div>
                <h2 className="font-modern text-lg font-semibold text-white">
                  Choose Menu Card Theme
                </h2>
                <p className="text-xs text-[#8F96A6]">
                  Guests immediately see this exact look when they scan your hotel&apos;s QR code.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {MENU_THEMES.map((theme) => {
                  const selected = activeHotel.themeId === theme.id;
                  return (
                    <button
                      key={theme.id}
                      onClick={() => {
                        updateHotelAppearance(activeHotel.id, {
                          themeId: theme.id,
                          accentColor: theme.defaultAccent,
                        });
                        showToast(`Applied ${theme.name} theme`);
                      }}
                      className={`text-left rounded-2xl p-4 border transition cursor-pointer ${
                        selected
                          ? 'bg-[#191D26] border-[#E07A3D] ring-1 ring-[#E07A3D]/40'
                          : 'bg-[#0F1116] border-[#252A36] hover:border-[#3A4254]'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center -space-x-1.5">
                          {theme.swatchColors.map((hex, i) => (
                            <span
                              key={i}
                              className="w-6 h-6 rounded-full border-2 border-[#13151A]"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                        {selected ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#E07A3D] text-[#0B0C0F] text-[10px] font-bold px-2 py-0.5">
                            <Check className="w-3 h-3" /> Active
                          </span>
                        ) : (
                          <span className="text-[10px] font-medium text-[#7C8496] uppercase tracking-wider">
                            {theme.badgeText}
                          </span>
                        )}
                      </div>
                      <div className="font-modern font-semibold text-sm text-white">
                        {theme.name}
                      </div>
                      <div className="text-[11px] text-[#E07A3D] font-medium mt-0.5">
                        {theme.subtitle}
                      </div>
                      <p className="text-[11px] text-[#8A92A4] mt-1.5 leading-relaxed">
                        {theme.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Layout Selector */}
            <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-5 space-y-3">
              <div>
                <h3 className="font-modern text-base font-semibold text-white">
                  Card Layout Style
                </h3>
                <p className="text-xs text-[#8F96A6]">
                  Switch how dishes are arranged inside the guest menu card.
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {MENU_LAYOUTS.map((layout) => {
                  const selected = activeHotel.layoutId === layout.id;
                  return (
                    <button
                      key={layout.id}
                      onClick={() => {
                        updateHotelAppearance(activeHotel.id, { layoutId: layout.id });
                        showToast(`Layout set to ${layout.label}`);
                      }}
                      className={`text-left rounded-xl p-3.5 border transition cursor-pointer ${
                        selected
                          ? 'bg-[#E07A3D]/15 border-[#E07A3D] text-white'
                          : 'bg-[#0F1116] border-[#252A36] text-[#A2AAB9] hover:text-white'
                      }`}
                    >
                      <div className="text-xs font-bold">{layout.label}</div>
                      <div className="text-[11px] text-[#8A92A4] mt-1 leading-snug">
                        {layout.description}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Accent Color Swatches */}
            <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-modern text-base font-semibold text-white">
                    Brand Accent Color
                  </h3>
                  <p className="text-xs text-[#8F96A6]">
                    Highlights active category pills, buttons, and badges.
                  </p>
                </div>
                <span className="text-xs font-mono text-[#A2AAB9] uppercase">
                  {activeHotel.accentColor}
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {ACCENT_SWATCHES.map((hex) => {
                  const selected = activeHotel.accentColor.toLowerCase() === hex.toLowerCase();
                  return (
                    <button
                      key={hex}
                      onClick={() => {
                        updateHotelAppearance(activeHotel.id, { accentColor: hex });
                      }}
                      aria-label={`Set accent ${hex}`}
                      className={`w-9 h-9 rounded-xl border-2 transition cursor-pointer flex items-center justify-center ${
                        selected ? 'border-white scale-110' : 'border-transparent hover:scale-105'
                      }`}
                      style={{ backgroundColor: hex }}
                    >
                      {selected && <Check className="w-4 h-4 text-[#0B0C0F]" />}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Live Phone Frame Preview */}
          <div className="xl:col-span-5 flex flex-col items-center">
            <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#8F96A6] mb-3">
              Live Guest Mobile Preview
            </div>
            <div className="w-full max-w-[350px] rounded-[42px] bg-[#08090C] p-3 border-[3px] border-[#2C313F] shadow-[0_24px_80px_rgba(0,0,0,0.65)]">
              <div className="mx-auto w-24 h-4 rounded-b-2xl bg-[#1A1D24] mb-1.5" />
              <div className="rounded-[30px] overflow-hidden h-[580px] overflow-y-auto no-scrollbar border border-white/10">
                <MenuCardView hotel={activeHotel} isPreview tableLabel="Table 04" />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: EDIT PROFILE */}
      {tab === 'profile' && (
        <form
          onSubmit={handleSaveProfile}
          className="rounded-2xl bg-[#13151A] border border-[#232732] p-5 sm:p-6 space-y-5 max-w-4xl"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#222631]">
            <div>
              <h2 className="font-modern text-lg font-semibold text-white">
                Hotel Profile &amp; Guest Details
              </h2>
              <p className="text-xs text-[#8F96A6]">
                Changes sync immediately to your live QR menu card and Dark Fox Company Directory.
              </p>
            </div>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E07A3D] hover:bg-[#F08C4E] text-[#0B0C0F] font-semibold text-xs sm:text-sm px-5 py-2.5 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save Profile
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                Hotel Name
              </label>
              <input
                value={profileDraft.name}
                onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })}
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                Tagline
              </label>
              <input
                value={profileDraft.tagline}
                onChange={(e) => setProfileDraft({ ...profileDraft, tagline: e.target.value })}
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                About Description
              </label>
              <textarea
                rows={3}
                value={profileDraft.description}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, description: e.target.value })
                }
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D] resize-none"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                City
              </label>
              <input
                value={profileDraft.city}
                onChange={(e) => setProfileDraft({ ...profileDraft, city: e.target.value })}
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                State
              </label>
              <input
                value={profileDraft.state}
                onChange={(e) => setProfileDraft({ ...profileDraft, state: e.target.value })}
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                Full Street Address
              </label>
              <input
                value={profileDraft.address}
                onChange={(e) => setProfileDraft({ ...profileDraft, address: e.target.value })}
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                Phone Number
              </label>
              <input
                value={profileDraft.phone}
                onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })}
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                Email
              </label>
              <input
                type="email"
                value={profileDraft.email}
                onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })}
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                Opening Hours
              </label>
              <input
                value={profileDraft.hours}
                onChange={(e) => setProfileDraft({ ...profileDraft, hours: e.target.value })}
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                Guest Wi-Fi Network
              </label>
              <input
                value={profileDraft.wifiName}
                onChange={(e) => setProfileDraft({ ...profileDraft, wifiName: e.target.value })}
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                Table Count
              </label>
              <input
                type="number"
                min={1}
                value={profileDraft.tableCount}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, tableCount: Number(e.target.value) })
                }
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1.5">
                Currency Symbol
              </label>
              <select
                value={profileDraft.currency}
                onChange={(e) =>
                  setProfileDraft({ ...profileDraft, currency: e.target.value })
                }
                className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
              >
                <option value="₹">₹ (INR)</option>
                <option value="$">$ (USD)</option>
                <option value="€">€ (EUR)</option>
                <option value="£">£ (GBP)</option>
              </select>
            </div>
          </div>
        </form>
      )}

      {/* Add / Edit Dish Modal */}
      {showItemModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowItemModal(false)}
        >
          <form
            onSubmit={handleSaveItem}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#14171D] border border-[#282D3A] p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-modern text-lg font-bold text-white">
                {editingItem ? 'Edit Menu Dish' : 'Add New Menu Dish'}
              </h3>
              <button
                type="button"
                onClick={() => setShowItemModal(false)}
                className="p-1.5 rounded-lg bg-[#1E222B] text-[#9BA3B4] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Dish Name *
                </label>
                <input
                  required
                  value={itemForm.name}
                  onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                  placeholder="e.g. Smoked Paneer Tikka"
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Category
                </label>
                <select
                  value={itemForm.category}
                  onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                >
                  {activeHotel.categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Price ({activeHotel.currency})
                </label>
                <input
                  type="number"
                  min={0}
                  required
                  value={itemForm.price}
                  onChange={(e) => setItemForm({ ...itemForm, price: Number(e.target.value) })}
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Description
                </label>
                <textarea
                  rows={2}
                  value={itemForm.description}
                  onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
                  placeholder="Ingredients, plating notes, allergens..."
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D] resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Dietary Type
                </label>
                <select
                  value={itemForm.dietary}
                  onChange={(e) =>
                    setItemForm({ ...itemForm, dietary: e.target.value as DietaryType })
                  }
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                >
                  <option value="veg">Vegetarian</option>
                  <option value="non-veg">Non-Vegetarian</option>
                  <option value="vegan">Vegan</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Prep Time
                </label>
                <input
                  value={itemForm.prepTime ?? ''}
                  onChange={(e) => setItemForm({ ...itemForm, prepTime: e.target.value })}
                  placeholder="12 min"
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Photo URL (optional)
                </label>
                <input
                  value={itemForm.image ?? ''}
                  onChange={(e) => setItemForm({ ...itemForm, image: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                />
              </div>

              <div className="sm:col-span-2 flex flex-wrap items-center gap-4 pt-1 text-xs text-[#C7CCD8]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(itemForm.popular)}
                    onChange={(e) => setItemForm({ ...itemForm, popular: e.target.checked })}
                    className="accent-[#E07A3D]"
                  />
                  Mark as Popular / Bestseller
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(itemForm.spicy)}
                    onChange={(e) => setItemForm({ ...itemForm, spicy: e.target.checked })}
                    className="accent-[#E07A3D]"
                  />
                  Spicy Dish
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowItemModal(false)}
                className="px-4 py-2 rounded-xl text-sm text-[#A5ACBC] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#E07A3D] hover:bg-[#F08C4E] text-[#0B0C0F] font-semibold text-sm transition cursor-pointer"
              >
                {editingItem ? 'Save Changes' : 'Add Dish'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
