import type {
  GuestOrder,
  GuestOrderItem,
  Hotel,
  MenuCardThemeId,
  MenuItem,
  MenuLayoutId,
  RecentScanEvent,
} from '../types';

async function requestJson<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers || {}),
    },
  });
  if (!res.ok) {
    const errText = await res.text().catch(() => res.statusText);
    throw new Error(`API ${res.status} (${url}): ${errText}`);
  }
  return (await res.json()) as T;
}

export const darkFoxApi = {
  getHotels: () => requestJson<{ hotels: Hotel[] }>('/api/hotels'),
  getHotel: (idOrSlug: string) =>
    requestJson<{ hotel: Hotel }>(`/api/hotels/${encodeURIComponent(idOrSlug)}`),
  createHotel: (
    payload: Omit<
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
  ) =>
    requestJson<{ hotel: Hotel }>('/api/hotels', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  updateHotel: (
    hotelId: string,
    patch: Partial<Hotel> & {
      themeId?: MenuCardThemeId;
      layoutId?: MenuLayoutId;
      accentColor?: string;
    }
  ) =>
    requestJson<{ hotel: Hotel }>(`/api/hotels/${encodeURIComponent(hotelId)}`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    }),
  addMenuItem: (hotelId: string, item: Omit<MenuItem, 'id'>) =>
    requestJson<{ item: MenuItem; hotel: Hotel }>(
      `/api/hotels/${encodeURIComponent(hotelId)}/menu`,
      {
        method: 'POST',
        body: JSON.stringify(item),
      }
    ),
  updateMenuItem: (hotelId: string, itemId: string, patch: Partial<MenuItem>) =>
    requestJson<{ item: MenuItem; hotel: Hotel }>(
      `/api/hotels/${encodeURIComponent(hotelId)}/menu/${encodeURIComponent(itemId)}`,
      {
        method: 'PATCH',
        body: JSON.stringify(patch),
      }
    ),
  deleteMenuItem: (hotelId: string, itemId: string) =>
    requestJson<{ hotel: Hotel }>(
      `/api/hotels/${encodeURIComponent(hotelId)}/menu/${encodeURIComponent(itemId)}`,
      {
        method: 'DELETE',
      }
    ),
  addCategory: (hotelId: string, category: string) =>
    requestJson<{ categories: string[]; hotel: Hotel }>(
      `/api/hotels/${encodeURIComponent(hotelId)}/categories`,
      {
        method: 'POST',
        body: JSON.stringify({ category }),
      }
    ),
  getScans: (hotelId?: string) =>
    requestJson<{ recentScans: RecentScanEvent[] }>(
      hotelId ? `/api/scans?hotelId=${encodeURIComponent(hotelId)}` : '/api/scans'
    ),
  recordScan: (hotelIdOrSlug: string, tableNumber?: string) =>
    requestJson<{ scan: RecentScanEvent; totalScans: number; todayScans: number }>(
      '/api/scans',
      {
        method: 'POST',
        body: JSON.stringify({ hotelId: hotelIdOrSlug, tableNumber }),
      }
    ),
  getOrders: (hotelId?: string) =>
    requestJson<{ orders: GuestOrder[] }>(
      hotelId ? `/api/orders?hotelId=${encodeURIComponent(hotelId)}` : '/api/orders'
    ),
  submitOrder: (payload: {
    hotelId: string;
    tableNumber: string;
    items: GuestOrderItem[];
    total: number;
  }) =>
    requestJson<{ order: GuestOrder }>('/api/orders', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  resetDemoData: () =>
    requestJson<{ ok: boolean; hotels: Hotel[]; recentScans: RecentScanEvent[] }>(
      '/api/reset',
      { method: 'POST' }
    ),
};
