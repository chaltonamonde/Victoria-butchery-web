import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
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
import { CATEGORY_PHOTO_META, SITE_IMAGES, type ImageKey } from '../lib/images';
import { BrandEmblem } from './BrandEmblem';
import { BrandSwoosh } from './BrandSwoosh';
import { ScrollReveal } from './ScrollReveal';
import type { AppRoute, MeatCategory, Product } from '../types';

interface ProductsPageProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  cartCount: number;
  cartTotalKg?: number;
  onOpenOrderPanel: (product: Product, initialCut?: string) => void;
  onOpenCart: () => void;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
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

function getCatalogGridClass(total: number): string {
  if (total <= 1) return 'grid-cols-1 max-w-3xl mx-auto';
  if (total === 2) return 'grid-cols-1 md:grid-cols-2';
  return 'grid-cols-1 md:grid-cols-3';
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
  const [expandedCuts, setExpandedCuts] = useState<Record<string, boolean>>({});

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

  const gridColsClass = getCatalogGridClass(filteredProducts.length);

  const toggleExpandedCuts = (productId: string) => {
    setExpandedCuts((prev) => ({ ...prev, [productId]: !prev[productId] }));
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200 pb-6 sm:pb-16">
      {/* Executive Page Header Banner */}
      <section className="relative overflow-hidden vb-dark-stage text-white py-7 sm:py-16">
        <div className="absolute inset-0 overflow-hidden opacity-28">
          <img
            src={SITE_IMAGES.hero}
            alt="Fresh beef steaks and bone-in meat cuts inside the Victoria Butcheries Limited chilled display counter"
            className="w-full h-full object-cover object-[50%_62%] animate-ken-burns"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#111317]/96 via-[#111317]/82 to-[#111317]/45"
        />

        <BrandSwoosh variant="edge-right" className="hidden lg:block absolute -top-10 -right-10 w-64 h-auto opacity-75" />

        <div className="relative z-10 w-full site-container space-y-3 sm:space-y-4">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm sm:text-xs text-white/75">
            <button
              type="button"
              onClick={() => onNavigate('store', 'top')}
              className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#FF6B81] font-semibold">Fresh Cuts Catalog</span>
          </nav>

          <div className="flex items-center gap-3.5">
            <BrandEmblem variant="compact" shimmer />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF6B81]">
                CURATED BUTCHER&apos;S CATALOG
              </p>
              <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
                Fresh Beef, Goat &amp; Chicken
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
            Tap any cut chip below to jump straight into weight &amp; butcher prep customization, or search for your preferred steak, rib, or kitchen cut.
          </p>

          <div className="pt-0.5 sm:pt-1 flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-7 text-sm sm:text-xs font-semibold text-white/90">
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E]" />
              0.25 kg+ exact weights
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E]" />
              Custom butcher prep notes
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#C8102E]" />
              Phone-confirmed Kenya-wide delivery
            </span>
          </div>

          <div className="pt-1.5 sm:pt-2 flex flex-wrap items-center gap-2.5 sm:gap-3">
            {products.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenOrderPanel(products[0])}
                className="vb-btn-primary px-5 py-2.5 min-h-[44px] sm:min-h-[42px] text-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Build Multi-Item Order</span>
              </button>
            )}
            {cartCount > 0 && (
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] sm:min-h-[42px] rounded-full bg-white text-[#C8102E] hover:bg-[#C8102E] hover:text-white border border-white text-sm font-bold transition-colors cursor-pointer shadow-sm"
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
      <section className="flex-1 w-full site-container py-6 sm:py-14 space-y-6 sm:space-y-10">
        {/* Unstuck on Mobile (< 640px), Sticky on Tablet/Desktop */}
        <div className="sm:sticky sm:top-[var(--header-h,68px)] z-20 bg-[var(--bg-canvas)]/95 backdrop-blur-md py-2 sm:py-3.5 border-b border-[var(--border-subtle)] transition-colors duration-200">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-3.5">
            {/* Pill Filter Tabs */}
            <div
              className="flex overflow-x-auto pb-1 sm:pb-0 sm:flex-wrap items-center gap-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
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
                    className={`min-h-[44px] sm:min-h-[38px] px-4 py-2 sm:py-1.5 rounded-full text-sm sm:text-[13px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer border ${
                      isActive
                        ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)] shadow-sm'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>

            {/* Search Input */}
            <div className="relative min-w-0 sm:max-w-xs w-full">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search cuts (sirloin, choma ribs, kienyeji)..."
                className="vb-input w-full h-11 sm:h-auto pl-10 pr-11 sm:pr-9 py-2 text-sm rounded-full"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear cut search"
                  className="w-11 h-11 sm:w-auto sm:h-auto inline-flex items-center justify-center absolute right-0 sm:right-3 top-1/2 -translate-y-1/2 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Balanced 3-Column Executive Product Cards Grid */}
        <div
          className={`grid ${gridColsClass} gap-5 sm:gap-6 w-full`}
          data-testid="products-page-grid"
        >
          {loading && products.length === 0 ? (
            <div className="col-span-full vb-card rounded-3xl p-10 sm:p-12 text-center">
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
            <div className="col-span-full vb-card rounded-3xl p-8 sm:p-10 text-center space-y-2.5">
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
                className="mt-2 vb-btn-outline min-h-[44px] sm:min-h-0 px-5 py-2 text-sm sm:text-xs cursor-pointer"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredProducts.map((product, idx) => {
              const category = product.category;
              const meta = CATEGORY_EDITORIAL_META[category];
              const canOrder = product.cuts.length > 0;
              const imageKey = category.toLowerCase() as ImageKey;
              const fallbackImage = SITE_IMAGES.categories[imageKey];
              const photoMeta = CATEGORY_PHOTO_META[imageKey];
              const isExpanded = Boolean(expandedCuts[product.id]) || normalizedQuery.length > 0;
              const hasHiddenMobileCuts = product.cuts.length > 3 && normalizedQuery.length === 0;

              return (
                <ScrollReveal key={product.id} delayMs={idx * 60} className="min-w-0 h-full">
                  <article
                    data-testid={`product-category-card-${category.toLowerCase()}`}
                    onClick={() => canOrder && onOpenOrderPanel(product)}
                    className={`group relative h-full min-h-[310px] sm:min-h-[480px] w-full min-w-0 rounded-3xl overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] bg-[#121316] shadow-[var(--card-shadow)] transition-all duration-300 sm:hover:-translate-y-1 flex flex-col justify-between ${
                      canOrder ? 'cursor-pointer' : ''
                    }`}
                  >
                    <img
                      src={product.imageUrl || fallbackImage}
                      alt={photoMeta.alt}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      decoding="async"
                      className={`absolute inset-0 w-full h-full object-cover ${photoMeta.objectPositionClass} transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transform-none`}
                    />

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-[#111317] via-[#111317]/76 to-[#111317]/22"
                    />

                    {/* Top Card Badges */}
                    <div className="relative z-10 p-4 sm:p-6 flex items-center justify-between gap-3">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-[#C8102E] text-[10.5px] font-bold uppercase tracking-[0.16em] shadow-sm">
                        <Sparkles className="w-3 h-3 text-[#C8102E]" aria-hidden="true" />
                        <span>{meta.badge}</span>
                      </span>

                      <span className="px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-xs border border-white/15 text-xs sm:text-[11px] font-mono text-white/90">
                        {product.cuts.length} {product.cuts.length === 1 ? 'cut' : 'cuts'}
                      </span>
                    </div>

                    {/* Bottom Details & Full Interactive Quick-Add Cut Pills */}
                    <div className="relative z-10 p-4 sm:p-6 pt-0 space-y-3 sm:space-y-4">
                      <div>
                        <p className="text-xs sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF6B81]">
                          {category}
                        </p>
                        <h2 className="mt-0.5 font-display text-2xl sm:text-[27px] font-bold text-white leading-tight tracking-tight">
                          {product.name || category}
                        </h2>
                        <p className="mt-1.5 sm:mt-2 text-sm text-white/88 leading-relaxed">
                          {product.description}
                        </p>
                      </div>

                      {/* Cut Tags: Show 3 + "Show all" on mobile to keep card compact; show all on sm:+ */}
                      {product.cuts.length > 0 && (
                        <div
                          className="pt-2.5 border-t border-white/15"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <p className="text-xs sm:text-[10px] font-bold uppercase tracking-[0.16em] text-white/85 mb-2">
                            Tap a cut to quick-order
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            {product.cuts.map((cut, cutIdx) => {
                              const isSearchMatch =
                                normalizedQuery.length > 0 &&
                                cut.toLowerCase().includes(normalizedQuery);
                              const hideOnCollapsedMobile = !isExpanded && cutIdx >= 3;
                              return (
                                <button
                                  key={cut}
                                  type="button"
                                  onClick={() => onOpenOrderPanel(product, cut)}
                                  className={`${
                                    hideOnCollapsedMobile ? 'hidden sm:inline-flex' : 'inline-flex'
                                  } items-center gap-1 min-h-[44px] sm:min-h-0 px-3 py-2 sm:py-1.5 rounded-full text-sm sm:text-xs font-medium transition-all duration-150 cursor-pointer border ${
                                    isSearchMatch
                                      ? 'bg-[#C8102E] text-white border-white ring-1 ring-white'
                                      : 'bg-white/[0.14] hover:bg-[#C8102E] text-white border-white/25 hover:border-[#C8102E]'
                                  }`}
                                >
                                  <Plus className="w-3.5 h-3.5 sm:w-3 sm:h-3 text-[#FF8597] shrink-0" aria-hidden="true" />
                                  <span>{cut}</span>
                                </button>
                              );
                            })}
                          </div>

                          {hasHiddenMobileCuts && (
                            <button
                              type="button"
                              onClick={() => toggleExpandedCuts(product.id)}
                              aria-expanded={isExpanded}
                              className="sm:hidden mt-2 inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-full bg-white/[0.08] border border-white/20 text-sm font-semibold text-[#FF8597] hover:text-white cursor-pointer"
                            >
                              <span>
                                {isExpanded
                                  ? 'Show fewer cuts'
                                  : `Show all ${product.cuts.length} cuts`}
                              </span>
                              <ChevronDown
                                className={`w-4 h-4 transition-transform duration-200 ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                                aria-hidden="true"
                              />
                            </button>
                          )}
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
                          className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 min-h-[46px] sm:min-h-[44px] rounded-full bg-[#C8102E] hover:bg-[#9E0B22] text-white text-sm font-semibold transition-colors duration-200 disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer shadow-md"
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

        {/* Executive Three-Step Fulfilment Band: Horizontal Swipe on Mobile, 3 Columns on md:+ */}
        <ScrollReveal>
          <div className="vb-dark-stage rounded-3xl p-5 sm:p-8 lg:p-10 border border-white/10 shadow-xl">
            <div className="flex items-end justify-between gap-3 mb-5 sm:mb-7">
              <div className="max-w-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF6B81]">
                  Simple Three-Step Fulfilment
                </p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold text-white mt-1">
                  How Ordering Works
                </h3>
              </div>
              <span className="md:hidden text-sm font-medium text-white/75 shrink-0">
                Swipe →
              </span>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-1 md:pb-0 md:grid md:grid-cols-3 md:gap-6 md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {PROCESS_STEPS.map((step) => (
                <div
                  key={step.step}
                  className="w-[80vw] max-w-[305px] md:w-auto md:max-w-none shrink-0 snap-center vb-dark-glass-card rounded-2xl p-4 sm:p-5 space-y-2.5"
                >
                  <span className="inline-block font-mono tabular-nums text-xs font-bold px-3 py-1 rounded-full bg-[#C8102E] text-white">
                    Step {step.step}
                  </span>
                  <h4 className="font-display text-lg font-bold text-white pt-1">
                    {step.title}
                  </h4>
                  <p className="text-sm text-white/82 leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </ScrollReveal>

        {/* Bulk Order Commercial Banner */}
        <ScrollReveal>
          <div className="vb-card rounded-3xl p-5 sm:p-8 lg:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-5 sm:gap-6 border border-[var(--brand-primary)]/25">
            <div className="max-w-xl min-w-0">
              <p className="vb-eyebrow">Bulk &amp; Commercial Supply</p>
              <h3 className="font-display text-xl sm:text-2xl font-bold text-[var(--text-primary)] mt-1">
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
                className="vb-btn-primary w-full sm:w-auto px-6 py-3 min-h-[46px] text-sm text-center sm:whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>WhatsApp Bulk Desk</span>
              </a>
              <a
                href={`tel:+${BUSINESS_INFO.primaryPhoneRaw}`}
                className="vb-btn-outline w-full sm:w-auto px-5 py-3 min-h-[46px] text-sm text-center sm:whitespace-nowrap"
              >
                <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="font-mono tabular-nums">{BUSINESS_INFO.primaryPhoneDisplay}</span>
              </a>
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Live Floating Order Basket Bar — Clears BackToTopButton cleanly on phones (right-16) */}
      {cartCount > 0 && (
        <div className="fixed bottom-[4.65rem] sm:bottom-5 left-3 right-16 sm:left-5 sm:right-auto z-30 pointer-events-none">
          <div className="max-w-md pointer-events-auto rounded-full p-1.5 sm:p-2 bg-[#121316]/95 backdrop-blur-md text-white border border-[#C8102E] shadow-2xl flex items-center justify-between gap-1.5 sm:gap-2.5">
            <div className="flex items-center gap-2 sm:gap-2.5 pl-2.5 sm:pl-3 min-w-0">
              <ShoppingBag className="w-4 h-4 text-[#FF6B81] shrink-0" />
              <span className="text-sm sm:text-[13px] font-bold truncate">
                {cartCount} {cartCount === 1 ? 'cut' : 'cuts'}
                {cartTotalKg > 0 ? ` · ${formatKg(cartTotalKg)}` : ''}
              </span>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {products.length > 0 && (
                <button
                  type="button"
                  onClick={() => onOpenOrderPanel(products[0])}
                  className="px-3 py-2 min-h-[44px] sm:min-h-[38px] rounded-full bg-white/[0.09] hover:bg-white/[0.16] border border-white/15 text-sm sm:text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
                >
                  <span className="sm:hidden">+ Cuts</span>
                  <span className="hidden sm:inline">+ Add Cuts</span>
                </button>
              )}
              <button
                type="button"
                onClick={onOpenCart}
                className="vb-btn-primary px-3.5 sm:px-4 py-2 min-h-[44px] sm:min-h-[38px] text-sm sm:text-xs cursor-pointer whitespace-nowrap"
              >
                <span>Checkout</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
