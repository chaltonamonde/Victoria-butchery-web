import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  MessageCircle,
  Phone,
  Plus,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  WEBSITE_CATEGORIES,
  WEBSITE_CATEGORY_GROUPS,
  WEBSITE_PRODUCTS,
  type WebsiteProductItem,
} from '../data/websiteCatalog';
import {
  buildBulkOrderWhatsAppUrl,
  BUSINESS_INFO,
  formatKg,
} from '../lib/butcheryLogic';
import { SITE_IMAGES } from '../lib/images';
import type { AppRoute, Product, WebsiteCategory } from '../types';
import { BrandedCutPlaceholder } from './BrandedCutPlaceholder';
import { BrandEmblem } from './BrandEmblem';
import { BrandSwoosh } from './BrandSwoosh';
import { ScrollReveal } from './ScrollReveal';

interface ProductsPageProps {
  products: Product[];
  loading?: boolean;
  error?: string | null;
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
      'Choose any cut from our 5 fresh categories, set exact kilogram weights, and add custom butcher preparation notes.',
  },
  {
    step: '02',
    title: 'Send Order Enquiry',
    description:
      'Review your weight summary in the enquiry basket and dispatch straight to our desk via WhatsApp, Email, or Phone.',
  },
  {
    step: '03',
    title: 'Confirmed & Dispatched Fresh',
    description:
      'Our team calls promptly to confirm availability, cutting specifications, and delivery details before dispatch.',
  },
] as const;

