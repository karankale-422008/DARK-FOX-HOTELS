import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { darkFoxApi } from './apiClient';
import type {
  ApiEventMessage,
  GuestOrder,
  GuestOrderItem,
  Hotel,
  MenuCardThemeId,
  MenuItem,
  MenuLayoutId,
  RecentScanEvent,
} from '../types';

interface DarkFoxContextValue {
  hotels: Hotel[];
  activeHotelId: string;
  activeHotel: Hotel | null;
  recentScans: RecentScanEvent[];
  orders: GuestOrder[];
  loading: boolean;
  error: string | null;
  apiConnected: boolean;
  lastApiEvent: ApiEventMessage | null;
  setActiveHotelId: (id: string) => void;
  refreshAll: () => Promise<void>;
  addHotel: (
    hotel: Omit<
      Hotel,
      | 'id'
      | 'slug'
      | 'scanHistory'
      | 'totalScans'
      | 'todayScans'
      | 'monthlyGrowthPct'
      | 'logoInitials'
      | 'joinedDate'
      | 'rating'
    >
  ) => Promise<Hotel>;
  updateHotelProfile: (hotelId: string, patch: Partial<Hotel>) => Promise<void>;
  updateHotelAppearance: (
    hotelId: string,
    appearance: { themeId?: MenuCardThemeId; layoutId?: MenuLayoutId; accentColor?: string }
  ) => Promise<void>;
  addMenuItem: (hotelId: string, item: Omit<MenuItem, 'id'>) => Promise<void>;
  updateMenuItem: (hotelId: string, itemId: string, patch: Partial<MenuItem>) => Promise<void>;
  deleteMenuItem: (hotelId: string, itemId: string) => Promise<void>;
  toggleItemAvailability: (hotelId: string, itemId: string) => Promise<void>;
  addCategory: (hotelId: string, category: string) => Promise<void>;
  recordScan: (hotelIdOrSlug: string, tableNumber?: string) => Promise<void>;
  submitOrder: (payload: {
    hotelId: string;
    tableNumber: string;
    items: GuestOrderItem[];
    total: number;
  }) => Promise<GuestOrder>;
  resetDemoData: () => Promise<void>;
}

const DarkFoxContext = createContext<DarkFoxContextValue | null>(null);

function resolveInitialHotelId(hotels: Hotel[]): string {
  if (typeof window !== 'undefined') {
    const params = new URLSearchParams(window.location.search);
    const qHotelId = params.get('hotelId');
    const qSlug = params.get('slug');
    if (qHotelId) {
      const found = hotels.find((h) => h.id === qHotelId);
      if (found) return found.id;
    }
    if (qSlug) {
      const found = hotels.find((h) => h.slug === qSlug);
      if (found) return found.id;
    }
  }
  return hotels[0]?.id ?? '';
}

