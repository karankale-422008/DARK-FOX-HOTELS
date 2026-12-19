import { useState } from 'react';
import { MapPin, QrCode, ArrowUpRight } from 'lucide-react';
import type { Hotel } from '../types';

interface HotelLocationMapProps {
  hotels: Hotel[];
  selectedHotelId?: string | null;
  onSelectHotel: (hotel: Hotel) => void;
  onOpenHotelMenu?: (hotel: Hotel) => void;
}

// Accurate projection bounds for India into a 440 x 500 viewBox
function projectLatLng(lat: number, lng: number): { x: number; y: number } {
  const minLng = 67.5;
  const maxLng = 97.5;
  const minLat = 6.5;
  const maxLat = 37.5;

  const x = 24 + ((lng - minLng) / (maxLng - minLng)) * 392;
  const y = 20 + ((maxLat - lat) / (maxLat - minLat)) * 460;
  return { x, y };
}

// Clean geometric silhouette of India matching projectLatLng bounds
const INDIA_OUTLINE_PATH =
  'M 148 34 L 166 24 L 194 40 L 210 62 L 198 86 L 216 112 L 238 134 L 266 150 L 298 164 L 324 162 L 348 156 L 372 138 L 398 148 L 410 174 L 390 198 L 372 224 L 352 212 L 336 196 L 314 202 L 306 232 L 282 252 L 262 276 L 242 308 L 218 336 L 200 374 L 182 418 L 168 456 L 154 468 L 140 442 L 126 398 L 108 352 L 92 296 L 86 246 L 62 232 L 42 206 L 52 184 L 78 176 L 88 152 L 106 122 L 122 92 L 138 64 Z';

