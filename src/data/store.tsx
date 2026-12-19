import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { INITIAL_SCAN_EVENTS, SEED_HOTELS } from './seedData';
import type {
  Hotel,
  MenuCardThemeId,
  MenuItem,
  MenuLayoutId,
  RecentScanEvent,
} from '../types';

const STORAGE_KEY = 'dark_fox_platform_state_v1';

interface PersistedState {
  hotels: Hotel[];
  recentScans: RecentScanEvent[];
}

interface DarkFoxContextValue {
  hotels: Hotel[];
  activeHotelId: string;
  activeHotel: Hotel;
  recentScans: RecentScanEvent[];
  setActiveHotelId: (id: string) => void;
  addHotel: (hotel: Omit<Hotel, 'id' | 'slug' | 'scanHistory' | 'totalScans' | 'todayScans' | 'monthlyGrowthPct' | 'logoInitials' | 'joinedDate' | 'rating'>) => Hotel;
  updateHotelProfile: (hotelId: string, patch: Partial<Hotel>) => void;
  updateHotelAppearance: (
    hotelId: string,
    appearance: { themeId?: MenuCardThemeId; layoutId?: MenuLayoutId; accentColor?: string }
  ) => void;
  addMenuItem: (hotelId: string, item: Omit<MenuItem, 'id'>) => void;
  updateMenuItem: (hotelId: string, itemId: string, patch: Partial<MenuItem>) => void;
  deleteMenuItem: (hotelId: string, itemId: string) => void;
  toggleItemAvailability: (hotelId: string, itemId: string) => void;
  addCategory: (hotelId: string, category: string) => void;
  recordScan: (hotelId: string, tableNumber?: string) => void;
  resetDemoData: () => void;
}

const DarkFoxContext = createContext<DarkFoxContextValue | null>(null);

function loadInitialState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as PersistedState;
      if (Array.isArray(parsed.hotels) && parsed.hotels.length > 0) {
        return parsed;
      }
    }
  } catch {
    // ignore storage errors and fall back to seed data
  }
  return {
    hotels: SEED_HOTELS,
    recentScans: INITIAL_SCAN_EVENTS,
  };
}

