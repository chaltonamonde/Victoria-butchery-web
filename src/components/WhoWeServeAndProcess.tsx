import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChefHat,
  ChevronDown,
  ClipboardList,
  Layers,
  PackageCheck,
  Phone,
  PhoneCall,
  Scale,
  ShoppingBag,
  Store,
  Truck,
  Utensils,
} from 'lucide-react';
import {
  BUSINESS_INFO,
  getNextTabIndex,
  resolveHorizontalSwipe,
} from '../lib/butcheryLogic';
import { SITE_IMAGES } from '../lib/images';
import { BrandSwoosh } from './BrandSwoosh';
import { ScrollReveal } from './ScrollReveal';
import type { ClientType } from '../types';

interface WhoWeServeAndProcessProps {
  onOrderNow: () => void;
  onSelectClientType: (clientType: ClientType) => void;
}

interface AudienceTab {
  id: 'households' | 'hotels' | 'supermarkets';
  clientType: ClientType;
  tabLabel: string;
  eyebrow: string;
  title: string;
  intro: string;
  benefits: {
    icon: typeof Scale;
    text: string;
  }[];
  howOrderingWorks: string;
  ctaLabel: string;
  image: string;
  imageAlt: string;
  imagePositionClass: string;
}

const AUDIENCE_CYCLE_MS = 6000;

const AUDIENCE_TABS: AudienceTab[] = [
  {
    id: 'households',
    clientType: 'Household',
    tabLabel: 'Households',
    eyebrow: 'Home Kitchens',
    title: 'Households',
    intro:
      'Fresh beef cuts, offal and soup, goat and mutton, capon poultry, and fish prepared cleanly for family meals.',
    benefits: [
      {
        icon: Scale,
        text: 'Exact kilogram weights from 0.25 kg up',
      },
      {
        icon: Utensils,
        text: 'Cut to your stew, choma, or mince notes',
      },
      {
        icon: PackageCheck,
        text: 'Neatly trimmed, packed, and kitchen-ready',
      },
    ],
    howOrderingWorks:
      'Send your kitchen list or order online, and our desk calls to confirm cuts, weights, and delivery details before dispatch.',
    ctaLabel: 'Order for home',
    image: SITE_IMAGES.serve.households,
    imageAlt:
      'Streetfront shop entrance and chilled glass counter window at Victoria Butcheries Limited welcoming home shoppers',
    imagePositionClass: 'object-[50%_45%]',
  },
  {
    id: 'hotels',
    clientType: 'Hotel',
    tabLabel: 'Hotels',
    eyebrow: 'Hospitality & Catering',
    title: 'Hotels & Restaurants',
    intro:
      'Consistent trim standards and dependable wholesale supply for hotel kitchens, restaurants, and caterers.',
    benefits: [
      {
        icon: ChefHat,
        text: "Portioned to your chef's menu specs",
      },
      {
        icon: ClipboardList,
        text: 'Wholesale beef, offal, mutton, poultry & fish',
      },
      {
        icon: PhoneCall,
        text: 'Direct phone coordination for restocks',
      },
    ],
    howOrderingWorks:
      'Request a call with your kitchen needs and estimated quantities—our team reaches out directly to confirm prep notes and dispatch.',
    ctaLabel: 'Request a kitchen call',
    image: SITE_IMAGES.serve.hotels,
    imageAlt:
      'Victoria Butcheries Limited staff in branded coat and coveralls cutting fresh wholesale orders inside the tiled prep room',
    imagePositionClass: 'object-[50%_32%]',
  },
  {
    id: 'supermarkets',
    clientType: 'Supermarket',
    tabLabel: 'Supermarkets',
    eyebrow: 'Retail Meat Counters',
    title: 'Supermarkets & Retail',
    intro:
      'Structured wholesale meat supply supporting supermarket butcheries and retail counters across Kenya.',
    benefits: [
      {
        icon: Store,
        text: 'Full retail counter cut range',
      },
      {
        icon: Layers,
        text: 'Uniform presentation for chilled displays',
      },
      {
        icon: Truck,
        text: 'Coordinated dispatch across Kenya',
      },
    ],
    howOrderingWorks:
      'Share your store location and counter needs, and our wholesale desk follows up directly to align cuts and delivery schedules.',
    ctaLabel: 'Discuss retail supply',
    image: SITE_IMAGES.serve.supermarkets,
    imageAlt:
      'Wide chilled glass meat display counters and cut guides inside Victoria Butcheries Limited',
    imagePositionClass: 'object-center',
  },
];

