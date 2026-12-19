import { useMemo, useState } from 'react';
import {
  Search,
  MapPin,
  Clock,
  Wifi,
  Star,
  Flame,
  Sparkles,
  Plus,
  Minus,
  ShoppingBag,
  X,
  Phone,
} from 'lucide-react';
import { MENU_THEME_MAP } from '../data/themes';
import type { DietaryType, GuestOrderItem, Hotel, MenuItem } from '../types';

interface MenuCardViewProps {
  hotel: Hotel;
  isPreview?: boolean;
  tableLabel?: string;
  onSubmitOrder?: (payload: { items: GuestOrderItem[]; total: number }) => Promise<void> | void;
}

function DietaryMark({ dietary }: { dietary: DietaryType }) {
  const color =
    dietary === 'non-veg'
      ? '#DC4A3D'
      : dietary === 'vegan'
      ? '#22A06B'
      : '#2E9B5B';
  const label =
    dietary === 'non-veg' ? 'Non-Veg' : dietary === 'vegan' ? 'Vegan' : 'Veg';

  return (
    <span
      title={label}
      className="inline-flex items-center justify-center w-3.5 h-3.5 rounded-[3px] border shrink-0"
      style={{ borderColor: color }}
    >
      <span
        className="w-1.5 h-1.5 rounded-full"
        style={{ backgroundColor: color }}
      />
    </span>
  );
}

