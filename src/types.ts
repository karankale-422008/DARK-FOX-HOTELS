export type DashboardView = 'company' | 'hotel' | 'user';

export type MenuCardThemeId =
  | 'obsidian-noir'
  | 'ivory-bistro'
  | 'botanical-sage'
  | 'midnight-lounge';

export type MenuLayoutId = 'editorial' | 'grid' | 'compact';

export type DietaryType = 'veg' | 'non-veg' | 'vegan';

export type HotelStatus = 'active' | 'onboarding' | 'paused';

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  dietary: DietaryType;
  available: boolean;
  popular?: boolean;
  spicy?: boolean;
  prepTime?: string;
  image?: string;
}

export interface ScanPoint {
  date: string;
  scans: number;
}

export interface RecentScanEvent {
  id: string;
  hotelId: string;
  hotelName: string;
  tableNumber: string;
  device: 'iOS Safari' | 'Android Chrome' | 'QR Camera';
  timestamp: string;
  createdAt?: string;
}

export interface GuestOrderItem {
  itemId: string;
  name: string;
  price: number;
  qty: number;
}

export interface GuestOrder {
  id: string;
  hotelId: string;
  hotelName: string;
  tableNumber: string;
  items: GuestOrderItem[];
  total: number;
  status: 'new' | 'preparing' | 'served';
  createdAt: string;
}

export interface ApiEventMessage {
  type:
    | 'connected'
    | 'hotels:created'
    | 'hotel:updated'
    | 'menu:updated'
    | 'scan:recorded'
    | 'order:created'
    | 'db:reset';
  hotelId?: string;
  hotelName?: string;
  tableNumber?: string;
  totalScans?: number;
  total?: number;
  timestamp: string;
}

export interface Hotel {
  id: string;
  slug: string;
  name: string;
  tagline: string;
  description: string;
  city: string;
  state: string;
  country: string;
  address: string;
  lat: number;
  lng: number;
  phone: string;
  email: string;
  hours: string;
  wifiName: string;
  currency: string;
  tableCount: number;
  joinedDate: string;
  status: HotelStatus;
  rating: number;
  totalScans: number;
  todayScans: number;
  monthlyGrowthPct: number;
  themeId: MenuCardThemeId;
  layoutId: MenuLayoutId;
  accentColor: string;
  coverGradient: string;
  coverImage?: string;
  logoInitials: string;
  scanHistory: ScanPoint[];
  categories: string[];
  menu: MenuItem[];
}

export interface MenuCardTheme {
  id: MenuCardThemeId;
  name: string;
  subtitle: string;
  description: string;
  isDark: boolean;
  bgClass: string;
  surfaceClass: string;
  borderClass: string;
  textPrimary: string;
  textSecondary: string;
  pillActive: string;
  pillInactive: string;
  fontHeading: string;
  defaultAccent: string;
  swatchColors: [string, string, string];
  badgeText: string;
}
