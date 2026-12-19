const LOGO_SRC = `${import.meta.env.BASE_URL}assets/aistudio/image_0bfb7c04.png`;

interface BrandLogoProps {
  variant?: 'header' | 'footer' | 'full';
  className?: string;
}

export function BrandLogo({ variant = 'header', className = '' }: BrandLogoProps) {
  if (variant === 'footer') {
    return (
      <div
        className={`inline-block bg-[#FAF7F2] px-4 py-3 border border-[#D4B475]/45 shadow-sm ${className}`}
      >
        <div className="relative w-[168px] aspect-[3/2] overflow-hidden">
          <img
            src={LOGO_SRC}
            alt="Furniture Art Luxury Showroom"
            className="absolute max-w-none w-[140.66%] h-[211.57%] -left-[20.33%] -top-[55.79%] brightness-[1.04] contrast-[1.06] mix-blend-multiply pointer-events-none select-none"
          />
        </div>
      </div>
    );
  }

  if (variant === 'full') {
    return (
      <div className={`relative aspect-[3/2] overflow-hidden mx-auto ${className || 'w-[180px]'}`}>
        <img
          src={LOGO_SRC}
          alt="Furniture Art Luxury Showroom"
          className="absolute max-w-none w-[140.66%] h-[211.57%] -left-[20.33%] -top-[55.79%] brightness-[1.04] contrast-[1.06] mix-blend-multiply pointer-events-none select-none"
        />
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-2.5 shrink-0 ${className}`}>
      <span className="relative w-[46px] h-[34px] sm:w-[52px] sm:h-[38px] overflow-hidden shrink-0">
        <img
          src={LOGO_SRC}
          alt="Furniture Art emblem"
          className="absolute max-w-none w-[256%] h-[345.95%] -left-[78%] -top-[95.27%] brightness-[1.04] contrast-[1.08] mix-blend-multiply pointer-events-none select-none"
        />
      </span>
      <span className="flex flex-col items-start leading-none text-left">
        <span className="font-display text-lg sm:text-[21px] font-semibold tracking-[0.13em] text-[#141210] whitespace-nowrap">
          FURNITURE ART
        </span>
        <span className="text-[9px] tracking-[0.24em] uppercase text-[#5C5349] mt-0.5 whitespace-nowrap">
          Luxury Showroom
        </span>
      </span>
    </span>
  );
}
