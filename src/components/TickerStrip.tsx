export function TickerStrip() {
  const items = [
    'Fresh Beef',
    'Prime Goat',
    'Farm & Kienyeji Chicken',
    'Delivered Across Kenya',
    'Hand-Trimmed Cuts',
    'Chilled Clean Preparation',
    'Quality You Can Trust',
  ];

  return (
    <div
      aria-label="Fresh Cuts Ticker"
      className="relative w-full overflow-hidden bg-[var(--brand-primary)] text-white py-3 border-y border-white/15 shadow-xs group select-none"
    >
      <div className="flex w-max animate-marquee group-hover:[animation-play-state:paused] group-active:[animation-play-state:paused]">
        {[...items, ...items, ...items].map((text, idx) => (
          <div key={idx} className="flex items-center mx-6 sm:mx-8 whitespace-nowrap">
            <span className="font-sans text-xs sm:text-[13px] font-bold tracking-[0.14em] uppercase text-white">
              {text}
            </span>
            <span className="ml-6 sm:ml-8 text-white/70 font-bold text-xs" aria-hidden="true">
              ◆
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