export function MenuCardView({
  hotel,
  isPreview = false,
  tableLabel = 'Table 14',
  onSubmitOrder,
}: MenuCardViewProps) {
  const theme = MENU_THEME_MAP[hotel.themeId] ?? MENU_THEME_MAP['obsidian-noir'];
  const accent = hotel.accentColor || theme.defaultAccent;

  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [dietFilter, setDietFilter] = useState<'all' | DietaryType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [bag, setBag] = useState<Record<string, number>>({});
  const [showBag, setShowBag] = useState(false);
  const [activeItem, setActiveItem] = useState<MenuItem | null>(null);
  const [orderSent, setOrderSent] = useState(false);

  const visibleCategories = useMemo(() => {
    const present = new Set(hotel.menu.map((m) => m.category));
    const ordered = hotel.categories.filter((c) => present.has(c));
    hotel.menu.forEach((m) => {
      if (!ordered.includes(m.category)) ordered.push(m.category);
    });
    return ordered;
  }, [hotel.categories, hotel.menu]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return hotel.menu.filter((item) => {
      if (!item.available) return false;
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (dietFilter !== 'all' && item.dietary !== dietFilter) return false;
      if (q) {
        return (
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q) ||
          item.category.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [hotel.menu, selectedCategory, dietFilter, searchQuery]);

  const groupedItems = useMemo(() => {
    const map = new Map<string, MenuItem[]>();
    filteredItems.forEach((item) => {
      const list = map.get(item.category) ?? [];
      list.push(item);
      map.set(item.category, list);
    });
    return Array.from(map.entries());
  }, [filteredItems]);

  const bagCount = Object.values(bag).reduce((a, b) => a + b, 0);
  const bagTotal = Object.entries(bag).reduce((sum, [id, qty]) => {
    const found = hotel.menu.find((m) => m.id === id);
    return sum + (found ? found.price * qty : 0);
  }, 0);

  const updateQty = (itemId: string, delta: number) => {
    setBag((prev) => {
      const nextQty = (prev[itemId] ?? 0) + delta;
      if (nextQty <= 0) {
        const copy = { ...prev };
        delete copy[itemId];
        return copy;
      }
      return { ...prev, [itemId]: nextQty };
    });
    setOrderSent(false);
  };

  const renderMenuItem = (item: MenuItem) => {
    const qty = bag[item.id] ?? 0;

    if (hotel.layoutId === 'compact') {
      return (
        <div
          key={item.id}
          onClick={() => !isPreview && setActiveItem(item)}
          className={`flex items-start justify-between gap-3 py-3 border-b last:border-b-0 ${theme.borderClass} ${
            !isPreview ? 'cursor-pointer hover:opacity-95' : ''
          }`}
        >
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <DietaryMark dietary={item.dietary} />
              <span className={`font-semibold text-[14px] leading-snug truncate ${theme.textPrimary}`}>
                {item.name}
              </span>
              {item.popular && (
                <span
                  className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded shrink-0"
                  style={{
                    backgroundColor: `${accent}24`,
                    color: accent,
                  }}
                >
                  Chef&apos;s Pick
                </span>
              )}
            </div>
            <p className={`text-[12px] mt-1 line-clamp-2 leading-relaxed ${theme.textSecondary}`}>
              {item.description}
            </p>
          </div>
          <div className="flex flex-col items-end gap-1.5 shrink-0">
            <span className={`font-semibold text-[14px] tabular-nums ${theme.textPrimary}`}>
              {hotel.currency}
              {item.price}
            </span>
            {!isPreview && (
              <div onClick={(e) => e.stopPropagation()}>
                {qty === 0 ? (
                  <button
                    onClick={() => updateQty(item.id, 1)}
                    className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full border transition cursor-pointer"
                    style={{ borderColor: accent, color: accent }}
                  >
                    + Add
                  </button>
                ) : (
                  <div
                    className="inline-flex items-center gap-1.5 rounded-full px-1.5 py-0.5 text-xs font-semibold"
                    style={{ backgroundColor: accent, color: theme.isDark ? '#0B0C0F' : '#FFFFFF' }}
                  >
                    <button onClick={() => updateQty(item.id, -1)} className="cursor-pointer">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="tabular-nums min-w-[12px] text-center">{qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="cursor-pointer">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    if (hotel.layoutId === 'grid') {
      return (
        <div
          key={item.id}
          onClick={() => !isPreview && setActiveItem(item)}
          className={`rounded-2xl overflow-hidden border ${theme.surfaceClass} ${theme.borderClass} flex flex-col justify-between transition ${
            !isPreview ? 'cursor-pointer hover:-translate-y-0.5' : ''
          }`}
        >
          <div>
            {item.image ? (
              <div className="relative h-28 w-full overflow-hidden">
                <img
                  src={item.image}
                  alt={item.name}
                  className="h-full w-full object-cover"
                  loading="lazy"
                />
                {item.popular && (
                  <span
                    className="absolute top-2 left-2 text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full shadow"
                    style={{
                      backgroundColor: accent,
                      color: theme.isDark ? '#0B0C0F' : '#FFFFFF',
                    }}
                  >
                    Popular
                  </span>
                )}
              </div>
            ) : (
              <div
                className="h-20 w-full flex items-center justify-center text-xs font-medium opacity-75"
                style={{
                  background: `linear-gradient(135deg, ${accent}28, transparent)`,
                }}
              >
                <span className={theme.textSecondary}>{item.category}</span>
              </div>
            )}
            <div className="p-3">
              <div className="flex items-center gap-1.5 mb-1">
                <DietaryMark dietary={item.dietary} />
                {item.spicy && <Flame className="w-3 h-3 text-[#E56B45]" />}
              </div>
              <h4 className={`font-semibold text-[13px] leading-snug line-clamp-2 ${theme.textPrimary}`}>
                {item.name}
              </h4>
              <p className={`text-[11px] mt-1 line-clamp-2 leading-relaxed ${theme.textSecondary}`}>
                {item.description}
              </p>
            </div>
          </div>

          <div className="px-3 pb-3 pt-1 flex items-center justify-between gap-2">
            <span className={`font-bold text-[13px] tabular-nums ${theme.textPrimary}`}>
              {hotel.currency}
              {item.price}
            </span>
            {!isPreview && (
              <div onClick={(e) => e.stopPropagation()}>
                {qty === 0 ? (
                  <button
                    onClick={() => updateQty(item.id, 1)}
                    className="w-7 h-7 rounded-full flex items-center justify-center border transition cursor-pointer"
                    style={{ borderColor: accent, color: accent }}
                    aria-label={`Add ${item.name}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <div
                    className="inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-bold"
                    style={{ backgroundColor: accent, color: theme.isDark ? '#0B0C0F' : '#FFFFFF' }}
                  >
                    <button onClick={() => updateQty(item.id, -1)} className="cursor-pointer">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="tabular-nums">{qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="cursor-pointer">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      );
    }

    // Default: Editorial Cards
    return (
      <div
        key={item.id}
        onClick={() => !isPreview && setActiveItem(item)}
        className={`rounded-2xl p-3.5 border ${theme.surfaceClass} ${theme.borderClass} flex gap-3.5 items-start justify-between transition ${
          !isPreview ? 'cursor-pointer hover:brightness-105' : ''
        }`}
      >
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <DietaryMark dietary={item.dietary} />
            {item.popular && (
              <span
                className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full"
                style={{
                  backgroundColor: `${accent}22`,
                  color: accent,
                }}
              >
                <Sparkles className="w-2.5 h-2.5" />
                Bestseller
              </span>
            )}
            {item.spicy && (
              <span className="inline-flex items-center gap-0.5 text-[10px] font-medium text-[#E56B45]">
                <Flame className="w-2.5 h-2.5" />
                Spicy
              </span>
            )}
          </div>
          <h4 className={`font-semibold text-[15px] leading-snug ${theme.textPrimary}`}>
            {item.name}
          </h4>
          <p className={`text-[12px] mt-1 leading-relaxed line-clamp-2 ${theme.textSecondary}`}>
            {item.description}
          </p>
          <div className="mt-2.5 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className={`font-bold text-[15px] tabular-nums ${theme.textPrimary}`}>
                {hotel.currency}
                {item.price}
              </span>
              {item.prepTime && (
                <span className={`text-[11px] inline-flex items-center gap-1 ${theme.textSecondary}`}>
                  <Clock className="w-3 h-3" />
                  {item.prepTime}
                </span>
              )}
            </div>

            {!isPreview && (
              <div onClick={(e) => e.stopPropagation()}>
                {qty === 0 ? (
                  <button
                    onClick={() => updateQty(item.id, 1)}
                    className="inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-semibold border transition cursor-pointer"
                    style={{ borderColor: accent, color: accent }}
                  >
                    <Plus className="w-3 h-3" />
                    Add
                  </button>
                ) : (
                  <div
                    className="inline-flex items-center gap-2 rounded-full px-2.5 py-1 text-[11px] font-bold"
                    style={{ backgroundColor: accent, color: theme.isDark ? '#0B0C0F' : '#FFFFFF' }}
                  >
                    <button onClick={() => updateQty(item.id, -1)} className="cursor-pointer">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="tabular-nums">{qty}</span>
                    <button onClick={() => updateQty(item.id, 1)} className="cursor-pointer">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {item.image && (
          <img
            src={item.image}
            alt={item.name}
            className="w-20 h-20 rounded-xl object-cover shrink-0 border border-black/10"
            loading="lazy"
          />
        )}
      </div>
    );
  };

  return (
    <div
      className={`relative w-full min-h-full ${theme.bgClass} ${theme.textPrimary} transition-colors duration-300`}
    >
      {/* Hero Cover Banner */}
      <div className="relative overflow-hidden">
        <div
          className={`${isPreview ? 'h-32' : 'h-48 sm:h-56'} w-full bg-cover bg-center`}
          style={{
            background: hotel.coverGradient,
            backgroundImage: hotel.coverImage
              ? `linear-gradient(to bottom, rgba(0,0,0,0.28), rgba(0,0,0,0.78)), url(${hotel.coverImage})`
              : hotel.coverGradient,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />
          <div className="relative z-10 h-full flex flex-col justify-between p-4 sm:p-5 text-white">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider backdrop-blur-md border border-white/20"
                style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
              >
                <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: accent }} />
                {tableLabel} · Digital Menu
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-black/50 backdrop-blur-md border border-white/20 px-2.5 py-1 text-[11px] font-semibold">
                <Star className="w-3 h-3 fill-[#F6B73C] text-[#F6B73C]" />
                {hotel.rating.toFixed(1)}
              </span>
            </div>

            <div>
              <div className="flex items-end gap-3">
                <div
                  className={`${isPreview ? 'w-10 h-10 text-xs' : 'w-12 h-12 text-sm'} rounded-xl flex items-center justify-center font-modern font-bold border border-white/25 shadow-lg shrink-0`}
                  style={{ backgroundColor: accent, color: '#0E0F12' }}
                >
                  {hotel.logoInitials}
                </div>
                <div className="min-w-0">
                  <h2
                    className={`${theme.fontHeading} ${isPreview ? 'text-xl' : 'text-2xl sm:text-3xl'} font-semibold tracking-tight leading-tight truncate`}
                  >
                    {hotel.name}
                  </h2>
                  <p className="text-xs sm:text-sm text-white/80 truncate">{hotel.tagline}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Info Strip */}
      <div className={`px-4 py-2.5 border-b ${theme.borderClass} flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] ${theme.textSecondary}`}>
        <span className="inline-flex items-center gap-1">
          <MapPin className="w-3 h-3 shrink-0" style={{ color: accent }} />
          {hotel.city}, {hotel.state}
        </span>
        <span className="inline-flex items-center gap-1">
          <Clock className="w-3 h-3 shrink-0" style={{ color: accent }} />
          {hotel.hours}
        </span>
        {!isPreview && hotel.wifiName && (
          <span className="inline-flex items-center gap-1">
            <Wifi className="w-3 h-3 shrink-0" style={{ color: accent }} />
            Wi-Fi: {hotel.wifiName}
          </span>
        )}
      </div>

      {/* Controls: Search + Dietary + Categories */}
      <div className={`px-4 pt-3.5 pb-2 space-y-2.5 sticky top-0 z-20 ${theme.bgClass}/95 backdrop-blur-md border-b ${theme.borderClass}`}>
        {!isPreview && (
          <div className="flex flex-col gap-2">
            <div className={`relative w-full rounded-xl border ${theme.surfaceClass} ${theme.borderClass}`}>
              <Search className={`w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 ${theme.textSecondary}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes, drinks, ingredients..."
                className={`w-full bg-transparent pl-9 pr-3 py-2 text-xs sm:text-sm outline-none ${theme.textPrimary}`}
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(['all', 'veg', 'non-veg', 'vegan'] as const).map((filter) => {
                const active = dietFilter === filter;
                const label =
                  filter === 'all'
                    ? 'All'
                    : filter === 'non-veg'
                    ? 'Non-Veg'
                    : filter === 'veg'
                    ? 'Veg'
                    : 'Vegan';
                return (
                  <button
                    key={filter}
                    onClick={() => setDietFilter(filter)}
                    className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold border whitespace-nowrap transition cursor-pointer"
                    style={
                      active
                        ? {
                            backgroundColor: accent,
                            borderColor: accent,
                            color: theme.isDark ? '#0B0C0F' : '#FFFFFF',
                          }
                        : undefined
                    }
                  >
                    <span className={active ? '' : theme.textSecondary}>{label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {['All', ...visibleCategories].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className="px-3 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap transition cursor-pointer"
                style={
                  active
                    ? {
                        backgroundColor: accent,
                        borderColor: accent,
                        color: theme.isDark ? '#0B0C0F' : '#FFFFFF',
                      }
                    : {
                        borderColor: theme.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.12)',
                      }
                }
              >
                <span className={active ? '' : theme.textSecondary}>{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Body */}
      <div className={`px-4 py-4 space-y-6 ${bagCount > 0 && !isPreview ? 'pb-28' : 'pb-10'}`}>
        {groupedItems.length === 0 ? (
          <div className={`text-center py-12 text-xs ${theme.textSecondary}`}>
            No dishes match your filter right now.
          </div>
        ) : (
          groupedItems.map(([category, items]) => (
            <section key={category}>
              <div className="flex items-center justify-between mb-3">
                <h3
                  className={`${theme.fontHeading} ${
                    isPreview ? 'text-base' : 'text-lg sm:text-xl'
                  } font-semibold`}
                >
                  {category}
                </h3>
                <span
                  className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                  style={{
                    backgroundColor: `${accent}18`,
                    color: accent,
                  }}
                >
                  {items.length} {items.length === 1 ? 'item' : 'items'}
                </span>
              </div>

              {hotel.layoutId === 'grid' ? (
                <div className="grid grid-cols-2 gap-3">{items.map(renderMenuItem)}</div>
              ) : hotel.layoutId === 'compact' ? (
                <div className={`rounded-2xl px-3.5 border ${theme.surfaceClass} ${theme.borderClass}`}>
                  {items.map(renderMenuItem)}
                </div>
              ) : (
                <div className="space-y-3">{items.map(renderMenuItem)}</div>
              )}
            </section>
          ))
        )}

        {/* Powered by Dark Fox Footer */}
        <footer
          className={`pt-4 mt-4 border-t ${theme.borderClass} flex flex-col items-center gap-1.5 text-center`}
        >
          {!isPreview && (
            <div className={`text-[11px] flex items-center gap-1.5 ${theme.textSecondary}`}>
              <Phone className="w-3 h-3" />
              {hotel.phone}
            </div>
          )}
          <div className={`text-[10px] uppercase tracking-[0.14em] ${theme.textSecondary}`}>
            Digital Menu by{' '}
            <span className="font-bold" style={{ color: accent }}>
              Dark Fox
            </span>
          </div>
        </footer>
      </div>

      {/* Floating Guest Tray Bar */}
      {!isPreview && bagCount > 0 && (
        <div className="sticky bottom-3 left-0 right-0 px-4 z-30">
          <button
            onClick={() => setShowBag(true)}
            className="w-full flex items-center justify-between rounded-2xl px-4 py-3 shadow-2xl font-semibold text-sm cursor-pointer transition hover:brightness-110"
            style={{
              backgroundColor: accent,
              color: theme.isDark ? '#0B0C0F' : '#FFFFFF',
            }}
          >
            <span className="inline-flex items-center gap-2">
              <ShoppingBag className="w-4 h-4" />
              {bagCount} {bagCount === 1 ? 'item' : 'items'} in tray
            </span>
            <span className="tabular-nums font-bold">
              {hotel.currency}
              {bagTotal.toLocaleString()} →
            </span>
          </button>
        </div>
      )}

      {/* Item Detail Drawer */}
      {!isPreview && activeItem && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setActiveItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden border ${theme.bgClass} ${theme.borderClass} ${theme.textPrimary}`}
          >
            {activeItem.image && (
              <div className="relative h-52 w-full">
                <img
                  src={activeItem.image}
                  alt={activeItem.name}
                  className="h-full w-full object-cover"
                />
                <button
                  onClick={() => setActiveItem(null)}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/60 text-white flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            <div className="p-5 space-y-3">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <DietaryMark dietary={activeItem.dietary} />
                    <span className={`text-[11px] uppercase tracking-wider font-semibold ${theme.textSecondary}`}>
                      {activeItem.category}
                    </span>
                  </div>
                  <h3 className={`${theme.fontHeading} text-xl font-semibold`}>
                    {activeItem.name}
                  </h3>
                </div>
                {!activeItem.image && (
                  <button
                    onClick={() => setActiveItem(null)}
                    className={`p-1.5 rounded-full ${theme.surfaceClass} cursor-pointer`}
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <p className={`text-sm leading-relaxed ${theme.textSecondary}`}>
                {activeItem.description}
              </p>
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-xl font-bold tabular-nums">
                  {hotel.currency}
                  {activeItem.price}
                </span>
                <button
                  onClick={() => {
                    updateQty(activeItem.id, 1);
                    setActiveItem(null);
                  }}
                  className="px-5 py-2.5 rounded-full font-semibold text-sm cursor-pointer"
                  style={{
                    backgroundColor: accent,
                    color: theme.isDark ? '#0B0C0F' : '#FFFFFF',
                  }}
                >
                  Add to Tray
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Tray Modal */}
      {!isPreview && showBag && (
        <div
          className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setShowBag(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className={`w-full max-w-md rounded-t-3xl sm:rounded-3xl p-5 border ${theme.bgClass} ${theme.borderClass} ${theme.textPrimary}`}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className={`${theme.fontHeading} text-xl font-semibold`}>
                Your Order Tray
              </h3>
              <button
                onClick={() => setShowBag(false)}
                className={`p-1.5 rounded-full ${theme.surfaceClass} cursor-pointer`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {orderSent ? (
              <div className="py-6 text-center space-y-2">
                <div
                  className="w-12 h-12 rounded-full mx-auto flex items-center justify-center font-bold text-lg"
                  style={{ backgroundColor: `${accent}25`, color: accent }}
                >
                  ✓
                </div>
                <div className="font-semibold text-base">Sent to your server</div>
                <p className={`text-xs ${theme.textSecondary}`}>
                  Our team at {hotel.name} received your preferences for {tableLabel}.
                </p>
              </div>
            ) : (
              <>
                <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                  {Object.entries(bag).map(([id, qty]) => {
                    const item = hotel.menu.find((m) => m.id === id);
                    if (!item) return null;
                    return (
                      <div key={id} className="flex items-center justify-between gap-2 text-sm">
                        <div className="min-w-0">
                          <div className="font-medium truncate">{item.name}</div>
                          <div className={`text-xs ${theme.textSecondary}`}>
                            {hotel.currency}
                            {item.price} each
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => updateQty(id, -1)}
                            className={`w-6 h-6 rounded-full border ${theme.borderClass} flex items-center justify-center cursor-pointer`}
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="tabular-nums font-semibold w-4 text-center">{qty}</span>
                          <button
                            onClick={() => updateQty(id, 1)}
                            className={`w-6 h-6 rounded-full border ${theme.borderClass} flex items-center justify-center cursor-pointer`}
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div className={`mt-4 pt-3 border-t ${theme.borderClass} flex items-center justify-between text-base font-bold`}>
                  <span>Estimated Total</span>
                  <span className="tabular-nums">
                    {hotel.currency}
                    {bagTotal.toLocaleString()}
                  </span>
                </div>
                <button
                  onClick={async () => {
                    if (onSubmitOrder) {
                      const items: GuestOrderItem[] = Object.entries(bag)
                        .map(([id, qty]) => {
                          const found = hotel.menu.find((m) => m.id === id);
                          if (!found) return null;
                          return { itemId: id, name: found.name, price: found.price, qty };
                        })
                        .filter((x): x is GuestOrderItem => Boolean(x));
                      await onSubmitOrder({ items, total: bagTotal });
                    }
                    setOrderSent(true);
                    setBag({});
                  }}
                  className="mt-4 w-full py-3 rounded-xl font-semibold text-sm cursor-pointer"
                  style={{
                    backgroundColor: accent,
                    color: theme.isDark ? '#0B0C0F' : '#FFFFFF',
                  }}
                >
                  Show Order to Server
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
