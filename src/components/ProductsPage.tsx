import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, Loader2, MessageCircle, Phone, Search, ShoppingBag } from 'lucide-react';
import {
  buildBulkOrderWhatsAppUrl,
  BUSINESS_INFO,
  MEAT_CATEGORIES,
} from '../lib/butcheryLogic';
import { SITE_IMAGES } from '../lib/images';
import { BrandEmblem } from './BrandEmblem';
import { BrandSwoosh } from './BrandSwoosh';
import { ScrollReveal } from './ScrollReveal';
import type { MeatCategory, Product } from '../types';

interface ProductsPageProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  cartCount: number;
  onOpenOrderPanel: (product: Product) => void;
  onOpenCart: () => void;
  onNavigate: (route: 'store' | 'products' | 'admin', sectionId?: string) => void;
}

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Order',
    description:
      'Browse our fresh cuts, select your exact weight in kilograms, add any preparation notes, and submit your order online to generate an instant Digital Order Slip.',
  },
  {
    step: '02',
    title: 'We call to confirm',
    description:
      'Our team calls you promptly to confirm your cuts, exact weights, delivery location anywhere across supported parts of Kenya, and preferred dispatch timing.',
  },
  {
    step: '03',
    title: 'We deliver',
    description:
      'Your meat is cut fresh to specification, neatly packed, and dispatched directly to your home, hotel kitchen, or retail outlet.',
  },
] as const;