export function DarkFoxProvider({ children }: { children: React.ReactNode }) {
  const [hotels, setHotels] = useState<Hotel[]>([]);
  const [recentScans, setRecentScans] = useState<RecentScanEvent[]>([]);
  const [orders, setOrders] = useState<GuestOrder[]>([]);
  const [activeHotelId, setActiveHotelIdState] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [apiConnected, setApiConnected] = useState(false);
  const [lastApiEvent, setLastApiEvent] = useState<ApiEventMessage | null>(null);

  const refreshAll = useCallback(async () => {
    try {
      const [hotelsRes, scansRes, ordersRes] = await Promise.all([
        darkFoxApi.getHotels(),
        darkFoxApi.getScans(),
        darkFoxApi.getOrders(),
      ]);
      setHotels(hotelsRes.hotels);
      setRecentScans(scansRes.recentScans);
      setOrders(ordersRes.orders);
      setError(null);
      setActiveHotelIdState((prev) => {
        if (prev && hotelsRes.hotels.some((h) => h.id === prev)) return prev;
        return resolveInitialHotelId(hotelsRes.hotels);
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reach Dark Fox internal API');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  // Real-time cross-page sync via Server-Sent Events (/api/events)
  useEffect(() => {
    const es = new EventSource('/api/events');

    es.onopen = () => {
      setApiConnected(true);
    };

    es.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data) as ApiEventMessage;
        setApiConnected(true);
        if (msg.type !== 'connected') {
          setLastApiEvent(msg);
          void refreshAll();
        }
      } catch {
        // ignore malformed ping
      }
    };

    es.onerror = () => {
      setApiConnected(false);
    };

    return () => {
      es.close();
    };
  }, [refreshAll]);

  const setActiveHotelId = useCallback((id: string) => {
    setActiveHotelIdState(id);
  }, []);

  const activeHotel =
    hotels.find((h) => h.id === activeHotelId) ?? hotels[0] ?? null;

  const addHotel: DarkFoxContextValue['addHotel'] = useCallback(async (payload) => {
    const { hotel } = await darkFoxApi.createHotel(payload);
    setHotels((prev) => [hotel, ...prev.filter((h) => h.id !== hotel.id)]);
    setActiveHotelIdState(hotel.id);
    return hotel;
  }, []);

  const updateHotelProfile = useCallback(async (hotelId: string, patch: Partial<Hotel>) => {
    const { hotel } = await darkFoxApi.updateHotel(hotelId, patch);
    setHotels((prev) => prev.map((h) => (h.id === hotel.id ? hotel : h)));
  }, []);

  const updateHotelAppearance = useCallback(
    async (
      hotelId: string,
      appearance: { themeId?: MenuCardThemeId; layoutId?: MenuLayoutId; accentColor?: string }
    ) => {
      const { hotel } = await darkFoxApi.updateHotel(hotelId, appearance);
      setHotels((prev) => prev.map((h) => (h.id === hotel.id ? hotel : h)));
    },
    []
  );

  const addMenuItem = useCallback(async (hotelId: string, item: Omit<MenuItem, 'id'>) => {
    const { hotel } = await darkFoxApi.addMenuItem(hotelId, item);
    setHotels((prev) => prev.map((h) => (h.id === hotel.id ? hotel : h)));
  }, []);

  const updateMenuItem = useCallback(
    async (hotelId: string, itemId: string, patch: Partial<MenuItem>) => {
      const { hotel } = await darkFoxApi.updateMenuItem(hotelId, itemId, patch);
      setHotels((prev) => prev.map((h) => (h.id === hotel.id ? hotel : h)));
    },
    []
  );

  const deleteMenuItem = useCallback(async (hotelId: string, itemId: string) => {
    const { hotel } = await darkFoxApi.deleteMenuItem(hotelId, itemId);
    setHotels((prev) => prev.map((h) => (h.id === hotel.id ? hotel : h)));
  }, []);

  const toggleItemAvailability = useCallback(
    async (hotelId: string, itemId: string) => {
      const target = hotels.find((h) => h.id === hotelId);
      const item = target?.menu.find((m) => m.id === itemId);
      if (!item) return;
      const { hotel } = await darkFoxApi.updateMenuItem(hotelId, itemId, {
        available: !item.available,
      });
      setHotels((prev) => prev.map((h) => (h.id === hotel.id ? hotel : h)));
    },
    [hotels]
  );

  const addCategory = useCallback(async (hotelId: string, category: string) => {
    const { hotel } = await darkFoxApi.addCategory(hotelId, category);
    setHotels((prev) => prev.map((h) => (h.id === hotel.id ? hotel : h)));
  }, []);

  const recordScan = useCallback(
    async (hotelIdOrSlug: string, tableNumber?: string) => {
      await darkFoxApi.recordScan(hotelIdOrSlug, tableNumber);
      await refreshAll();
    },
    [refreshAll]
  );

  const submitOrder = useCallback(
    async (payload: {
      hotelId: string;
      tableNumber: string;
      items: GuestOrderItem[];
      total: number;
    }) => {
      const { order } = await darkFoxApi.submitOrder(payload);
      setOrders((prev) => [order, ...prev]);
      return order;
    },
    []
  );

  const resetDemoData = useCallback(async () => {
    const res = await darkFoxApi.resetDemoData();
    setHotels(res.hotels);
    setRecentScans(res.recentScans);
    setOrders([]);
    if (res.hotels[0]) setActiveHotelIdState(res.hotels[0].id);
  }, []);

  return (
    <DarkFoxContext.Provider
      value={{
        hotels,
        activeHotelId,
        activeHotel,
        recentScans,
        orders,
        loading,
        error,
        apiConnected,
        lastApiEvent,
        setActiveHotelId,
        refreshAll,
        addHotel,
        updateHotelProfile,
        updateHotelAppearance,
        addMenuItem,
        updateMenuItem,
        deleteMenuItem,
        toggleItemAvailability,
        addCategory,
        recordScan,
        submitOrder,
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
