import { ArrowRight, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '../lib/butcheryLogic';
import { SITE_IMAGES } from '../lib/images';
import { BrandEmblem } from './BrandEmblem';

interface HeroSectionProps {
  onOrderNow: () => void;
}

export function HeroSection({ onOrderNow }: HeroSectionProps) {
  return (
    <div id="top">
      <section className="hero-fullscreen relative overflow-hidden bg-[var(--chrome-dark)] flex items-center border-b border-[var(--brand-gold)]/40">
        {/* Background photo with Ken Burns zoom effect */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={SITE_IMAGES.hero}
            alt="Fresh marbled beef steaks and butcher cuts prepared at Victoria Butcheries Limited"
            referrerPolicy="no-referrer"
            fetchPriority="high"
            decoding="async"
            className="w-full h-full object-cover object-center animate-ken-burns will-change-transform"
          />
        </div>

        {/* Directional dark charcoal scrim ensuring crisp readable text */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#161212]/95 via-[#161212]/84 to-[#161212]/48 sm:from-[#161212]/95 sm:via-[#161212]/72 sm:to-[#161212]/28"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#161212]/80 to-transparent"
        />

        <div className="relative z-10 w-full site-container pt-8 pb-24 sm:py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-8 lg:gap-12">
            <div className="lg:col-span-7 max-w-2xl">
              {/* Compact Mobile/Tablet Emblem + Eyebrow */}
              <div className="flex items-center gap-3 sm:gap-3.5 mb-3 sm:mb-4 animate-in fade-in slide-in-from-bottom-3 duration-600">
                <div className="lg:hidden shrink-0">
                  <BrandEmblem variant="hero" glow shimmer fadeIn />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="h-px w-5 sm:w-7 bg-[var(--brand-gold)] shrink-0" aria-hidden="true" />
                    <p className="text-[10px] sm:text-xs font-bold tracking-[0.2em] text-[var(--brand-gold-light)] uppercase">
                      Fresh Meat Delivery Across Kenya
                    </p>
                  </div>
                  <p className="lg:hidden text-xs font-medium text-[var(--brand-cream)]/80 truncate">
                    Victoria Butcheries Limited
                  </p>
                </div>
              </div>

              <h1 className="font-display font-bold text-[var(--brand-cream)] tracking-tight leading-[1.05] animate-in fade-in slide-in-from-bottom-4 duration-700 delay-100">
                <span className="block text-[clamp(2rem,5.5vw,4rem)] leading-none">
                  Victoria Butcheries
                </span>
                <span className="mt-1.5 block text-xs sm:text-sm font-semibold tracking-[0.24em] uppercase text-[var(--brand-gold-light)]">
                  Limited
                </span>
              </h1>

              <p className="mt-3 sm:mt-4 text-base sm:text-xl font-medium text-white leading-snug [text-wrap:balance] animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                &ldquo;{BUSINESS_INFO.tagline}&rdquo;
              </p>

              <p className="mt-2.5 sm:mt-3.5 text-sm sm:text-base text-[var(--brand-cream)]/85 leading-relaxed max-w-xl animate-in fade-in slide-in-from-bottom-4 duration-700 delay-300">
                Order fresh beef, goat, chicken, and pork by exact kilogram weight, trimmed to your cut instructions and delivered promptly.
              </p>

              <div className="mt-6 sm:mt-8 flex flex-wrap items-center gap-3.5 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-400">
                <button
                  type="button"
                  onClick={onOrderNow}
                  data-testid="hero-order-button"
                  className="vb-btn-primary px-6 py-3.5 min-h-[48px] text-xs sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] whitespace-nowrap shrink-0 cursor-pointer shadow-lg"
                >
                  <span>Order Fresh Meat Now</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                <a
                  href={`tel:+${BUSINESS_INFO.primaryPhoneRaw}`}
                  className="inline-flex items-center gap-2 px-5 py-3.5 min-h-[48px] rounded-full bg-[var(--chrome-dark)]/80 text-[var(--brand-cream)] text-xs sm:text-sm font-semibold border border-[var(--brand-gold)]/75 hover:bg-[var(--brand-primary)] hover:border-[var(--brand-gold-light)] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] transition-colors duration-200 whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4 text-[var(--brand-gold-light)] shrink-0" aria-hidden="true" />
                  <span className="font-mono tabular-nums tracking-wide">
                    {BUSINESS_INFO.primaryPhoneDisplay}
                  </span>
                </a>
              </div>
            </div>

            {/* Desktop Prominent Crest Emblem with Soft Antique Gold Glow & Shimmer */}
            <div className="hidden lg:flex lg:col-span-5 items-center justify-center">
              <div className="relative flex flex-col items-center">
                <BrandEmblem variant="hero" glow shimmer fadeIn />
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