function slugify(name: string, city: string): string {
  return `${name}-${city}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function makeInitials(name: string): string {
  return name
    .replace(/^the\s+/i, '')
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('') || 'DF';
}

export function DarkFoxProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [activeHotelId, setActiveHotelId] = useState<string>(() => {
    const initial = loadInitialState();
    return initial.hotels[0]?.id ?? SEED_HOTELS[0].id;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota issues
    }
  }, [state]);

  const activeHotel =
    state.hotels.find((h) => h.id === activeHotelId) ?? state.hotels[0];

  const addHotel: DarkFoxContextValue['addHotel'] = useCallback((payload) => {
    const id = `hotel-${Date.now()}`;
    const newHotel: Hotel = {
      ...payload,
      id,
      slug: slugify(payload.name, payload.city),
      logoInitials: makeInitials(payload.name),
      joinedDate: new Date().toISOString().slice(0, 10),
      rating: 4.8,
      totalScans: 0,
      todayScans: 0,
      monthlyGrowthPct: 100,
      scanHistory: [
        'Dec 13',
        'Dec 14',
        'Dec 15',
        'Dec 16',
        'Dec 17',
        'Dec 18',
        'Dec 19',
      ].map((date) => ({ date, scans: 0 })),
    };

    setState((prev) => ({
      ...prev,
      hotels: [newHotel, ...prev.hotels],
    }));
    setActiveHotelId(id);
    return newHotel;
  }, []);

  const updateHotelProfile = useCallback((hotelId: string, patch: Partial<Hotel>) => {
    setState((prev) => ({
      ...prev,
      hotels: prev.hotels.map((h) => {
        if (h.id !== hotelId) return h;
        const nextName = patch.name ?? h.name;
        return {
          ...h,
          ...patch,
          logoInitials: patch.name ? makeInitials(nextName) : h.logoInitials,
        };
      }),
    }));
  }, []);

  const updateHotelAppearance = useCallback(
    (
      hotelId: string,
      appearance: { themeId?: MenuCardThemeId; layoutId?: MenuLayoutId; accentColor?: string }
    ) => {
      setState((prev) => ({
        ...prev,
        hotels: prev.hotels.map((h) =>
          h.id === hotelId
            ? {
                ...h,
                ...(appearance.themeId ? { themeId: appearance.themeId } : {}),
                ...(appearance.layoutId ? { layoutId: appearance.layoutId } : {}),
                ...(appearance.accentColor ? { accentColor: appearance.accentColor } : {}),
              }
            : h
        ),
      }));
    },
    []
  );

  const addMenuItem = useCallback((hotelId: string, item: Omit<MenuItem, 'id'>) => {
    const newItem: MenuItem = {
      ...item,
      id: `item-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setState((prev) => ({
      ...prev,
      hotels: prev.hotels.map((h) => {
        if (h.id !== hotelId) return h;
        const categories = h.categories.includes(item.category)
          ? h.categories
          : [...h.categories, item.category];
        return {
          ...h,
          categories,
          menu: [newItem, ...h.menu],
        };
      }),
    }));
  }, []);

  const updateMenuItem = useCallback(
    (hotelId: string, itemId: string, patch: Partial<MenuItem>) => {
      setState((prev) => ({
        ...prev,
        hotels: prev.hotels.map((h) => {
          if (h.id !== hotelId) return h;
          const menu = h.menu.map((m) => (m.id === itemId ? { ...m, ...patch } : m));
          const categories =
            patch.category && !h.categories.includes(patch.category)
              ? [...h.categories, patch.category]
              : h.categories;
          return { ...h, categories, menu };
        }),
      }));
    },
    []
  );

  const deleteMenuItem = useCallback((hotelId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      hotels: prev.hotels.map((h) =>
        h.id === hotelId
          ? { ...h, menu: h.menu.filter((m) => m.id !== itemId) }
          : h
      ),
    }));
  }, []);

  const toggleItemAvailability = useCallback((hotelId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      hotels: prev.hotels.map((h) =>
        h.id === hotelId
          ? {
              ...h,
              menu: h.menu.map((m) =>
                m.id === itemId ? { ...m, available: !m.available } : m
              ),
            }
          : h
      ),
    }));
  }, []);

  const addCategory = useCallback((hotelId: string, category: string) => {
    const clean = category.trim();
    if (!clean) return;
    setState((prev) => ({
      ...prev,
      hotels: prev.hotels.map((h) => {
        if (h.id !== hotelId || h.categories.includes(clean)) return h;
        return { ...h, categories: [...h.categories, clean] };
      }),
    }));
  }, []);

  const recordScan = useCallback((hotelId: string, tableNumber?: string) => {
    const devices: RecentScanEvent['device'][] = ['iOS Safari', 'Android Chrome', 'QR Camera'];
    const randomDevice = devices[Math.floor(Math.random() * devices.length)];

    setState((prev) => {
      const target = prev.hotels.find((h) => h.id === hotelId);
      if (!target) return prev;

      const labelTable =
        tableNumber || `Table ${String(Math.floor(Math.random() * Math.max(1, target.tableCount)) + 1).padStart(2, '0')}`;

      const event: RecentScanEvent = {
        id: `ev-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        hotelId,
        hotelName: target.name,
        tableNumber: labelTable,
        device: randomDevice,
        timestamp: 'Just now',
      };

      const hotels = prev.hotels.map((h) => {
        if (h.id !== hotelId) return h;
        const history = [...h.scanHistory];
        if (history.length > 0) {
          const lastIdx = history.length - 1;
          history[lastIdx] = { ...history[lastIdx], scans: history[lastIdx].scans + 1 };
        }
        return {
          ...h,
          totalScans: h.totalScans + 1,
          todayScans: h.todayScans + 1,
          scanHistory: history,
        };
      });

      return {
        hotels,
        recentScans: [event, ...prev.recentScans].slice(0, 12),
      };
    });
  }, []);

  const resetDemoData = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      hotels: SEED_HOTELS,
      recentScans: INITIAL_SCAN_EVENTS,
    });
    setActiveHotelId(SEED_HOTELS[0].id);
  }, []);

  return (
    <DarkFoxContext.Provider
      value={{
        hotels: state.hotels,
        activeHotelId,
        activeHotel,
        recentScans: state.recentScans,
        setActiveHotelId,
        addHotel,
        updateHotelProfile,
        updateHotelAppearance,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        toggleItemAvailability,
        addCategory,
        recordScan,
        resetDemoData,
      }}
    >
      {children}
    </DarkFoxContext.Provider>
  );
}

export function useDarkFox() {
  const ctx = useContext(DarkFoxContext);
  if (!ctx) throw new Error('useDarkFox must be used inside DarkFoxProvider');
  return ctx;
}
