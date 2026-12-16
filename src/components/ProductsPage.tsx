import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Loader2,
  MessageCircle,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  Sparkles,
  X,
} from 'lucide-react';
import { CATEGORY_EDITORIAL_META } from '../data/fallbackCatalog';
import {
  buildBulkOrderWhatsAppUrl,
  BUSINESS_INFO,
  formatKg,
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
  cartTotalKg?: number;
  onOpenOrderPanel: (product: Product, initialCut?: string) => void;
  onOpenCart: () => void;
  onNavigate: (route: 'store' | 'products' | 'admin', sectionId?: string) => void;
}

const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Select Cuts & Weight',
    description:
      'Tap any cut tag or category card, choose your exact weight from 0.25 kg upward, and add custom butcher preparation notes.',
  },
  {
    step: '02',
    title: 'Phone Confirmation',
    description:
      'Our dispatch desk calls you promptly to confirm your cuts, exact weights, delivery location, and preferred timing.',
  },
  {
    step: '03',
    title: 'Chilled Fresh Dispatch',
    description:
      'Your order is trimmed fresh to specification, neatly packed, and dispatched directly to your home, hotel, or retail counter.',
  },
] as const;

function getCatalogBentoSpan(index: number, total: number): string {
  if (total === 1) return 'lg:col-span-12';
  if (total === 2) return 'lg:col-span-6';
  const mod = index % 4;
  if (mod === 0 || mod === 3) return 'lg:col-span-7';
  return 'lg:col-span-5';
}