export function ProductsPage({
  products,
  cartCount,
  cartTotalKg = 0,
  onOpenOrderPanel,
  onOpenCart,
  onNavigate,
}: ProductsPageProps) {
  const [activeFilter, setActiveFilter] = useState<WebsiteCategory | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const bulkWhatsAppUrl = buildBulkOrderWhatsAppUrl();
  const normalizedQuery = searchQuery.toLowerCase().trim();

  const filteredGroups = useMemo(() => {
    return WEBSITE_CATEGORY_GROUPS.filter(
      (group) => activeFilter === 'All' || group.category === activeFilter
    )
      .map((group) => ({
        ...group,
        items: group.items.filter(
          (item) =>
            !normalizedQuery ||
            item.name.toLowerCase().includes(normalizedQuery) ||
            item.description.toLowerCase().includes(normalizedQuery) ||
            item.category.toLowerCase().includes(normalizedQuery)
        ),
      }))
      .filter((group) => group.items.length > 0);
  }, [activeFilter, normalizedQuery]);

  const totalMatchedCount = filteredGroups.reduce((sum, g) => sum + g.items.length, 0);

  const handleEnquireCut = (item: WebsiteProductItem) => {
    const matchedGroup =
      products.find((p) => p.websiteCategory === item.category) ??
      products.find((p) => p.category === item.dbCategory) ??
      products[0];
    if (matchedGroup) {
      onOpenOrderPanel(matchedGroup, item.name);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200 pb-6 sm:pb-16">
      {/* Editorial Hero Banner */}
      <section className="relative overflow-hidden vb-dark-stage text-white py-7 sm:py-16">
        <div className="absolute inset-0 overflow-hidden opacity-28">
          <img
            src={SITE_IMAGES.hero}
            alt="Fresh meat cuts prepared at Victoria Butcheries Limited"
            className="w-full h-full object-cover object-[50%_62%] animate-ken-burns"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#111317]/96 via-[#111317]/82 to-[#111317]/45"
        />

        <BrandSwoosh
          variant="edge-right"
          className="hidden lg:block absolute -top-10 -right-10 w-64 h-auto opacity-75"
        />

        <div className="relative z-10 w-full site-container space-y-3 sm:space-y-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-sm sm:text-xs text-white/75"
          >
            <button
              type="button"
              onClick={() => onNavigate('store', 'top')}
              className="min-h-[44px] sm:min-h-0 inline-flex items-center hover:text-white transition-colors cursor-pointer"
            >
              Home
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#FF6B81] font-semibold">Fresh Cuts Menu</span>
          </nav>

          <div className="flex items-center gap-3.5">
            <BrandEmblem variant="compact" shimmer />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF6B81]">
                VICTORIA BUTCHERIES MENU · {WEBSITE_PRODUCTS.length} PRODUCTS
              </p>
              <h1 className="font-display text-2xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
                Beef, Offal, Goat &amp; Mutton, Poultry &amp; Fish
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-white/85 max-w-xl leading-relaxed">
            Browse our full cut selection by category or search below. Add your preferred cuts and weights to send an instant order enquiry directly to our butcher desk.
          </p>

          <div className="pt-1.5 sm:pt-2 flex flex-wrap items-center gap-2.5 sm:gap-3">
            {products.length > 0 && (
              <button
                type="button"
                onClick={() => onOpenOrderPanel(products[0])}
                className="vb-btn-primary px-5 py-2.5 min-h-[44px] sm:min-h-[42px] text-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Build Order Enquiry</span>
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
                  Enquiry Basket ({cartCount} {cartCount === 1 ? 'cut' : 'cuts'}
                  {cartTotalKg > 0 ? ` · ${formatKg(cartTotalKg)}` : ''})
                </span>
              </button>
            )}
          </div>
        </div>

        <div aria-hidden="true" className="absolute bottom-0 inset-x-0 vb-gold-hairline" />
      </section>

      {/* Main Catalog Section */}
      <section className="flex-1 w-full site-container py-6 sm:py-12 space-y-6 sm:space-y-10">
        {/* Category Filter Tabs & Cut Search */}
        <div className="sm:sticky sm:top-[var(--header-h,68px)] z-20 bg-[var(--bg-canvas)]/95 backdrop-blur-md py-2 sm:py-3.5 border-b border-[var(--border-subtle)] transition-colors duration-200">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-3.5">
            <div
              className="flex overflow-x-auto pb-1 lg:pb-0 items-center gap-1.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              role="tablist"
              aria-label="Filter meat products by category"
            >
              {(['All', ...WEBSITE_CATEGORIES] as const).map((tab) => {
                const isActive = activeFilter === tab;
                const count =
                  tab === 'All'
                    ? WEBSITE_PRODUCTS.length
                    : WEBSITE_CATEGORY_GROUPS.find((g) => g.category === tab)?.items.length ?? 0;
                return (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveFilter(tab)}
                    className={`min-h-[44px] sm:min-h-[38px] px-3.5 py-2 sm:py-1.5 rounded-full text-sm sm:text-[13px] font-semibold transition-all duration-200 whitespace-nowrap shrink-0 cursor-pointer border ${
                      isActive
                        ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)] shadow-sm'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]'
                    }`}
                  >
                    {tab} ({count})
                  </button>
                );
              })}
            </div>

            <div className="relative min-w-0 lg:max-w-xs w-full">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search T-Bone, Oxtail, Capon, Tilapia..."
                aria-label="Search cuts"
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

        {/* Grouped Product Sections (2 Columns on Phones, 3 Tablet, 4 Desktop; Zero Prices) */}
        {totalMatchedCount === 0 ? (
          <div className="vb-card rounded-3xl p-8 sm:p-10 text-center space-y-2.5">
            <p className="font-display text-xl font-bold text-[var(--text-primary)]">
              No matching cuts found
            </p>
            <p className="text-sm text-[var(--text-secondary)]">
              Try clearing your search or switching back to all product categories.
            </p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter('All');
                setSearchQuery('');
              }}
              className="mt-2 vb-btn-outline min-h-[44px] px-5 py-2 text-sm sm:text-xs cursor-pointer"
            >
              Reset filters
            </button>
          </div>
        ) : (
          <div className="space-y-9 sm:space-y-12" data-testid="products-page-grid">
            {filteredGroups.map((group) => (
              <section
                key={group.id}
                id={`category-${group.id}`}
                aria-labelledby={`heading-${group.id}`}
                className="space-y-4 sm:space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-2 border-b border-[var(--border-subtle)]">
                  <div>
                    <div className="inline-flex items-center gap-2">
                      <span className="h-[2px] w-6 bg-[var(--brand-primary)]" aria-hidden="true" />
                      <span className="font-mono text-xs font-bold text-[var(--brand-accent-ink)]">
                        {group.items.length} {group.items.length === 1 ? 'cut' : 'cuts'}
                      </span>
                    </div>
                    <h2
                      id={`heading-${group.id}`}
                      className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[var(--text-primary)] tracking-tight"
                    >
                      {group.category}
                    </h2>
                    <p className="mt-1 text-sm text-[var(--text-secondary)]">
                      {group.subtitle}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5">
                  {group.items.map((item) => (
                    <article
                      key={item.id}
                      data-testid={`product-cut-card-${item.id}`}
                      className="group vb-card rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-[var(--brand-primary)]"
                    >
                      <div>
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#121316]">
                          {item.photoSrc ? (
                            <img
                              src={item.photoSrc}
                              alt={`${item.name} — ${item.category} from Victoria Butcheries Limited`}
                              loading="lazy"
                              decoding="async"
                              className={`w-full h-full object-cover ${item.objectPositionClass} transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none`}
                            />
                          ) : (
                            <BrandedCutPlaceholder
                              title={item.name}
                              category={item.category}
                              compact
                            />
                          )}
                        </div>

                        <div className="p-3 sm:p-4 space-y-1">
                          <h3 className="font-display text-sm sm:text-base font-bold text-[var(--text-primary)] leading-snug">
                            {item.name}
                          </h3>
                          <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] leading-snug line-clamp-2">
                            {item.description}
                          </p>
                        </div>
                      </div>

                      <div className="px-3 pb-3 sm:px-4 sm:pb-4 pt-1">
                        <button
                          type="button"
                          onClick={() => handleEnquireCut(item)}
                          className="w-full min-h-[44px] sm:min-h-[40px] px-3 py-2 rounded-full bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] text-white text-xs sm:text-[13px] font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                        >
                          <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>Add to Enquiry</span>
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* Executive Three-Step Fulfilment Band */}
        <ScrollReveal>
          <div className="vb-dark-stage rounded-3xl p-5 sm:p-8 lg:p-10 border border-white/10 shadow-xl">
            <div className="flex items-end justify-between gap-3 mb-5 sm:mb-7">
              <div className="max-w-xl">
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[#FF6B81]">
                  HOW ORDER ENQUIRIES WORK
                </p>
                <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
                  From Cut Selection to Fresh Delivery
                </h2>
              </div>
              <span className="md:hidden text-xs font-medium text-white/70 shrink-0">
                Swipe →
              </span>
            </div>

            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 md:pb-0 md:grid md:grid-cols-3 md:gap-5 md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="vb-dark-glass-card w-[76vw] max-w-[290px] md:w-auto md:max-w-none shrink-0 snap-center rounded-2xl p-4 sm:p-5 space-y-2"
                >
                  <span className="inline-block font-mono text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#C8102E] text-white">
                    STEP {item.step}
                  </span>
                  <h3 className="font-display text-lg font-bold text-white">
                    {item.title}
                  </h3>
                  <p className="text-sm sm:text-xs text-white/80 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-6 sm:mt-7 pt-5 sm:pt-6 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
              <p className="text-sm text-white/85">
                Need bulk hotel, restaurant, or retail supply across all categories?
              </p>

              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-center gap-2.5">
                <a
                  href={`tel:+${BUSINESS_INFO.primaryPhoneRaw}`}
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-white text-[#111827] hover:bg-[#C8102E] hover:text-white text-sm sm:text-xs font-bold transition-colors sm:whitespace-nowrap"
                >
                  <Phone className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                  <span>Call {BUSINESS_INFO.primaryPhoneDisplay}</span>
                </a>

                <a
                  href={bulkWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] sm:min-h-0 inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-[#25D366] text-black hover:bg-[#1FB658] text-sm sm:text-xs font-bold transition-colors sm:whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                  <span>WhatsApp Desk</span>
                </a>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </section>
    </div>
  );
}
