import { useMemo, useState } from 'react';
import { ArrowRight, Loader2, MessageCircle, Phone } from 'lucide-react';
import {
  buildBulkOrderWhatsAppUrl,
  BUSINESS_INFO,
  MEAT_CATEGORIES,
} from '../lib/butcheryLogic';
import { CATEGORY_PHOTO_META, resolveSafeImageUrl, SITE_IMAGES, type ImageKey } from '../lib/images';
import { BrandSwoosh } from './BrandSwoosh';
import { ScrollReveal } from './ScrollReveal';
import type { MeatCategory, Product } from '../types';

interface ProductsSectionProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  onOpenOrderPanel: (product: Product) => void;
}

export function ProductsSection({
  products,
  loading,
  error,
  onOpenOrderPanel,
}: ProductsSectionProps) {
  const [activeFilter, setActiveFilter] = useState<MeatCategory | 'All'>('All');
  const bulkWhatsAppUrl = buildBulkOrderWhatsAppUrl();

  const availableCategories = useMemo(
    () => MEAT_CATEGORIES.filter((category) => products.some((product) => product.category === category)),
    [products]
  );
  const visibleProducts = useMemo(
    () =>
      products.filter(
        (product) => activeFilter === 'All' || product.category === activeFilter
      ),
    [activeFilter, products]
  );

  return (
    <section
      id="products"
      className="scroll-mt-20 relative bg-[var(--bg-canvas)] text-[var(--text-primary)] transition-colors duration-200 overflow-x-clip"
      aria-labelledby="products-heading"
    >
      {/* Top Curved Divider arching gracefully over the Hero bottom into the active theme canvas */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-full inset-x-0 translate-y-[1px] z-20 w-full overflow-hidden leading-none"
      >
        <svg
          viewBox="0 0 1440 56"
          preserveAspectRatio="none"
          className="block w-full h-7 sm:h-11 lg:h-14"
        >
          <path
            d="M0,56 L0,38 Q720,-8 1440,38 L1440,56 Z"
            fill="var(--bg-canvas)"
            className="transition-colors duration-200"
          />
          <path
            d="M0,38 Q720,-8 1440,38"
            fill="none"
            stroke="var(--brand-gold)"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>

      {/* Decorative Burgundy & Gold Swoosh Ribbons strictly along outer page edges on wide screens */}
      <BrandSwoosh
        variant="edge-left"
        className="hidden xl:block absolute top-16 -left-10 w-52 2xl:w-64 h-auto opacity-85"
      />
      <BrandSwoosh
        variant="edge-right"
        className="hidden xl:block absolute bottom-10 -right-10 w-52 2xl:w-64 h-auto opacity-85"
      />

      <div className="relative z-10 w-full site-container py-10 sm:py-14 lg:py-16">
        <ScrollReveal>
          <div className="flex flex-col items-center text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center gap-3">
              <span className="h-px w-6 sm:w-8 bg-[var(--brand-gold)]" aria-hidden="true" />
              <p className="vb-eyebrow">OUR SELECTION</p>
              <span className="h-px w-6 sm:w-8 bg-[var(--brand-gold)]" aria-hidden="true" />
            </div>

            <h2
              id="products-heading"
              className="mt-2.5 font-display text-[clamp(1.65rem,4vw,2.75rem)] font-bold text-[var(--text-primary)] tracking-tight leading-tight"
            >
              Fresh Cuts
            </h2>

            <p className="mt-2.5 text-base sm:text-lg text-[var(--text-secondary)] leading-relaxed max-w-xl">
              Select a category below and choose your preferred cut, exact weight in kilograms, and butcher preparation notes.
            </p>

            {/* Centered Pill-Shaped Category Filter Tabs */}
            <div
              className="mt-6 sm:mt-7 flex flex-wrap items-center justify-center gap-2 w-full"
              role="tablist"
              aria-label="Filter meat products by category"
            >
              {(['All', ...availableCategories] as const).map((tab) => {
                const isActive = activeFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab)}
                    className={`min-h-[44px] px-5 py-2 rounded-full text-sm font-semibold transition-colors duration-200 whitespace-nowrap shrink-0 cursor-pointer border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold)] ${isActive
                      ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)] shadow-sm'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-gold)] hover:text-[var(--brand-accent-ink)]'
                      }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Product Category Cards: Rounded 20px with soft theme-aware shadows */}
        <div
          className="mt-8 sm:mt-10 grid gap-5 lg:gap-6 w-full"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 270px), 1fr))' }}
          data-testid="products-grid"
        >
          {loading ? (
            <div className="sm:col-span-2 xl:col-span-4 vb-card rounded-2xl p-8 text-center">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-[var(--brand-accent-ink)]" aria-hidden="true" />
              <p className="mt-3 text-sm text-[var(--text-secondary)]">Loading the live meat selection...</p>
            </div>
          ) : error ? (
            <div role="alert" className="sm:col-span-2 xl:col-span-4 rounded-2xl border border-red-300/60 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-5 text-sm text-red-900 dark:text-red-200">
              {error}
            </div>
          ) : visibleProducts.length === 0 ? (
            <div className="sm:col-span-2 xl:col-span-4 vb-card rounded-2xl p-8 text-center">
              <p className="font-display text-xl font-bold text-[var(--text-primary)]">Our live selection is being prepared</p>
              <p className="mt-2 text-sm text-[var(--text-secondary)]">Please call or WhatsApp us for today’s available cuts.</p>
            </div>
          ) : visibleProducts.map((product, idx) => {
            const category = product.category;
            const visibleCuts = product.cuts.slice(0, 5);
            const canOrder = product.cuts.length > 0;
            const imageKey = category.toLowerCase() as ImageKey;
            const fallbackImage = SITE_IMAGES.categories[imageKey];
            const photoMeta = CATEGORY_PHOTO_META[imageKey];

            return (
              <ScrollReveal key={product.id} delayMs={idx * 55} className="min-w-0">
                <article
                  data-testid={`product-category-card-${category.toLowerCase()}`}
                  className="product-card-shell group relative h-[420px] sm:h-[450px] lg:h-[460px] w-full min-w-0 rounded-2xl overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--brand-gold)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] transition-all duration-200"
                >
                  {/* Full-Bleed Tall Background Image */}
                  <img
                    src={resolveSafeImageUrl(product.imageUrl, fallbackImage)}
                    alt={photoMeta.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className={`absolute inset-0 w-full h-full object-cover ${photoMeta.objectPositionClass} transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transform-none motion-reduce:transition-none`}
                  />

                  {/* Dark Bottom Fade Scrim for guaranteed white text contrast */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#161212]/95 via-[#161212]/62 via-48% to-[#161212]/12"
                  />
                  <div
                    aria-hidden="true"
                    className="hidden lg:block absolute inset-0 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300 bg-gradient-to-t from-[#161212]/96 via-[#161212]/80 via-62% to-[#161212]/28"
                  />

                  <div className="relative z-10 h-full p-5 sm:p-6 flex flex-col justify-end">
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl sm:text-[26px] font-bold text-white leading-tight tracking-tight">
                        {product.name || category}
                      </h3>
                    </div>

                    <div
                      className="product-card-details"
                      data-testid={`product-card-details-${category.toLowerCase()}`}
                    >
                      <div className="product-card-details-inner">
                        <p className="mt-2.5 text-sm text-[var(--brand-cream)]/92 leading-relaxed">
                          {product.description}
                        </p>
                        <div className="mt-3 pt-2.5 border-t border-[var(--brand-gold)]/30">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--brand-gold-light)]">
                            Popular cuts
                          </p>
                          <p className="mt-1 text-xs text-[var(--brand-cream)]/85 leading-relaxed">
                            {visibleCuts.join(' · ') || 'Cuts to be confirmed'}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-4">
                      <button
                        type="button"
                        disabled={!canOrder}
                        onClick={() => onOpenOrderPanel(product)}
                        aria-label={`Add ${category} to order`}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 min-h-[44px] rounded-full border border-[var(--brand-gold)]/85 bg-[var(--chrome-dark)]/80 text-white text-sm font-semibold hover:bg-[var(--brand-primary)] hover:text-white hover:border-[var(--brand-gold-light)] focus-visible:bg-[var(--brand-primary)] focus-visible:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] transition-colors duration-200 whitespace-nowrap disabled:opacity-45 disabled:hover:bg-[var(--chrome-dark)]/80 disabled:cursor-not-allowed cursor-pointer"
                      >
                        <span>{canOrder ? 'Add to order' : 'Cuts coming soon'}</span>
                        {canOrder && (
                          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                        )}
                      </button>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Bulk Order Banner Card */}
        <ScrollReveal delayMs={80}>
          <div
            data-testid="bulk-order-banner"
            className="mt-10 lg:mt-12 vb-card rounded-2xl sm:rounded-3xl px-5 py-6 sm:px-8 sm:py-8 lg:px-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
          >
            <div className="max-w-2xl min-w-0">
              <div className="flex items-center gap-2.5 mb-2">
                <span className="h-px w-6 bg-[var(--brand-gold)]" aria-hidden="true" />
                <p className="vb-eyebrow">Bulk &amp; Commercial Supply</p>
              </div>
              <h3 className="font-display text-2xl sm:text-[26px] font-bold text-[var(--text-primary)] leading-snug">
                Bulk orders for hotels and supermarkets
              </h3>
              <p className="mt-2 text-sm sm:text-[15px] text-[var(--text-secondary)] leading-relaxed">
                Supplying a hotel kitchen, restaurant, catering team, or supermarket meat counter? Talk to our dispatch desk for scheduled wholesale cuts and coordinated deliveries across Kenya.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={bulkWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="vb-btn-primary px-6 py-3 min-h-[44px] text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold)] whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp Bulk Desk</span>
              </a>

              <a
                href={`tel:+${BUSINESS_INFO.primaryPhoneRaw}`}
                className="vb-btn-outline px-5 py-3 min-h-[44px] text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold)] whitespace-nowrap shrink-0"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">
                  {BUSINESS_INFO.primaryPhoneDisplay}
                </span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