export function ProductsPage({
  products,
  loading,
  error,
  cartCount,
  cartTotalKg = 0,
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

  const normalizedQuery = searchQuery.toLowerCase().trim();

  const filteredProducts = useMemo(() => {
    let list = products;
    if (activeFilter !== 'All') {
      list = list.filter((p) => p.category === activeFilter);
    }
    if (normalizedQuery) {
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(normalizedQuery) ||
          p.description.toLowerCase().includes(normalizedQuery) ||
          p.category.toLowerCase().includes(normalizedQuery) ||
          p.cuts.some((cut) => cut.toLowerCase().includes(normalizedQuery))
      );
    }
    return list;
  }, [products, activeFilter, normalizedQuery]);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200 pb-24 sm:pb-16">
      {/* Dark Luxury Page Header Banner */}
      <section className="relative overflow-hidden vb-dark-stage text-white py-12 sm:py-16">
        <div className="absolute inset-0 overflow-hidden opacity-28">
          <img
            src={SITE_IMAGES.hero}
            alt="Victoria Butcheries fresh cuts background"
            className="w-full h-full object-cover animate-ken-burns"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#161212]/95 via-[#161212]/80 to-[#161212]/45"
        />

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
            <span className="text-[var(--brand-gold-light)] font-semibold">Fresh Cuts Catalog</span>
          </nav>

          <div className="flex items-center gap-3.5">
            <BrandEmblem variant="compact" shimmer />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[var(--brand-gold-light)]">
                CURATED BUTCHER&apos;S CATALOG
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
                Fresh Cuts &amp; Meats
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-[var(--brand-cream)]/85 max-w-xl leading-relaxed">
            Tap any cut chip below to jump straight into weight &amp; butcher prep customization, or search for your preferred steak, rib, or kitchen cut.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-4 sm:gap-7 text-xs font-semibold text-[var(--brand-gold-light)]">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-gold)]" />
              0.25 kg+ exact weights
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-gold)]" />
              Custom butcher prep notes
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--brand-gold)]" />
              Phone-confirmed Kenya-wide delivery
            </span>
          </div>
          <div className="pt-2 flex flex-wrap items-center gap-3">
            {products.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenOrderPanel(products[0])}
                className="vb-btn-primary px-5 py-2.5 min-h-[42px] text-xs sm:text-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Build Multi-Item Order</span>
              </button>
            )}
            {cartCount > 0 && (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] rounded-full bg-white/[0.08] hover:bg-white/[0.14] border border-[var(--brand-gold)]/65 text-xs sm:text-sm font-semibold text-[var(--brand-gold-light)] transition-colors cursor-pointer"
              >
                <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Checkout ({cartCount} {cartCount === 1 ? 'cut' : 'cuts'}
                  {cartTotalKg > 0 ? ` · ${formatKg(cartTotalKg)}` : ''})
                </span>
              </button>
            )}
          </div>
        </div>

        <div aria-hidden="true" className="absolute bottom-0 inset-x-0 vb-gold-hairline" />
      </section>

      {/* Main Catalog Section */}
      <section className="flex-1 w-full site-container py-10 sm:py-14 space-y-10">
        {/* Sticky Filter Tabs & Live Cut Search Bar */}
        <div className="sticky top-[var(--header-h,65px)] z-20 bg-[var(--bg-canvas)]/94 backdrop-blur-md py-3.5 border-b border-[var(--border-subtle)] transition-colors duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
            {/* Pill Filter Tabs */}
            <div
              className="flex flex-wrap items-center gap-1.5"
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
                    className={`min-h-[38px] px-4 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer border ${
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
            <div className="relative min-w-[250px] sm:max-w-xs w-full">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cuts (sirloin, choma ribs, kienyeji)..."
                className="vb-input w-full pl-10 pr-9 py-2 text-xs sm:text-sm rounded-full"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear cut search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Editorial Bento Product Cards Grid */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6 w-full"
          data-testid="products-page-grid"
        >
          {loading && products.length === 0 ? (
            <div className="col-span-full vb-card rounded-3xl p-12 text-center">
              <Loader2 className="mx-auto h-6 w-6 animate-spin text-[var(--brand-accent-ink)]" aria-hidden="true" />
              <p className="mt-3 text-sm text-[var(--text-secondary)]">Loading fresh butcher cuts...</p>
            </div>
          ) : error && products.length === 0 ? (
            <div
              role="alert"
              className="col-span-full rounded-2xl border border-red-300/60 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 p-6 text-sm text-red-900 dark:text-red-200"
            >
              {error}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="col-span-full vb-card rounded-3xl p-10 text-center space-y-2.5">
              <p className="font-display text-xl font-bold text-[var(--text-primary)]">
                No matching cuts found
              </p>
              <p className="text-sm text-[var(--text-secondary)]">
                Try clearing your search query or switching back to all meat categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveFilter('All');
                  setSearchQuery('');
                }}
                className="mt-2 inline-flex items-center justify-center rounded-full border border-[var(--brand-gold)] px-5 py-2 text-xs font-semibold text-[var(--brand-accent-ink)] hover:bg-[var(--brand-primary)] hover:text-white transition-colors cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredProducts.map((product, idx) => {
              const category = product.category;
              const meta = CATEGORY_EDITORIAL_META[category];
              const canOrder = product.cuts.length > 0;
              const fallbackImage =
                SITE_IMAGES.categories[
                  category.toLowerCase() as keyof typeof SITE_IMAGES.categories
                ];
              const spanClass = getCatalogBentoSpan(idx, filteredProducts.length);

              return (
                <ScrollReveal key={product.id} delayMs={idx * 60} className={`min-w-0 ${spanClass}`}>
                  <article
                    data-testid={`product-category-card-${category.toLowerCase()}`}
                    onClick={() => canOrder && onOpenOrderPanel(product)}
                    className={`group relative min-h-[430px] sm:min-h-[460px] w-full min-w-0 rounded-3xl overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--brand-gold)] bg-[#161212] shadow-[var(--card-shadow)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between ${
                      canOrder ? 'cursor-pointer' : ''
                    }`}
                  >
                    <img
                      src={product.imageUrl || fallbackImage}
                      alt={`Fresh ${category} cuts from Victoria Butcheries Limited`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transform-none"
                    />

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#161212] via-[#161212]/72 to-[#161212]/18"
                    />

                    {/* Top Card Badges */}
                    <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#161212]/75 backdrop-blur-md border border-[var(--brand-gold)]/45 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--brand-gold-light)]">
                        <Sparkles className="w-3 h-3 text-[var(--brand-gold)]" aria-hidden="true" />
                        <span>{meta.badge}</span>
                      </span>

                      <span className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-xs border border-white/12 text-[11px] font-mono text-white/85">
                        {product.cuts.length} {product.cuts.length === 1 ? 'cut' : 'cuts'}
                      </span>
                    </div>

                    {/* Bottom Details & Full Interactive Quick-Add Cut Pills */}
                    <div className="relative z-10 p-5 sm:p-6 pt-0 space-y-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brand-gold-light)]">
                          {category}
                        </p>
                        <h2 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold text-white leading-tight tracking-tight">
                          {product.name || category}
                        </h2>
                        <p className="mt-2 text-xs sm:text-sm text-[var(--brand-cream)]/88 leading-relaxed max-w-2xl">
                          {product.description}
                        </p>
                      </div>

                      {/* All Cut Tags — Click any cut to open Order Drawer pre-selected */}
                      {product.cuts.length > 0 && (
                        <div
                          className="pt-2 border-t border-[var(--brand-gold)]/25"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--brand-gold-light)]/90 mb-2">
                            Tap a cut to quick-order
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {product.cuts.map((cut) => {
                              const isSearchMatch =
                                normalizedQuery.length > 0 &&
                                cut.toLowerCase().includes(normalizedQuery);
                              return (
                                <button
                                  key={cut}
                                  type="button"
                                  onClick={() => onOpenOrderPanel(product, cut)}
                                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-150 cursor-pointer border ${
                                    isSearchMatch
                                      ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold-light)] ring-1 ring-[var(--brand-gold-light)]'
                                      : 'bg-white/[0.1] hover:bg-[var(--brand-primary)] text-[var(--brand-cream)] hover:text-white border-white/18 hover:border-[var(--brand-gold-light)]'
                                  }`}
                                >
                                  <Plus className="w-3 h-3 text-[var(--brand-gold-light)] shrink-0" aria-hidden="true" />
                                  <span>{cut}</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}

                      <div className="pt-1">
                        <button
                          type="button"
                          disabled={!canOrder}
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenOrderPanel(product);
                          }}
                          aria-label={`Add ${category} to order`}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] rounded-full border border-[var(--brand-gold)]/85 bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-sm font-semibold transition-colors duration-200 whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shadow-md"
                        >
                          <span>{canOrder ? `Customize ${category} Order` : 'Cuts coming soon'}</span>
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

        {/* Dark Luxury Three-Step Fulfilment Band */}
        <ScrollReveal>
          <div className="vb-dark-stage rounded-3xl p-6 sm:p-8 lg:p-10 border border-[var(--brand-gold)]/30 shadow-xl">
            <div className="max-w-xl mb-7">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold-light)]">
                Simple Three-Step Fulfilment
              </p>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                How Ordering Works
              </h3>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PROCESS_STEPS.map((step) => (
                <div key={step.step} className="vb-dark-glass-card rounded-2xl p-5 space-y-2.5">
                  <span className="inline-block font-mono tabular-nums text-xs font-bold px-3 py-1 rounded-full bg-[var(--brand-primary)] text-[var(--brand-gold-light)] border border-[var(--brand-gold)]/45">
                    Step {step.step}
                  </span>
                  <h4 className="font-display text-lg font-bold text-white pt-1">
                    {step.title}
                  </h4>
                  <p className="text-xs sm:text-sm text-[var(--brand-cream)]/78 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Bulk Order Commercial Banner */}
        <ScrollReveal>
          <div className="vb-card rounded-3xl p-6 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 border border-[var(--brand-gold)]/40">
            <div className="max-w-xl min-w-0">
              <p className="vb-eyebrow">Bulk &amp; Commercial Supply</p>
              <h3 className="font-display text-2xl font-bold text-[var(--text-primary)] mt-1">
                Bulk orders for hotels and supermarkets
              </h3>
              <p className="mt-2 text-sm text-[var(--text-secondary)] leading-relaxed">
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
                <span>WhatsApp Bulk Desk</span>
              </a>
              <a
                href={`tel:+${BUSINESS_INFO.primaryPhoneRaw}`}
                className="vb-btn-outline px-5 py-3 min-h-[46px] text-sm whitespace-nowrap"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">{BUSINESS_INFO.primaryPhoneDisplay}</span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Live Floating Order Basket Bar (Mobile & Desktop when items in basket) */}
      <div
        className={`fixed bottom-16 sm:bottom-5 inset-x-0 z-30 px-4 pointer-events-none ${
          cartCount === 0 ? 'md:hidden' : ''
        }`}
      >
        <div className="max-w-xl mx-auto pointer-events-auto rounded-full p-2 bg-[#161212]/95 backdrop-blur-md text-white border border-[var(--brand-gold)]/65 shadow-2xl flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 pl-3 min-w-0">
            <ShoppingBag className="w-4 h-4 text-[var(--brand-gold-light)] shrink-0" />
            <span className="text-xs sm:text-[13px] font-bold truncate">
              {cartCount > 0
                ? `${cartCount} ${cartCount === 1 ? 'cut' : 'cuts'}${
                    cartTotalKg > 0 ? ` · ${formatKg(cartTotalKg)}` : ''
                  } in your order`
                : 'Build a multi-cut order'}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            {products.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenOrderPanel(products[0])}
                className="px-3.5 py-2 min-h-[38px] rounded-full bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 text-xs font-semibold text-[var(--brand-cream)] cursor-pointer whitespace-nowrap"
              >
                <span>+ Add Cuts</span>
              </button>
            )}
            <button
              type="button"
              onClick={cartCount > 0 ? onOpenCart : () => products[0] && onOpenOrderPanel(products[0])}
              className="vb-btn-primary px-4 py-2 min-h-[38px] text-xs cursor-pointer whitespace-nowrap"
            >
              <span>{cartCount > 0 ? `Checkout (${cartCount})` : 'Start Order'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