export function HotelLocationMap({
  hotels,
  selectedHotelId,
  onSelectHotel,
  onOpenHotelMenu,
}: HotelLocationMapProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const focusedHotel =
    hotels.find((h) => h.id === hoveredId) ??
    hotels.find((h) => h.id === selectedHotelId) ??
    null;

  const maxScans = Math.max(...hotels.map((h) => h.totalScans), 1);

  return (
    <div className="relative flex flex-col lg:flex-row gap-4 h-full min-h-[380px]">
      {/* Stylized Vector Map */}
      <div className="relative flex-1 rounded-xl bg-[#0F1116] border border-[#232732] overflow-hidden flex items-center justify-center p-2 min-h-[340px]">
        {/* Subtle coordinate grid */}
        <div
          className="absolute inset-0 opacity-[0.18] pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #2D3342 1px, transparent 1px), linear-gradient(to bottom, #2D3342 1px, transparent 1px)',
            backgroundSize: '36px 36px',
          }}
        />
        <div className="absolute top-3 left-3 z-10 flex items-center gap-2 rounded-full bg-[#161920]/90 border border-[#2A2F3D] px-3 py-1 text-[11px] text-[#A6ADBC]">
          <span className="h-2 w-2 rounded-full bg-[#E07A3D] animate-pulse" />
          Live Partner Coverage · {hotels.length} properties
        </div>

        <svg
          viewBox="0 0 440 500"
          className="w-full max-w-[390px] h-[340px] lg:h-[370px] relative z-0"
          role="img"
          aria-label="Map of acquired hotel locations"
        >
          <defs>
            <radialGradient id="mapGlow" cx="50%" cy="50%" r="55%">
              <stop offset="0%" stopColor="#E07A3D" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#0F1116" stopOpacity="0" />
            </radialGradient>
            <filter id="pinGlow" x="-60%" y="-60%" width="220%" height="220%">
              <feGaussianBlur stdDeviation="4" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <circle cx="205" cy="250" r="190" fill="url(#mapGlow)" />

          {/* Stylized land contour */}
          <path
            d={INDIA_OUTLINE_PATH}
            fill="#171B23"
            stroke="#32394A"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />

          {/* Decorative latitude arcs */}
          <line x1="20" y1="150" x2="420" y2="150" stroke="#252A36" strokeDasharray="3 5" strokeWidth="0.8" />
          <line x1="20" y1="250" x2="420" y2="250" stroke="#252A36" strokeDasharray="3 5" strokeWidth="0.8" />
          <line x1="20" y1="350" x2="420" y2="350" stroke="#252A36" strokeDasharray="3 5" strokeWidth="0.8" />

          {/* Soft connecting network lines between hubs */}
          {hotels.map((hotel, idx) => {
            if (idx === 0) return null;
            const origin = projectLatLng(hotels[0].lat, hotels[0].lng);
            const pt = projectLatLng(hotel.lat, hotel.lng);
            return (
              <line
                key={`arc-${hotel.id}`}
                x1={origin.x}
                y1={origin.y}
                x2={pt.x}
                y2={pt.y}
                stroke="#E07A3D"
                strokeOpacity="0.16"
                strokeWidth="1"
                strokeDasharray="3 4"
              />
            );
          })}

          {/* Hotel Pins */}
          {hotels.map((hotel) => {
            const { x, y } = projectLatLng(hotel.lat, hotel.lng);
            const isSelected = selectedHotelId === hotel.id;
            const isHovered = hoveredId === hotel.id;
            const ratio = Math.max(0.25, hotel.totalScans / maxScans);
            const radius = 5.5 + ratio * 6;
            const pinColor = hotel.status === 'active' ? '#E07A3D' : '#2EC27E';

            return (
              <g
                key={hotel.id}
                className="cursor-pointer transition-transform"
                onMouseEnter={() => setHoveredId(hotel.id)}
                onMouseLeave={() => setHoveredId(null)}
                onClick={() => onSelectHotel(hotel)}
              >
                {/* Pulse ring */}
                <circle
                  cx={x}
                  cy={y}
                  r={radius + (isSelected || isHovered ? 10 : 5)}
                  fill={pinColor}
                  fillOpacity={isSelected || isHovered ? 0.28 : 0.14}
                />
                {/* Core marker */}
                <circle
                  cx={x}
                  cy={y}
                  r={isSelected || isHovered ? radius + 2 : radius}
                  fill={pinColor}
                  stroke="#0B0C0F"
                  strokeWidth="2"
                  filter="url(#pinGlow)"
                />
                {/* City label */}
                <text
                  x={x + radius + 8}
                  y={y + 4}
                  fill={isSelected || isHovered ? '#FFFFFF' : '#C3C9D6'}
                  fontSize={isSelected || isHovered ? '12' : '10.5'}
                  fontWeight={isSelected || isHovered ? '600' : '500'}
                  className="pointer-events-none select-none"
                >
                  {hotel.city}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Focused Hotel Inspector Panel */}
      <div className="w-full lg:w-[270px] flex flex-col gap-3">
        <div className="rounded-xl bg-[#0F1116] border border-[#232732] p-4 flex-1 flex flex-col">
          <div className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#7F8798] mb-3">
            Location Spotlight
          </div>

          {focusedHotel ? (
            <div className="flex flex-col flex-1 justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className="h-10 w-10 rounded-lg flex items-center justify-center font-modern text-sm font-bold text-white border border-white/10 shrink-0"
                      style={{ background: focusedHotel.coverGradient }}
                    >
                      {focusedHotel.logoInitials}
                    </div>
                    <div>
                      <div className="font-semibold text-sm text-white leading-tight">
                        {focusedHotel.name}
                      </div>
                      <div className="text-xs text-[#9BA1B0] flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 text-[#E07A3D]" />
                        {focusedHotel.city}, {focusedHotel.state}
                      </div>
                    </div>
                  </div>
                </div>

                <p className="text-xs text-[#8D95A5] leading-relaxed mb-3">
                  {focusedHotel.address}
                </p>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg bg-[#161922] border border-[#252A36] p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[#7E8696]">
                      Total Scans
                    </div>
                    <div className="text-base font-bold text-white mt-0.5 tabular-nums">
                      {focusedHotel.totalScans.toLocaleString()}
                    </div>
                  </div>
                  <div className="rounded-lg bg-[#161922] border border-[#252A36] p-2.5">
                    <div className="text-[10px] uppercase tracking-wider text-[#7E8696]">
                      Today
                    </div>
                    <div className="text-base font-bold text-[#E07A3D] mt-0.5 tabular-nums">
                      +{focusedHotel.todayScans.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between text-[11px] text-[#8E96A6]">
                  <span>
                    Tables: <strong className="text-white">{focusedHotel.tableCount}</strong>
                  </span>
                  <span>
                    Dishes: <strong className="text-white">{focusedHotel.menu.length}</strong>
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2 pt-2 border-t border-[#222631]">
                {onOpenHotelMenu && (
                  <button
                    onClick={() => onOpenHotelMenu(focusedHotel)}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#E07A3D] hover:bg-[#EE8A4E] text-[#0B0C0F] font-semibold text-xs py-2 px-3 transition cursor-pointer"
                  >
                    <QrCode className="w-3.5 h-3.5" />
                    Preview Guest QR Menu
                  </button>
                )}
                <button
                  onClick={() => onSelectHotel(focusedHotel)}
                  className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1A1E28] hover:bg-[#232836] text-white border border-[#2C3240] font-medium text-xs py-2 px-3 transition cursor-pointer"
                >
                  Open Hotel Dashboard
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-xs text-[#7E8696] flex-1 flex items-center justify-center text-center">
              Hover or click any pin on the map to inspect its location and QR scans.
            </div>
          )}
        </div>

        {/* City Pills */}
        <div className="rounded-xl bg-[#0F1116] border border-[#232732] p-3">
          <div className="flex flex-wrap gap-1.5">
            {hotels.map((h) => {
              const active = focusedHotel?.id === h.id;
              return (
                <button
                  key={h.id}
                  onClick={() => onSelectHotel(h)}
                  onMouseEnter={() => setHoveredId(h.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  className={`text-[11px] font-medium px-2.5 py-1 rounded-full border transition cursor-pointer ${
                    active
                      ? 'bg-[#E07A3D]/20 text-[#F2995A] border-[#E07A3D]/60'
                      : 'bg-[#161922] text-[#A2AAB9] border-[#262B38] hover:text-white'
                  }`}
                >
                  {h.city}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