const PROCESS_STEPS = [
  {
    step: '01',
    icon: ShoppingBag,
    title: 'Select Cuts & Weight',
    description:
      'Browse our fresh cuts, choose your exact weight in kilograms, add custom butcher preparation notes, and generate an instant Digital Order Slip.',
  },
  {
    step: '02',
    icon: PhoneCall,
    title: 'We Call to Confirm',
    description:
      'Our dispatch desk calls you promptly to confirm your cuts, exact weights, delivery location across supported parts of Kenya, and preferred timing.',
  },
  {
    step: '03',
    icon: Truck,
    title: 'Cut Fresh & Delivered',
    description:
      'Your meat is trimmed fresh to specification, hygienically packed, and dispatched directly to your home, hotel kitchen, or retail counter.',
  },
] as const;

export function WhoWeServeAndProcess({
  onOrderNow,
  onSelectClientType,
}: WhoWeServeAndProcessProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHowOpen, setIsHowOpen] = useState(false);
  const [isCyclePaused, setIsCyclePaused] = useState(false);
  const [cycleTick, setCycleTick] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const activeAudience = AUDIENCE_TABS[activeIndex];
  const shouldPause = isCyclePaused || isHowOpen;

  // Auto-cycle smoothly across Households -> Hotels -> Supermarkets
  useEffect(() => {
    if (shouldPause) return;
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % AUDIENCE_TABS.length);
      setCycleTick((prev) => prev + 1);
    }, AUDIENCE_CYCLE_MS);

    return () => window.clearInterval(timer);
  }, [shouldPause]);

  const selectTab = (nextIndex: number, moveFocus: boolean = false) => {
    setActiveIndex(nextIndex);
    setIsHowOpen(false);
    setCycleTick((prev) => prev + 1);
    if (moveFocus) {
      tabRefs.current[nextIndex]?.focus();
    }
  };

  const handleTabKeyDown = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    idx: number
  ) => {
    let action: 'next' | 'prev' | 'first' | 'last' | null = null;
    if (e.key === 'ArrowRight') action = 'next';
    else if (e.key === 'ArrowLeft') action = 'prev';
    else if (e.key === 'Home') action = 'first';
    else if (e.key === 'End') action = 'last';

    if (!action) return;
    e.preventDefault();
    const nextIdx = getNextTabIndex(idx, AUDIENCE_TABS.length, action);
    selectTab(nextIdx, true);
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    setIsCyclePaused(true);
    const touch = e.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const touch = e.changedTouches[0];
    setIsCyclePaused(false);
    if (!start || !touch) return;
    const direction = resolveHorizontalSwipe(
      touch.clientX - start.x,
      touch.clientY - start.y
    );
    if (!direction) return;
    const nextIdx = getNextTabIndex(
      activeIndex,
      AUDIENCE_TABS.length,
      direction
    );
    selectTab(nextIdx, false);
  };

  return (
    <>
      {/* Who We Serve — Auto-Cycling Showcase with Live Progress Bar */}
      <section
        id="who-we-serve"
        aria-labelledby="who-we-serve-heading"
        onMouseEnter={() => setIsCyclePaused(true)}
        onMouseLeave={() => setIsCyclePaused(false)}
        className="scroll-mt-20 relative overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] py-8 md:py-20 transition-colors duration-200"
      >
        <BrandSwoosh
          variant="edge-right"
          className="hidden xl:block absolute top-10 -right-12 w-52 2xl:w-64 h-auto opacity-85"
        />
        <BrandSwoosh
          variant="edge-left"
          className="hidden xl:block absolute bottom-6 -left-12 w-48 2xl:w-56 h-auto opacity-80"
        />

        <div className="relative z-10 w-full site-container">
          {/* Centered Header + Pill Tabs with Integrated Live Progress Indicator */}
          <div className="text-center">
            <div className="inline-flex items-center gap-2.5">
              <span className="h-px w-6 sm:w-8 bg-[var(--brand-gold)]" aria-hidden="true" />
              <p className="vb-eyebrow">WHO WE SERVE</p>
              <span className="h-px w-6 sm:w-8 bg-[var(--brand-gold)]" aria-hidden="true" />
            </div>

            <h2
              id="who-we-serve-heading"
              className="mt-1.5 md:mt-2 font-display text-[clamp(1.55rem,3.6vw,2.65rem)] font-bold text-[var(--text-primary)] leading-tight tracking-tight"
            >
              From Home Kitchens to Commercial Counters
            </h2>

            <div className="mt-4 sm:mt-7 flex justify-center">
              <div
                role="tablist"
                aria-label="Who we serve"
                data-testid="serve-tablist"
                className="grid grid-cols-3 sm:inline-flex w-full max-w-[390px] sm:w-auto sm:max-w-none items-center gap-1 p-1 sm:p-1.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-subtle)] shadow-sm"
              >
                {AUDIENCE_TABS.map((tab, idx) => {
                  const isSelected = idx === activeIndex;
                  return (
                    <button
                      key={tab.id}
                      ref={(el) => {
                        tabRefs.current[idx] = el;
                      }}
                      id={`serve-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={isSelected}
                      aria-controls={`serve-panel-${tab.id}`}
                      tabIndex={isSelected ? 0 : -1}
                      onClick={() => selectTab(idx, false)}
                      onKeyDown={(e) => handleTabKeyDown(e, idx)}
                      className={`relative overflow-hidden min-h-[44px] sm:min-h-[42px] px-1.5 sm:px-6 rounded-full text-[13px] sm:text-sm font-semibold whitespace-nowrap transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold)] cursor-pointer ${isSelected
                        ? 'bg-[var(--brand-primary)] text-white border border-[var(--brand-gold)]/70 shadow-sm'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                        }`}
                    >
                      <span className="relative z-10">{tab.tabLabel}</span>
                      {isSelected && (
                        <span
                          aria-hidden="true"
                          key={`${tab.id}-${cycleTick}-${shouldPause ? 'paused' : 'live'}`}
                          style={{
                            animation: shouldPause
                              ? 'none'
                              : `progressFill ${AUDIENCE_CYCLE_MS}ms linear forwards`,
                          }}
                          className={`absolute bottom-0 inset-x-0 h-[2.5px] origin-left bg-[var(--brand-gold-light)] ${shouldPause ? 'scale-x-100 opacity-60' : ''
                            }`}
                        />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Active Showcase Card with Live Ken Burns Motion & Top Progress Bar */}
          <div
            role="tabpanel"
            id={`serve-panel-${activeAudience.id}`}
            aria-labelledby={`serve-tab-${activeAudience.id}`}
            tabIndex={0}
            data-testid="serve-active-panel"
            data-active-audience={activeAudience.id}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onFocus={() => setIsCyclePaused(true)}
            onBlur={() => setIsCyclePaused(false)}
            className="mt-4 sm:mt-8 relative group vb-card rounded-3xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 touch-pan-y focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold)]"
          >
            {/* Top Full-Card Live Cycle Progress Hairline */}
            <div
              aria-hidden="true"
              className="absolute top-0 inset-x-0 h-[2px] bg-[var(--border-subtle)]/40 z-20 overflow-hidden"
            >
              <div
                key={`card-bar-${activeAudience.id}-${cycleTick}-${shouldPause ? 'paused' : 'live'}`}
                style={{
                  animation: shouldPause
                    ? 'none'
                    : `progressFill ${AUDIENCE_CYCLE_MS}ms linear forwards`,
                }}
                className={`h-full w-full origin-left bg-gradient-to-r from-[var(--brand-primary)] via-[var(--brand-gold)] to-[var(--brand-gold-light)] ${shouldPause ? 'scale-x-100 opacity-50' : ''
                  }`}
              />
            </div>

            {/* Left (Desktop) / Top (Phones): Live Crossfading + Zooming Photo */}
            <div
              data-testid="serve-photo-stage"
              className="relative h-[185px] sm:h-[260px] lg:h-full lg:min-h-[440px] lg:col-span-6 overflow-hidden bg-[#161212]"
            >
              {AUDIENCE_TABS.map((tab, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <img
                    key={isActive ? `${tab.id}-${cycleTick}` : tab.id}
                    src={tab.image}
                    alt={tab.imageAlt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    aria-hidden={!isActive}
                    className={`absolute inset-0 w-full h-full object-cover ${tab.imagePositionClass} transition-opacity duration-500 ease-out motion-reduce:transition-none motion-reduce:transform-none ${isActive
                      ? 'opacity-100 animate-live-slide-zoom'
                      : 'opacity-0 pointer-events-none scale-105'
                      }`}
                  />
                );
              })}

              <div
                aria-hidden="true"
                className="lg:hidden absolute inset-0 bg-gradient-to-t from-[#161212]/92 via-[#161212]/35 to-transparent"
              />
              <div className="lg:hidden absolute inset-x-0 bottom-0 px-5 pb-4 pt-8 flex items-end justify-between gap-3">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold-light)]">
                    {activeAudience.eyebrow}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-white leading-tight">
                    {activeAudience.title}
                  </h3>
                </div>
                <span className="font-mono tabular-nums text-xs text-[var(--brand-cream)]/85">
                  0{activeIndex + 1} / 0{AUDIENCE_TABS.length}
                </span>
              </div>
            </div>

            {/* Right (Desktop) / Bottom (Phones): Editorial Details */}
            <div
              key={activeAudience.id}
              data-testid="serve-content-card"
              className="lg:col-span-6 p-4 sm:p-8 lg:p-10 flex flex-col justify-between gap-4 sm:gap-5 serve-panel-crossfade"
            >
              <div>
                <div className="hidden lg:block">
                  <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-[var(--border-subtle)]">
                    <p className="vb-eyebrow">{activeAudience.eyebrow}</p>
                    <span className="font-mono tabular-nums text-xs font-semibold text-[var(--text-muted)]">
                      0{activeIndex + 1} / 0{AUDIENCE_TABS.length}
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-3xl font-bold text-[var(--text-primary)] tracking-tight">
                    {activeAudience.title}
                  </h3>

                  <p className="mt-2.5 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                    {activeAudience.intro}
                  </p>
                </div>

                <ul className="space-y-2.5 sm:space-y-3 lg:mt-6">
                  {activeAudience.benefits.map((benefit) => {
                    const Icon = benefit.icon;
                    return (
                      <li
                        key={benefit.text}
                        className="flex items-center gap-3"
                      >
                        <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl vb-surface-muted text-[var(--brand-red-ink)] shrink-0">
                          <Icon className="w-4 h-4" aria-hidden="true" />
                        </span>
                        <span className="text-sm font-medium text-[var(--text-primary)] leading-snug">
                          {benefit.text}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4 sm:mt-5 pt-2.5 sm:pt-3.5 border-t border-[var(--border-subtle)]">
                  <button
                    type="button"
                    aria-expanded={isHowOpen}
                    aria-controls="serve-how-ordering-panel"
                    onClick={() => setIsHowOpen((prev) => !prev)}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 text-sm sm:text-[13px] font-semibold text-[var(--brand-accent-ink)] hover:underline decoration-[var(--brand-gold)] underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold)] cursor-pointer"
                  >
                    <span>How ordering works</span>
                    <ChevronDown
                      className={`w-4 h-4 sm:w-3.5 sm:h-3.5 transition-transform duration-200 motion-reduce:transition-none ${isHowOpen ? 'rotate-180' : ''
                        }`}
                      aria-hidden="true"
                    />
                  </button>

                  {isHowOpen && (
                    <div
                      id="serve-how-ordering-panel"
                      data-testid="serve-how-ordering-panel"
                      className="mt-2 rounded-xl vb-surface-muted px-4 py-3 text-sm sm:text-[13px] text-[var(--text-secondary)] leading-relaxed"
                    >
                      {activeAudience.howOrderingWorks}
                    </div>
                  )}
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  data-testid="serve-cta-button"
                  onClick={() => onSelectClientType(activeAudience.clientType)}
                  className="vb-btn-primary px-6 py-3 min-h-[46px] text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold)] whitespace-nowrap cursor-pointer"
                >
                  <span>{activeAudience.ctaLabel}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>

                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {AUDIENCE_TABS.map((tab, idx) => (
                    <span
                      key={tab.id}
                      className={`h-1.5 rounded-full transition-all duration-300 ${idx === activeIndex
                        ? 'w-6 bg-[var(--brand-primary)] dark:bg-[var(--brand-gold-light)]'
                        : 'w-1.5 bg-[var(--border-strong)]'
                        }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works — Alternating Dark Luxury Timeline Band */}
      <section
        id="how-it-works"
        className="scroll-mt-20 relative overflow-hidden vb-dark-stage text-[var(--brand-cream)]"
      >
        <div aria-hidden="true" className="vb-gold-hairline" />

        <div className="w-full site-container py-8 md:py-20">
          <ScrollReveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6 pb-6 md:pb-10 border-b border-[var(--brand-gold)]/22">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5 mb-2">
                  <span className="h-px w-6 bg-[var(--brand-gold)]" aria-hidden="true" />
                  <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold-light)]">
                    Simple Three-Step Fulfilment
                  </p>
                </div>
                <h2 className="font-display text-[clamp(1.6rem,3.6vw,2.65rem)] font-bold text-white tracking-tight leading-tight">
                  How Ordering Works
                </h2>
                <p className="mt-2 text-sm sm:text-base text-[var(--brand-cream)]/80 leading-relaxed">
                  From selecting your cuts to doorstep delivery across Kenya, every order is personally confirmed by phone before cutting begins.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 shrink-0">
                <button
                  type="button"
                  onClick={onOrderNow}
                  className="vb-btn-primary px-5 sm:px-6 py-3 min-h-[46px] text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Start Your Order</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
                <a
                  href={`tel:+${BUSINESS_INFO.primaryPhoneRaw}`}
                  className="inline-flex items-center gap-2 px-4 sm:px-5 py-3 min-h-[46px] rounded-full border border-[var(--brand-gold)]/65 bg-white/[0.04] hover:bg-[var(--brand-primary)] text-[var(--brand-cream)] hover:text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                >
                  <Phone className="w-4 h-4 text-[var(--brand-gold-light)] shrink-0" aria-hidden="true" />
                  <span className="font-mono tabular-nums">{BUSINESS_INFO.primaryPhoneDisplay}</span>
                </a>
                <span className="md:hidden ml-auto text-sm font-medium text-[var(--brand-cream)]/70">
                  Swipe steps →
                </span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal>
            <ol className="relative mt-6 md:mt-10 flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-1 md:pb-0 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {/* Desktop Connecting Gold Track */}
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-11 left-[16%] right-[16%] h-px bg-gradient-to-r from-[var(--brand-gold)]/20 via-[var(--brand-gold)]/65 to-[var(--brand-gold)]/20 pointer-events-none"
              />

              {PROCESS_STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <li
                    key={item.step}
                    className="relative w-[80vw] max-w-[305px] md:w-auto md:max-w-none shrink-0 snap-center vb-dark-glass-card rounded-2xl p-5 sm:p-7 flex flex-col hover:border-[var(--brand-gold)]/55 transition-colors duration-200"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="inline-flex items-center justify-center w-11 h-11 rounded-2xl bg-[var(--brand-primary)]/70 border border-[var(--brand-gold)]/50 text-[var(--brand-gold-light)] shadow-md">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </span>
                      <span className="font-mono tabular-nums text-xs font-bold px-3 py-1 rounded-full bg-white/[0.06] border border-[var(--brand-gold)]/35 text-[var(--brand-gold-light)]">
                        STEP {item.step}
                      </span>
                    </div>

                    <h3 className="mt-4 md:mt-5 font-display text-xl sm:text-2xl font-bold text-white">
                      {item.title}
                    </h3>
                    <p className="mt-2 md:mt-2.5 text-sm text-[var(--brand-cream)]/82 leading-relaxed">
                      {item.description}
                    </p>
                  </li>
                );
              })}
            </ol>
          </ScrollReveal>
        </div>

        <div aria-hidden="true" className="vb-gold-hairline" />
      </section>
    </>
  );
}
