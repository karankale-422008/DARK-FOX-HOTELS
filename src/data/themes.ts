import type { MenuCardTheme, MenuCardThemeId, MenuLayoutId } from '../types';

export const MENU_THEMES: MenuCardTheme[] = [
  {
    id: 'obsidian-noir',
    name: 'Obsidian Noir',
    subtitle: 'Signature Dark Fox Editorial',
    description:
      'Deep charcoal canvas, fine serif titles, and warm copper accents built for upscale lounges and rooftop dining.',
    isDark: true,
    bgClass: 'bg-[#0E0F12]',
    surfaceClass: 'bg-[#17191E]',
    borderClass: 'border-[#272B34]',
    textPrimary: 'text-[#F6F5F2]',
    textSecondary: 'text-[#9DA3AF]',
    pillActive: 'bg-[#E07A3D] text-[#0E0F12] border-[#E07A3D]',
    pillInactive: 'bg-[#17191E] text-[#C5CAD3] border-[#2B303A] hover:border-[#414858]',
    fontHeading: 'font-display',
    defaultAccent: '#E07A3D',
    swatchColors: ['#0E0F12', '#17191E', '#E07A3D'],
    badgeText: 'Signature',
  },
  {
    id: 'ivory-bistro',
    name: 'Ivory Bistro',
    subtitle: 'Warm Paper & Terracotta',
    description:
      'Sunlit cream card stock, classic espresso typography, and soft terracotta highlights inspired by boutique cafes.',
    isDark: false,
    bgClass: 'bg-[#FAF6F0]',
    surfaceClass: 'bg-[#FFFFFF]',
    borderClass: 'border-[#E7DDD0]',
    textPrimary: 'text-[#241C16]',
    textSecondary: 'text-[#736559]',
    pillActive: 'bg-[#B84D2E] text-white border-[#B84D2E]',
    pillInactive: 'bg-[#FFFFFF] text-[#5C4E43] border-[#DFD3C3] hover:border-[#C2B09B]',
    fontHeading: 'font-editorial',
    defaultAccent: '#B84D2E',
    swatchColors: ['#FAF6F0', '#FFFFFF', '#B84D2E'],
    badgeText: 'Classic Light',
  },
  {
    id: 'botanical-sage',
    name: 'Botanical Sage',
    subtitle: 'Garden Mist & Brass',
    description:
      'Fresh airy sage surfaces, deep forest green ink, and muted antique brass suited for resorts and coastal kitchens.',
    isDark: false,
    bgClass: 'bg-[#EFF3ED]',
    surfaceClass: 'bg-[#F9FCF8]',
    borderClass: 'border-[#D2DDD0]',
    textPrimary: 'text-[#1D352B]',
    textSecondary: 'text-[#526B5F]',
    pillActive: 'bg-[#214536] text-[#F5F9F4] border-[#214536]',
    pillInactive: 'bg-[#F9FCF8] text-[#355446] border-[#CBD8C8] hover:border-[#9EB49B]',
    fontHeading: 'font-editorial',
    defaultAccent: '#A67F3C',
    swatchColors: ['#EFF3ED', '#214536', '#A67F3C'],
    badgeText: 'Resort',
  },
  {
    id: 'midnight-lounge',
    name: 'Midnight Lounge',
    subtitle: 'Slate Navy & Electric Sky',
    description:
      'High-contrast architectural navy paired with crisp geometric type and luminous sky accents for cocktail bars.',
    isDark: true,
    bgClass: 'bg-[#090F1D]',
    surfaceClass: 'bg-[#111A2E]',
    borderClass: 'border-[#1E2B48]',
    textPrimary: 'text-[#F0F6FF]',
    textSecondary: 'text-[#8FA3C4]',
    pillActive: 'bg-[#38BDF8] text-[#090F1D] border-[#38BDF8]',
    pillInactive: 'bg-[#111A2E] text-[#BFD0EA] border-[#223152] hover:border-[#374E7D]',
    fontHeading: 'font-modern',
    defaultAccent: '#38BDF8',
    swatchColors: ['#090F1D', '#111A2E', '#38BDF8'],
    badgeText: 'Nightlife',
  },
];

export const MENU_THEME_MAP: Record<MenuCardThemeId, MenuCardTheme> = MENU_THEMES.reduce(
  (acc, theme) => {
    acc[theme.id] = theme;
    return acc;
  },
  {} as Record<MenuCardThemeId, MenuCardTheme>
);

export const MENU_LAYOUTS: {
  id: MenuLayoutId;
  label: string;
  description: string;
}[] = [
  {
    id: 'editorial',
    label: 'Editorial Cards',
    description: 'Generous dish cards with descriptions and right-aligned images',
  },
  {
    id: 'grid',
    label: 'Photo Grid',
    description: 'Two-column visual showcase highlighting signature photography',
  },
  {
    id: 'compact',
    label: 'Classic List',
    description: 'Tight fine-dining list with dotted price leaders and fast scanning',
  },
];

export const ACCENT_SWATCHES = [
  '#E07A3D',
  '#B84D2E',
  '#D4A24E',
  '#2EC27E',
  '#38BDF8',
  '#A67F3C',
  '#E15B78',
  '#8B7AF5',
];
