import { useEffect, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  Phone,
  PhoneCall,
  Scale,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { BUSINESS_INFO } from '../lib/butcheryLogic';
import { SITE_IMAGES } from '../lib/images';
import { BrandEmblem } from './BrandEmblem';

interface HeroSectionProps {
  onOrderNow: () => void;
  onExploreBelow?: () => void;
}

interface HeroSlide {
  id: string;
  src: string;
  alt: string;
  eyebrow: string;
  title: string;
  caption: string;
  objectPosition: string;
}

const HERO_SLIDES: HeroSlide[] = [
  {
    id: 'prime-cuts',
    src: SITE_IMAGES.hero,
    alt: 'Fresh beef steaks, bone-in ribs, and liver trays inside the Victoria Butcheries Limited chilled display counter',
    eyebrow: 'Signature Selection',
    title: 'Hand-Trimmed Prime Cuts',
    caption: 'Fresh beef, goat, and chicken portioned to your exact kilogram weight.',
    objectPosition: 'object-[50%_62%]',
  },
  {
    id: 'chilled-counters',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_12.24.51_PM_25bad9c8.jpeg',
    alt: 'Victoria Butcheries Limited chilled glass display counters and weighing station',
    eyebrow: 'Inside Our Butchery',
    title: 'Temperature-Controlled Counters',
    caption: 'Chilled glass displays, white-tiled preparation rooms, and digital precision scales.',
    objectPosition: 'object-center',
  },
  {
    id: 'chef-supply',
    src: SITE_IMAGES.serve.hotels,
    alt: 'Victoria Butcheries Limited butchers preparing and sawing fresh meat orders inside the white-tiled cutting room',
    eyebrow: 'Hospitality & Retail',
    title: 'Trusted by Chefs & Kitchens',
    caption: 'Consistent trim specifications for homes, hotels, restaurants, and supermarkets.',
    objectPosition: 'object-[50%_32%]',
  },
  {
    id: 'dispatch-fleet',
    src: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_12.24.52_PM__2__dbcc45eb.jpeg',
    alt: 'Victoria Butcheries Limited dedicated meat distribution fleet ready for dispatch',
    eyebrow: 'Nationwide Logistics',
    title: 'Direct Kenya-Wide Dispatch',
    caption: 'Every order confirmed by phone before cutting and dispatched fresh to your door.',
    objectPosition: 'object-center',
  },
];

const HERO_SLIDE_DURATION_MS = 5800;

const TRUST_PILLARS = [
  { icon: Scale, label: '0.25 kg+ Precision', detail: 'Exact weight & custom prep' },
  { icon: ShieldCheck, label: 'Chilled Clean Prep', detail: 'Hygienic white-tiled room' },
  { icon: PhoneCall, label: 'Phone-Confirmed', detail: 'Verified before cutting' },
  { icon: Truck, label: 'Kenya-Wide Dispatch', detail: 'Homes, hotels & retail' },
] as const;

export function HeroSection({ onOrderNow, onExploreBelow }: HeroSectionProps) {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [cycleTick, setCycleTick] = useState(0);

  useEffect(() => {
    if (isPaused) return;
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % HERO_SLIDES.length);
      setCycleTick((prev) => prev + 1);
    }, HERO_SLIDE_DURATION_MS);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  const handleSelectSlide = (index: number) => {
    setActiveSlide(index);
    setCycleTick((prev) => prev + 1);
  };

  const handleScrollDown = () => {
    if (onExploreBelow) {
      onExploreBelow();
      return;
    }
    const el = document.getElementById('products');
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    el?.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth', block: 'start' });
  };

  const currentSlide = HERO_SLIDES[activeSlide];

  return (
    <div id="top">
      <section
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className="hero-fullscreen relative overflow-hidden bg-[#121316] flex flex-col justify-between"
      >
        {/* Multi-Slide Auto-Crossfading Live Photography Backdrop */}
        <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
          {HERO_SLIDES.map((slide, idx) => {
            const isActive = idx === activeSlide;
            return (
              <div
                key={slide.id}
                className={`absolute inset-0 transition-opacity duration-1000 ease-out ${isActive ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
                  }`}
              >
                <img
                  key={isActive ? `${slide.id}-${cycleTick}` : slide.id}
                  src={slide.src}
                  alt={slide.alt}
                  referrerPolicy="no-referrer"
                  fetchPriority={idx === 0 ? 'high' : 'auto'}
                  loading={idx === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                  className={`w-full h-full object-cover ${slide.objectPosition} will-change-transform ${isActive ? 'animate-live-slide-zoom' : 'scale-105'
                    }`}
                />
              </div>
            );
          })}
        </div>

        {/* High-Contrast Executive Scrims with Victoria Crimson Accent */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-gradient-to-r from-[#111317]/96 via-[#111317]/82 to-[#111317]/38 sm:from-[#111317]/95 sm:via-[#111317]/75 sm:to-[#111317]/26"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 z-10 bg-[radial-gradient(circle_at_16%_32%,rgba(200,16,46,0.28),transparent_52%)]"
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-10 h-40 bg-gradient-to-t from-[#111317] via-[#111317]/75 to-transparent"
        />

        {/* Main Hero Centerpiece — Balanced Vertically for Laptop & Desktop Viewports */}
        <div className="relative z-20 w-full site-container py-5 sm:py-7 lg:py-8 my-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6 lg:gap-10">
            {/* Left Editorial Column */}
            <div className="lg:col-span-7 max-w-2xl">
              {/* Live Dispatch Operational Pill */}
              <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/[0.08] backdrop-blur-md border border-white/20 mb-4 animate-in fade-in slide-in-from-bottom-3 duration-500">
                <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C8102E] opacity-80" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#FF4D67]" />
                </span>
                <span className="text-[10.5px] sm:text-[11px] font-bold tracking-[0.18em] uppercase text-white">
                  Fresh Meat Dispatch · Across Kenya
                </span>
              </div>

              <div className="flex items-center gap-3.5 mb-2 lg:mb-0">
                <div className="lg:hidden shrink-0">
                  <BrandEmblem variant="badge" glow shimmer fadeIn />
                </div>
                <h1 className="font-display font-bold text-white tracking-tight leading-[1.03] animate-in fade-in slide-in-from-bottom-4 duration-700 delay-75">
                  <span className="block text-[clamp(2.05rem,5.1vw,4.05rem)] leading-none">
                    Victoria Butcheries
                  </span>
                  <span className="mt-2 inline-flex items-center gap-2.5 text-xs sm:text-sm font-bold tracking-[0.28em] uppercase text-[#FF6B81]">
                    <span className="h-[2px] w-7 sm:w-9 bg-[#C8102E]" aria-hidden="true" />
                    <span>Limited</span>
                  </span>
                </h1>
              </div>

              <p className="mt-3.5 sm:mt-4 text-base sm:text-xl font-medium text-white/95 leading-snug [text-wrap:balance] animate-in fade-in slide-in-from-bottom-4 duration-700 delay-150">
                &ldquo;{BUSINESS_INFO.tagline}&rdquo;
              </p>

              <p className="mt-2 sm:mt-3 text-sm sm:text-base text-white/82 leading-relaxed max-w-xl animate-in fade-in slide-in-from-bottom-4 duration-700 delay-200">
                Order fresh beef, goat, and chicken by exact kilogram weight—hand-trimmed to your preparation notes in our chilled shop and delivered promptly.
              </p>

              {/* Primary & Direct Desk CTAs */}
              <div className="mt-5 sm:mt-6 flex flex-wrap items-center gap-3 animate-in fade-in slide-in-from-bottom-5 duration-700 delay-300">
                <button
                  type="button"
                  onClick={onOrderNow}
                  data-testid="hero-order-button"
                  className="vb-btn-primary px-6 sm:px-7 py-3 min-h-[46px] text-xs sm:text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white whitespace-nowrap shrink-0 cursor-pointer hover:-translate-y-0.5"
                >
                  <span>Order Fresh Meat Now</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                <a
                  href={`tel:+${BUSINESS_INFO.primaryPhoneRaw}`}
                  className="inline-flex items-center gap-2.5 px-5 py-3 min-h-[46px] rounded-full bg-white text-[#111827] text-xs sm:text-sm font-bold border border-white hover:bg-[#C8102E] hover:border-[#C8102E] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white transition-all duration-200 whitespace-nowrap shrink-0 shadow-sm"
                >
                  <Phone className="w-4 h-4 text-[#C8102E] group-hover:text-white shrink-0 transition-colors" aria-hidden="true" />
                  <span className="font-mono tabular-nums tracking-wide">
                    {BUSINESS_INFO.primaryPhoneDisplay}
                  </span>
                </a>
              </div>

              {/* Mobile Live Scene Switcher */}
              <div className="mt-4 lg:hidden flex items-center gap-2">
                <div className="flex items-center gap-0.5" role="tablist" aria-label="Hero showcase scenes">
                  {HERO_SLIDES.map((slide, idx) => {
                    const isActive = idx === activeSlide;
                    return (
                      <button
                        key={slide.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Show scene: ${slide.title}`}
                        onClick={() => handleSelectSlide(idx)}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center cursor-pointer"
                      >
                        <span
                          className={`block h-1.5 rounded-full transition-all duration-300 ${isActive
                              ? 'w-7 bg-[#C8102E]'
                              : 'w-2.5 bg-white/35 hover:bg-white/60'
                            }`}
                        />
                      </button>
                    );
                  })}
                </div>
                <span className="text-sm font-medium text-white/85 truncate">
                  {currentSlide.title}
                </span>
              </div>
            </div>

            {/* Right Desktop Column: Official White-Framed Crest Emblem + Live Scene Glass Card */}
            <div className="hidden lg:flex lg:col-span-5 flex-col items-end justify-center">
              <div className="w-full max-w-[340px] flex flex-col items-center">
                <BrandEmblem variant="hero" glow shimmer fadeIn />

                {/* Floating Live Scene Caption & Interactive Progress Switcher */}
                <div className="mt-4 w-full rounded-2xl bg-[#111317]/80 backdrop-blur-md border border-white/18 p-4 shadow-[0_20px_50px_-20px_rgba(0,0,0,0.85)]">
                  <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-[0.2em] text-[#FF6B81]">
                    <span>{currentSlide.eyebrow}</span>
                    <span className="font-mono tabular-nums text-white/70">
                      0{activeSlide + 1} / 0{HERO_SLIDES.length}
                    </span>
                  </div>

                  <p
                    key={currentSlide.id}
                    className="mt-1 font-display text-base xl:text-lg font-bold text-white leading-snug animate-in fade-in duration-300"
                  >
                    {currentSlide.title}
                  </p>
                  <p className="mt-1 text-xs text-white/80 leading-relaxed">
                    {currentSlide.caption}
                  </p>

                  {/* 4 Progress Bars */}
                  <div
                    className="mt-3 grid grid-cols-4 gap-1.5"
                    role="tablist"
                    aria-label="Choose hero scene"
                  >
                    {HERO_SLIDES.map((slide, idx) => {
                      const isActive = idx === activeSlide;
                      return (
                        <button
                          key={slide.id}
                          type="button"
                          role="tab"
                          aria-selected={isActive}
                          aria-label={`Scene ${idx + 1}: ${slide.title}`}
                          onClick={() => handleSelectSlide(idx)}
                          className="group py-1 cursor-pointer focus-visible:outline-2 focus-visible:outline-white rounded"
                        >
                          <span className="block h-1 w-full rounded-full bg-white/20 overflow-hidden">
                            {isActive ? (
                              <span
                                key={`${slide.id}-${cycleTick}-${isPaused ? 'paused' : 'live'}`}
                                style={{
                                  animation: isPaused
                                    ? 'none'
                                    : `progressFill ${HERO_SLIDE_DURATION_MS}ms linear forwards`,
                                }}
                                className={`block h-full w-full origin-left rounded-full bg-[#C8102E] ${isPaused ? 'scale-x-100' : ''
                                  }`}
                              />
                            ) : (
                              <span className="block h-full w-full scale-x-0 group-hover:scale-x-100 bg-white/50 transition-transform origin-left duration-200" />
                            )}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Glass Trust & Dispatch Bar + Animated Scroll Cue */}
        <div className="relative z-20 w-full site-container pb-4 sm:pb-5 pt-1">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            {/* Frosted Glass Trust Bar */}
            <div className="flex-1 grid grid-cols-2 md:grid-cols-4 gap-2 sm:gap-3 rounded-2xl bg-white/[0.07] backdrop-blur-md border border-white/15 px-3.5 py-2.5 sm:px-5 sm:py-3">
              {TRUST_PILLARS.map((pillar) => {
                const Icon = pillar.icon;
                return (
                  <div key={pillar.label} className="flex items-center gap-2.5 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-[#C8102E] text-white inline-flex items-center justify-center shrink-0 shadow-xs">
                      <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm sm:text-xs font-semibold text-white leading-tight">
                        {pillar.label}
                      </p>
                      <p className="hidden sm:block text-[10.5px] text-white/70 truncate">
                        {pillar.detail}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Animated Scroll Cue */}
            <button
              type="button"
              onClick={handleScrollDown}
              aria-label="Scroll down to explore fresh cuts"
              className="hidden sm:inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-white hover:bg-[#C8102E] text-[#111827] hover:text-white border border-white hover:border-[#C8102E] text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-sm"
            >
              <span className="tracking-wider uppercase text-[10.5px]">Explore Cuts</span>
              <ChevronDown className="w-4 h-4 text-[#C8102E] group-hover:text-white animate-scroll-cue" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
