import { useMemo, useState } from 'react';
import {
  Building2,
  MapPin,
  QrCode,
  TrendingUp,
  Search,
  Plus,
  ExternalLink,
  SlidersHorizontal,
  X,
  Activity,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { useDarkFox } from '../data/store';
import { MENU_THEME_MAP } from '../data/themes';
import { HotelLocationMap } from '../components/HotelLocationMap';
import type { Hotel } from '../types';

interface CompanyDashboardProps {
  onOpenHotelDashboard: (hotelId: string) => void;
  onOpenUserMenu: (hotelId: string) => void;
}

const CITY_PRESETS: Record<string, { state: string; lat: number; lng: number }> = {
  Mumbai: { state: 'Maharashtra', lat: 19.076, lng: 72.8777 },
  Pune: { state: 'Maharashtra', lat: 18.5204, lng: 73.8567 },
  Goa: { state: 'Goa', lat: 15.4989, lng: 73.8278 },
  Bengaluru: { state: 'Karnataka', lat: 12.9716, lng: 77.5946 },
  Hyderabad: { state: 'Telangana', lat: 17.385, lng: 78.4867 },
  Chennai: { state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707 },
  Kochi: { state: 'Kerala', lat: 9.9312, lng: 76.2673 },
  'New Delhi': { state: 'Delhi', lat: 28.6139, lng: 77.209 },
  Jaipur: { state: 'Rajasthan', lat: 26.9124, lng: 75.7873 },
  Udaipur: { state: 'Rajasthan', lat: 24.5854, lng: 73.7125 },
  Kolkata: { state: 'West Bengal', lat: 22.5726, lng: 88.3639 },
  Ahmedabad: { state: 'Gujarat', lat: 23.0225, lng: 72.5714 },
};

export function CompanyDashboard({
  onOpenHotelDashboard,
  onOpenUserMenu,
}: CompanyDashboardProps) {
  const { hotels, activeHotelId, recentScans, addHotel, setActiveHotelId } = useDarkFox();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'onboarding'>('all');
  const [showAddModal, setShowAddModal] = useState(false);

  const [form, setForm] = useState({
    name: '',
    tagline: '',
    city: 'Pune',
    address: '',
    phone: '+91 ',
    email: '',
    tableCount: 24,
    status: 'active' as 'active' | 'onboarding',
  });

  const stats = useMemo(() => {
    const totalHotels = hotels.length;
    const activeCount = hotels.filter((h) => h.status === 'active').length;
    const onboardingCount = hotels.filter((h) => h.status === 'onboarding').length;
    const totalScans = hotels.reduce((sum, h) => sum + h.totalScans, 0);
    const todayScans = hotels.reduce((sum, h) => sum + h.todayScans, 0);
    const uniqueCities = new Set(hotels.map((h) => h.city)).size;
    const avgScans = totalHotels ? Math.round(totalScans / totalHotels) : 0;
    return {
      totalHotels,
      activeCount,
      onboardingCount,
      totalScans,
      todayScans,
      uniqueCities,
      avgScans,
    };
  }, [hotels]);

  const filteredHotels = useMemo(() => {
    const q = search.trim().toLowerCase();
    return hotels
      .filter((h) => {
        if (statusFilter !== 'all' && h.status !== statusFilter) return false;
        if (!q) return true;
        return (
          h.name.toLowerCase().includes(q) ||
          h.city.toLowerCase().includes(q) ||
          h.state.toLowerCase().includes(q) ||
          h.address.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.totalScans - a.totalScans);
  }, [hotels, search, statusFilter]);

  const scanChartData = useMemo(
    () =>
      [...hotels]
        .sort((a, b) => b.totalScans - a.totalScans)
        .map((h) => ({
          id: h.id,
          name: h.name.length > 14 ? `${h.name.slice(0, 14)}…` : h.name,
          fullName: h.name,
          city: h.city,
          scans: h.totalScans,
          today: h.todayScans,
        })),
    [hotels]
  );

  const handleSelectHotel = (hotel: Hotel) => {
    setActiveHotelId(hotel.id);
    onOpenHotelDashboard(hotel.id);
  };

  const handleAddHotelSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    const preset = CITY_PRESETS[form.city] ?? CITY_PRESETS.Mumbai;
    const created = await addHotel({
      name: form.name.trim(),
      tagline: form.tagline.trim() || 'Boutique Kitchen & Dining',
      description: `Partner hospitality venue in ${form.city} powered by Dark Fox QR Menus.`,
      city: form.city,
      state: preset.state,
      country: 'India',
      address: form.address.trim() || `${form.city} City Centre, ${preset.state}`,
      lat: preset.lat,
      lng: preset.lng,
      phone: form.phone.trim() || '+91 98000 00000',
      email: form.email.trim() || `hello@${form.name.toLowerCase().replace(/\s+/g, '')}.in`,
      hours: '11:00 AM – 11:30 PM',
      wifiName: `${form.name.split(' ')[0]}_Guest`,
      currency: '₹',
      tableCount: Number(form.tableCount) || 20,
      status: form.status,
      themeId: 'obsidian-noir',
      layoutId: 'editorial',
      accentColor: '#E07A3D',
      coverGradient: 'linear-gradient(135deg, #2B1A12 0%, #111318 100%)',
      categories: ['Starters', 'Mains', 'Drinks'],
      menu: [
        {
          id: `starter-${Date.now()}`,
          name: 'House Signature Tasting Plate',
          category: 'Starters',
          price: 580,
          description: 'Chef-curated seasonal appetizer finished with herb oil and crisp microgreens.',
          dietary: 'veg',
          available: true,
          popular: true,
          prepTime: '12 min',
        },
        {
          id: `main-${Date.now()}`,
          name: 'Charcoal Roasted Main Course',
          category: 'Mains',
          price: 940,
          description: 'Slow-roasted specialty entrée served with house spice jus and warm artisan bread.',
          dietary: 'non-veg',
          available: true,
          prepTime: '18 min',
        },
      ],
    });
    setForm({
      name: '',
      tagline: '',
      city: 'Pune',
      address: '',
      phone: '+91 ',
      email: '',
      tableCount: 24,
      status: 'active',
    });
    setShowAddModal(false);
    setActiveHotelId(created.id);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Row */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#E07A3D] mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            Company Headquarters
          </div>
          <h1 className="font-modern text-2xl sm:text-3xl font-bold tracking-tight text-white">
            Dark Fox Portfolio Overview
          </h1>
          <p className="text-sm text-[#8F96A6] mt-1">
            Track every acquired hotel, their geographic locations, and real-time QR menu scan volume.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#E07A3D] hover:bg-[#F08C4E] text-[#0B0C0F] font-semibold text-sm px-4 py-2.5 transition shadow-[0_6px_24px_rgba(224,122,61,0.28)] cursor-pointer shrink-0"
        >
          <Plus className="w-4 h-4" />
          Acquire Hotel
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#8F96A6]">Hotels Acquired</span>
            <div className="w-8 h-8 rounded-lg bg-[#E07A3D]/15 text-[#E07A3D] flex items-center justify-center">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="font-modern text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {stats.totalHotels}
          </div>
          <div className="text-[11px] text-[#2EC27E] mt-1.5 font-medium">
            {stats.activeCount} active · {stats.onboardingCount} onboarding
          </div>
        </div>

        <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#8F96A6]">Total QR Scans</span>
            <div className="w-8 h-8 rounded-lg bg-[#38BDF8]/15 text-[#38BDF8] flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </div>
          </div>
          <div className="font-modern text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {stats.totalScans.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#E07A3D] mt-1.5 font-medium">
            +{stats.todayScans.toLocaleString()} scanned today
          </div>
        </div>

        <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#8F96A6]">Cities Covered</span>
            <div className="w-8 h-8 rounded-lg bg-[#2EC27E]/15 text-[#2EC27E] flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
          </div>
          <div className="font-modern text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {stats.uniqueCities}
          </div>
          <div className="text-[11px] text-[#8F96A6] mt-1.5 font-medium">
            Pan-India partner footprint
          </div>
        </div>

        <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-[#8F96A6]">Avg. Scans / Hotel</span>
            <div className="w-8 h-8 rounded-lg bg-[#A78BFA]/15 text-[#A78BFA] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="font-modern text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {stats.avgScans.toLocaleString()}
          </div>
          <div className="text-[11px] text-[#2EC27E] mt-1.5 font-medium">
            +24.2% vs last 30 days
          </div>
        </div>
      </div>

      {/* Interactive Locations Map + Recent Live Scan Feed */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="font-modern text-base sm:text-lg font-semibold text-white">
                Hotel Locations Map
              </h2>
              <p className="text-xs text-[#8F96A6]">
                Pin size scales with total QR scans made at each hotel property.
              </p>
            </div>
          </div>
          <HotelLocationMap
            hotels={hotels}
            selectedHotelId={activeHotelId}
            onSelectHotel={handleSelectHotel}
            onOpenHotelMenu={(hotel) => onOpenUserMenu(hotel.id)}
          />
        </div>

        {/* Live Scan Feed + Top Performer Chart */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5 flex-1">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#E07A3D]" />
                <h2 className="font-modern text-base font-semibold text-white">
                  Live Scan Activity
                </h2>
              </div>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold uppercase tracking-wider text-[#2EC27E]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#2EC27E] animate-pulse" />
                Live
              </span>
            </div>

            <div className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
              {recentScans.slice(0, 7).map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => onOpenUserMenu(ev.hotelId)}
                  className="rounded-xl bg-[#0F1116] border border-[#222631] hover:border-[#E07A3D]/40 p-3 transition cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-white truncate">
                      {ev.hotelName}
                    </span>
                    <span className="text-[10px] text-[#7E8696] shrink-0">
                      {ev.timestamp}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-[#8F96A6] mt-1">
                    <span>{ev.tableNumber}</span>
                    <span>{ev.device}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scans by Hotel Bar Chart */}
      <div className="rounded-2xl bg-[#13151A] border border-[#232732] p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="font-modern text-base sm:text-lg font-semibold text-white">
              Total QR Scans by Hotel
            </h2>
            <p className="text-xs text-[#8F96A6]">
              Compare cumulative scan engagement across all acquired properties.
            </p>
          </div>
          <span className="text-xs font-medium text-[#A2AAB9] tabular-nums">
            Combined: <strong className="text-white">{stats.totalScans.toLocaleString()}</strong> scans
          </span>
        </div>

        <div className="h-[260px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={scanChartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#222631" vertical={false} />
              <XAxis
                dataKey="name"
                stroke="#6C7485"
                fontSize={11}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                stroke="#6C7485"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(0)}k` : `${v}`)}
              />
              <Tooltip
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                contentStyle={{
                  backgroundColor: '#161922',
                  borderColor: '#2E3444',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#F4F5F7',
                }}
                formatter={(value: unknown) => [Number(value).toLocaleString(), 'Total Scans']}
                labelFormatter={(_, payload) => {
                  const row = payload?.[0]?.payload as { fullName?: string; city?: string } | undefined;
                  return row ? `${row.fullName} · ${row.city}` : '';
                }}
              />
              <Bar dataKey="scans" radius={[8, 8, 0, 0]} maxBarSize={48}>
                {scanChartData.map((entry, idx) => (
                  <Cell
                    key={entry.id}
                    fill={idx === 0 ? '#E07A3D' : idx === 1 ? '#EC9459' : '#353C4D'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Acquired Hotels Directory Table */}
      <div className="rounded-2xl bg-[#13151A] border border-[#232732] overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#232732] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-modern text-base sm:text-lg font-semibold text-white">
              Acquired Hotels Directory
            </h2>
            <p className="text-xs text-[#8F96A6]">
              All {hotels.length} partner hotels sorted by total QR scan count.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-[#7E8696] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search hotel or city..."
                className="w-full sm:w-56 rounded-xl bg-[#0F1116] border border-[#262B38] pl-9 pr-3 py-2 text-xs text-white placeholder:text-[#6D7586] focus:outline-none focus:border-[#E07A3D]"
              />
            </div>

            <div className="inline-flex items-center rounded-xl bg-[#0F1116] border border-[#262B38] p-1">
              {(['all', 'active', 'onboarding'] as const).map((st) => (
                <button
                  key={st}
                  onClick={() => setStatusFilter(st)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold capitalize transition cursor-pointer ${
                    statusFilter === st
                      ? 'bg-[#E07A3D] text-[#0B0C0F]'
                      : 'text-[#8F96A6] hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#20242E] text-[11px] font-semibold uppercase tracking-wider text-[#7C8496]">
                <th className="py-3 px-3 sm:px-4">Hotel</th>
                <th className="py-3 px-3">Location</th>
                <th className="py-3 px-3">Menu Theme</th>
                <th className="py-3 px-3">Status</th>
                <th className="py-3 px-3 text-right">Total Scans</th>
                <th className="py-3 px-3 text-right">Today</th>
                <th className="py-3 px-3 sm:px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1E222B]">
              {filteredHotels.map((hotel) => {
                const theme = MENU_THEME_MAP[hotel.themeId];
                return (
                  <tr
                    key={hotel.id}
                    className="hover:bg-[#171A22] transition"
                  >
                    <td className="py-3 px-3 sm:px-4">
                      <div className="flex items-center gap-2.5">
                        <div
                          className="w-8 h-8 rounded-lg flex items-center justify-center font-modern text-xs font-bold text-white border border-white/10 shrink-0"
                          style={{ background: hotel.coverGradient }}
                        >
                          {hotel.logoInitials}
                        </div>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate max-w-[165px]">
                            {hotel.name}
                          </div>
                          <div className="text-[11px] text-[#848C9E] truncate">
                            {hotel.menu.length} items · {hotel.tableCount} tables
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <div className="text-xs font-medium text-[#E4E7EE] flex items-center gap-1 whitespace-nowrap">
                        <MapPin className="w-3 h-3 text-[#E07A3D] shrink-0" />
                        {hotel.city}, {hotel.state}
                      </div>
                      <div className="text-[11px] text-[#788092] truncate max-w-[140px]">
                        {hotel.address}
                      </div>
                    </td>
                    <td className="py-3 px-3">
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-[#0F1116] border border-[#272C39] text-[#CDD3DF] whitespace-nowrap">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: hotel.accentColor || theme.defaultAccent }}
                        />
                        {theme.name}
                      </span>
                    </td>
                    <td className="py-3 px-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2 py-0.5 rounded-full capitalize ${
                          hotel.status === 'active'
                            ? 'bg-[#2EC27E]/12 text-[#2EC27E]'
                            : 'bg-[#F59E0B]/15 text-[#FBBF24]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            hotel.status === 'active' ? 'bg-[#2EC27E]' : 'bg-[#FBBF24]'
                          }`}
                        />
                        {hotel.status}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-modern text-sm font-bold text-white tabular-nums whitespace-nowrap">
                      {hotel.totalScans.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 text-right text-xs font-semibold text-[#E07A3D] tabular-nums whitespace-nowrap">
                      +{hotel.todayScans.toLocaleString()}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          onClick={() => onOpenHotelDashboard(hotel.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#1D212B] hover:bg-[#272C3A] border border-[#2D3342] px-2.5 py-1.5 text-[11px] font-medium text-white transition cursor-pointer"
                        >
                          <SlidersHorizontal className="w-3 h-3" />
                          Manage
                        </button>
                        <button
                          onClick={() => onOpenUserMenu(hotel.id)}
                          className="inline-flex items-center gap-1 rounded-lg bg-[#E07A3D]/15 hover:bg-[#E07A3D]/25 border border-[#E07A3D]/40 px-2.5 py-1.5 text-[11px] font-semibold text-[#F2995A] transition cursor-pointer"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Menu
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filteredHotels.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-10 text-center text-sm text-[#7E8696]">
                    No hotels match your search.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Acquire New Hotel Modal */}
      {showAddModal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setShowAddModal(false)}
        >
          <form
            onSubmit={handleAddHotelSubmit}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-[#14171D] border border-[#282D3A] p-5 sm:p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-modern text-lg font-bold text-white">
                  Onboard New Hotel
                </h3>
                <p className="text-xs text-[#8F96A6]">
                  Add a newly acquired hotel to the Dark Fox network.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="p-1.5 rounded-lg bg-[#1E222B] text-[#9BA3B4] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Hotel Name *
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Banyan Terrace Hotel"
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Tagline
                </label>
                <input
                  value={form.tagline}
                  onChange={(e) => setForm({ ...form, tagline: e.target.value })}
                  placeholder="e.g. Rooftop Grill & Artisan Bar"
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  City
                </label>
                <select
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                >
                  {Object.keys(CITY_PRESETS).map((city) => (
                    <option key={city} value={city}>
                      {city}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) =>
                    setForm({ ...form, status: e.target.value as 'active' | 'onboarding' })
                  }
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                >
                  <option value="active">Active</option>
                  <option value="onboarding">Onboarding</option>
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Full Address
                </label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  placeholder="Street, Landmark, PIN Code"
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Phone
                </label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#9BA3B4] uppercase tracking-wider mb-1">
                  Table Count
                </label>
                <input
                  type="number"
                  min={1}
                  max={500}
                  value={form.tableCount}
                  onChange={(e) =>
                    setForm({ ...form, tableCount: Number(e.target.value) })
                  }
                  className="w-full rounded-xl bg-[#0D0F14] border border-[#282D3A] px-3 py-2 text-sm text-white focus:outline-none focus:border-[#E07A3D]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="px-4 py-2 rounded-xl text-sm text-[#A5ACBC] hover:text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-xl bg-[#E07A3D] hover:bg-[#F08C4E] text-[#0B0C0F] font-semibold text-sm transition cursor-pointer"
              >
                Add to Dark Fox
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
