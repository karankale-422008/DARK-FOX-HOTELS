interface FoxLogoProps {
  className?: string;
  showWordmark?: boolean;
  size?: number;
}

export function FoxLogo({ className = '', showWordmark = true, size = 32 }: FoxLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div
        style={{ width: size, height: size }}
        className="relative flex items-center justify-center rounded-xl bg-gradient-to-br from-[#231A15] to-[#121318] border border-[#E07A3D]/40 shadow-[0_0_20px_rgba(224,122,61,0.18)] shrink-0"
      >
        <svg
          width={Math.round(size * 0.68)}
          height={Math.round(size * 0.68)}
          viewBox="0 0 32 32"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Minimal geometric fox head */}
          <path
            d="M6 6L13 11.5H19L26 6L24.5 18.5L16 26.5L7.5 18.5L6 6Z"
            fill="#1D1F26"
            stroke="#E07A3D"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M6 6L12.5 14L7.5 18.5L6 6Z"
            fill="#E07A3D"
            fillOpacity="0.88"
          />
          <path
            d="M26 6L19.5 14L24.5 18.5L26 6Z"
            fill="#F2995A"
            fillOpacity="0.72"
          />
          <path
            d="M12.5 14L16 26.5L19.5 14L16 16.5L12.5 14Z"
            fill="#F4F5F7"
            fillOpacity="0.92"
          />
          <circle cx="16" cy="24.3" r="1.4" fill="#0B0C0F" />
        </svg>
      </div>
      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="font-modern text-[15px] font-bold tracking-[0.06em] text-white uppercase">
            Dark <span className="text-[#E07A3D]">Fox</span>
          </span>
          <span className="text-[10px] font-medium tracking-[0.12em] text-[#8B92A2] uppercase mt-0.5">
            Menu OS
          </span>
        </div>
      )}
    </div>
  );
}