export function ProductsPage({
  products,
  loading,
  error,
  cartCount,
  onOpenOrderPanel,
  onOpenCart,
  onNavigate,
}: ProductsPageProps) {
  const [activeFilter, setActiveFilter] = useState<MeatCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const bulkWhatsAppUrl = buildBulkOrderWhatsAppUrl();

  const availableCategories = useMemo(
    () =>
      products.length > 0
        ? MEAT_CATEGORIES.filter((cat) => products.some((p) => p.category === cat))
        : MEAT_CATEGORIES,
    [products]
  );

  const filteredProducts = useMemo(() => {
    let list = products;
    if (activeFilter !== 'All') {
      list = list.filter((p) => p.category === activeFilter);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.cuts.some((cut) => cut.toLowerCase().includes(q))
      );
    }
    return list;
  }, [products, activeFilter, searchQuery]);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200 pb-24 sm:pb-16">
      {/* Page Header Banner */}
      <section className="relative overflow-hidden bg-[var(--chrome-dark)] text-white py-12 sm:py-16 border-b border-[var(--brand-gold)]">
        <div className="absolute inset-0 overflow-hidden opacity-30">
          <img
            src={SITE_IMAGES.hero}
            alt="Victoria Butcheries fresh cuts background"
            className="w-full h-full object-cover"
          />
        </div>
        <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-[#161212] via-[#161212]/80 to-transparent" />

        <BrandSwoosh variant="edge-right" className="hidden lg:block absolute -top-10 -right-10 w-64 h-auto opacity-75" />

        <div className="relative z-10 w-full site-container space-y-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[var(--brand-cream)]/70">
            <button
              type="button"
              onClick={() => onNavigate('store', 'top')}
              className="hover:text-[var(--brand-gold-light)] transition-colors cursor-pointer"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[var(--brand-gold-light)] font-semibold">Products</span>
          </nav>

          <div className="flex items-center gap-3">
            <BrandEmblem variant="compact" shimmer />
            <div>
              <p className="vb-eyebrow text-[var(--brand-gold-light)]">OUR SELECTION</p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight">
                Fresh Cuts
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[var(--brand-cream)]/85 max-w-xl leading-relaxed">
            Order fresh beef, goat, chicken, and pork by exact kilogram weight, trimmed to your cut instructions and delivered promptly.
          </p>

          {/* Trust Points Row */}
          <div className="pt-2 flex flex-wrap items-center gap-4 sm:gap-8 text-xs font-semibold text-[var(--brand-gold-light)]">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-gold)]" />
              Fresh cuts
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-gold)]" />
              Clean preparation
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-gold)]" />
              Delivery across Kenya
            </span>
          </div>
        </div>
      </section>

      {/* Main Catalog Section */}
      <section className="flex-1 w-full site-container py-10 sm:py-14 space-y-10">
        {/* Sticky Filter Tabs & Search Bar */}
        <div className="sticky top-[var(--header-h,65px)] z-20 bg-[var(--bg-canvas)]/95 backdrop-blur-md py-4 border-b border-[var(--border-subtle)] space-y-4 transition-colors duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Pill Filter Tabs */}
            <div
              className="flex flex-wrap items-center gap-2"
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
                    className={`min-h-[42px] px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer border ${
                      isActive
                        ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)] shadow-sm'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-gold)]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative min-w-[260px] sm:max-w-xs w-full">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cuts (e.g. sirloin, ribs)..."
                className="vb-input w-full pl-10 pr-4 py-2 text-xs sm:text-sm rounded-full"
              />
            </div>
          </div>
        </div>

        {/* Product Cards Grid */}
        <div
          className="grid gap-6 w-full"
          style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))' }}
          data-testid="products-page-grid"
        >
          {loading ? (
            <div className="col-span-full vb-card rounded-2xl p-10 text-center">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-[var(--brand-accent-ink)]" aria-hidden="true" />
              <p className="mt-3 text-sm text-[var(--text-secondary)]">Loading the live meat selection...</p>
            </div>
          ) : error ? (
            <div
              role="alert"
              className="col-span-full rounded-2xl border border-red-300/60 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-6 text-sm text-red-900 dark:text-red-200"
            >
              {error}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="col-span-full vb-card rounded-2xl p-10 text-center space-y-2">
              <p className="font-display text-xl font-bold text-[var(--text-primary)]">
                {products.length === 0
                  ? 'Our live selection is being prepared'
                  : 'No matching cuts found'}
              </p>
              <p className="text-sm text-[var(--text-secondary)]">
                {products.length === 0
                  ? 'Please call or WhatsApp us for today’s available cuts.'
                  : 'Try clearing your search or switching to another category.'}
              </p>
              {products.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter('All');
                    setSearchQuery('');
                  }}
                  className="mt-2 inline-flex items-center justify-center rounded-full border border-[var(--brand-gold)] px-4 py-2 text-xs font-semibold text-[var(--brand-accent-ink)] hover:bg-[var(--brand-primary)] hover:text-white transition-colors cursor-pointer"
                >
                  Reset filters
                </button>
              )}
            </div>
          ) : (
            filteredProducts.map((product, idx) => {
              const category = product.category;
              const visibleCuts = product.cuts.slice(0, 5);
              const canOrder = product.cuts.length > 0;
              const fallbackImage =
                SITE_IMAGES.categories[
                  category.toLowerCase() as keyof typeof SITE_IMAGES.categories
                ];

              return (
                <ScrollReveal key={product.id} delayMs={idx * 60} className="min-w-0">
                  <article
                    data-testid={`product-category-card-${category.toLowerCase()}`}
                    className="product-card-shell group relative h-[420px] sm:h-[450px] lg:h-[460px] w-full min-w-0 rounded-2xl overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--brand-gold)] bg-[var(--bg-surface)] shadow-[var(--card-shadow)] transition-all duration-200"
                  >
                    <img
                      src={product.imageUrl || fallbackImage}
                      alt={`Fresh ${category} cuts from Victoria Butcheries Limited`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transform-none motion-reduce:transition-none"
                    />

                    {/* Dark Bottom Fade Scrim */}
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

                      <div className="product-card-details">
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
            })
          )}
        </div>

        {/* How It Works Strip */}
        <ScrollReveal>
          <div className="vb-card rounded-3xl p-6 sm:p-8">
            <div className="max-w-xl mb-6">
              <p className="vb-eyebrow">Simple Three-Step Fulfilment</p>
              <h3 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-1">
                How Ordering Works
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PROCESS_STEPS.map((step) => (
                <div key={step.step} className="space-y-2">
                  <span className="font-mono tabular-nums text-xs font-bold px-2.5 py-1 rounded-full bg-[var(--brand-primary)] text-white border border-[var(--brand-gold)]/50">
                    Step {step.step}
                  </span>
                  <h4 className="font-display text-lg font-bold text-[var(--text-primary)] pt-1">
                    {step.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--text-secondary)] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Bulk Order Banner */}
        <ScrollReveal>
          <div className="vb-card rounded-3xl p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 bg-gradient-to-r from-[var(--chrome-dark)] to-[#201A1B] text-white">
            <div className="max-w-xl min-w-0">
              <p className="vb-eyebrow text-[var(--brand-gold-light)]">Bulk &amp; Commercial Supply</p>
              <h3 className="font-display text-2xl font-bold text-white mt-1">
                Bulk orders for hotels and supermarkets
              </h3>
              <p className="mt-2 text-sm text-[var(--brand-cream)]/80 leading-relaxed">
                Supplying a hotel kitchen, restaurant, catering team, or supermarket meat counter? Talk to our dispatch desk for scheduled wholesale cuts and coordinated deliveries across Kenya.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <a
                href={bulkWhatsAppUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="vb-btn-primary px-6 py-3 min-h-[46px] text-sm whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Request a call</span>
              </a>
              <a
                href={`tel:+${BUSINESS_INFO.primaryPhoneRaw}`}
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[46px] rounded-full border border-[var(--brand-gold)] text-white text-sm font-semibold hover:bg-[var(--brand-primary)] whitespace-nowrap transition-colors"
              >
                <Phone className="w-4 h-4 text-[var(--brand-gold-light)] shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">{BUSINESS_INFO.primaryPhoneDisplay}</span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Floating Mobile Order Summary Bar */}
      <div className="md:hidden fixed bottom-16 inset-x-0 z-30 px-4 pointer-events-none">
        <div className="pointer-events-auto vb-card rounded-full p-2 bg-[var(--chrome-dark)] text-white border border-[var(--brand-gold)] shadow-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 pl-3 min-w-0">
            <ShoppingBag className="w-4 h-4 text-[var(--brand-gold-light)] shrink-0" />
            <span className="text-xs font-bold truncate">
              {cartCount > 0 ? `${cartCount} items in cart` : 'Your cart is empty'}
            </span>
          </div>
          <button
            type="button"
            onClick={onOpenCart}
            className="vb-btn-primary px-4 py-2 min-h-[38px] text-xs cursor-pointer whitespace-nowrap"
          >
            <span>{cartCount > 0 ? `View order (${cartCount})` : 'Open Cart'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
