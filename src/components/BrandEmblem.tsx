import { useState } from 'react';

export const BRAND_EMBLEM_SRC = '/logo.png';

export type BrandEmblemVariant = 'header' | 'hero' | 'footer' | 'badge' | 'compact';

interface BrandEmblemProps {
  variant?: BrandEmblemVariant;
  lazy?: boolean;
  glow?: boolean;
  shimmer?: boolean;
  fadeIn?: boolean;
  className?: string;
}

const VARIANT_CONFIG: Record<
  BrandEmblemVariant,
  {
    dimensions: number;
    frameClass: string;
    paddingClass: string;
  }
> = {
  header: {
    dimensions: 42,
    frameClass: 'w-9 h-9 sm:w-10 sm:h-10 border-[1.5px]',
    paddingClass: 'p-0.5',
  },
  hero: {
    dimensions: 230,
    frameClass: 'w-20 h-20 sm:w-24 sm:h-24 lg:w-48 lg:h-48 xl:w-56 xl:h-56 border-2',
    paddingClass: 'p-1 lg:p-1.5',
  },
  footer: {
    dimensions: 84,
    frameClass: 'w-16 h-16 sm:w-18 sm:h-18 border-[1.5px]',
    paddingClass: 'p-1',
  },
  badge: {
    dimensions: 60,
    frameClass: 'w-11 h-11 sm:w-13 sm:h-13 border-[1.5px]',
    paddingClass: 'p-0.5',
  },
  compact: {
    dimensions: 42,
    frameClass: 'w-9 h-9 sm:w-10 sm:h-10 border-[1.5px]',
    paddingClass: 'p-0.5',
  },
};

export function BrandEmblem({
  variant = 'badge',
  lazy = false,
  glow = false,
  shimmer = false,
  fadeIn = false,
  className = '',
}: BrandEmblemProps) {
  const [imgError, setImgError] = useState(false);
  const config = VARIANT_CONFIG[variant];

  return (
    <span
      className={`relative inline-flex items-center justify-center shrink-0 rounded-full ${
        fadeIn ? 'hero-emblem-fade' : ''
      } ${className}`}
    >
      {glow && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-3 sm:-inset-5 rounded-full bg-[radial-gradient(circle,rgba(200,16,46,0.34)_0%,rgba(255,255,255,0.12)_48%,transparent_72%)] blur-md"
        />
      )}
      {shimmer && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 rounded-full bg-gradient-to-r from-[#C8102E] via-white/80 to-[#C8102E] opacity-45 blur-xs animate-gold-shimmer"
        />
      )}
      <span
        className={`relative inline-flex items-center justify-center rounded-full overflow-hidden bg-white border-[#C8102E] ring-2 ring-white/85 shadow-[0_8px_24px_-8px_rgba(200,16,46,0.38)] ${config.frameClass} ${config.paddingClass}`}
      >
        {imgError ? (
          <span className="font-display font-bold text-[#C8102E] text-xs sm:text-sm tracking-tight select-none">
            VB
          </span>
        ) : (
          <img
            src={BRAND_EMBLEM_SRC}
            alt="Victoria Butcheries Limited logo"
            width={config.dimensions}
            height={config.dimensions}
            loading={lazy ? 'lazy' : 'eager'}
            decoding="async"
            onError={() => setImgError(true)}
            className="w-full h-full rounded-full object-contain select-none"
          />
        )}
      </span>
    </span>
  );
}
