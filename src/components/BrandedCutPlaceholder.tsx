import { BrandEmblem } from './BrandEmblem';

interface BrandedCutPlaceholderProps {
  title: string;
  category: string;
  compact?: boolean;
  className?: string;
}

export function BrandedCutPlaceholder({
  title,
  category,
  compact = false,
  className = '',
}: BrandedCutPlaceholderProps) {
  return (
    <div
      className={`relative w-full h-full overflow-hidden bg-gradient-to-br from-[#181A20] via-[#121316] to-[#1D0B10] flex flex-col items-center justify-center p-3 text-center select-none ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-10 -right-10 w-32 h-32 rounded-full bg-[radial-gradient(circle,rgba(200,16,46,0.34)_0%,transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-10 -left-10 w-28 h-28 rounded-full bg-[radial-gradient(circle,rgba(200,16,46,0.22)_0%,transparent_70%)]"
      />

      <div className="relative z-10 flex flex-col items-center gap-1.5 sm:gap-2">
        <BrandEmblem variant="compact" lazy />
        <p className="text-[9.5px] sm:text-[10px] font-bold uppercase tracking-[0.18em] text-[#FF8597]">
          {category}
        </p>
        {!compact && (
          <p className="font-display text-sm sm:text-base font-bold text-white leading-tight line-clamp-1">
            {title}
          </p>
        )}
        <span className="px-2 py-0.5 rounded-full bg-white/[0.08] border border-white/15 text-[9.5px] font-medium text-white/75">
          Fresh Cut Photo Coming Soon
        </span>
      </div>
    </div>
  );
}
