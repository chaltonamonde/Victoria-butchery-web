import { useMemo, useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import {
  getHomeHighlightProducts,
  WEBSITE_CATEGORIES,
  WEBSITE_CATEGORY_GROUPS,
  WEBSITE_PRODUCTS,
  type WebsiteProductItem,
} from '../data/websiteCatalog';
import type { Product, WebsiteCategory } from '../types';
import { BrandedCutPlaceholder } from './BrandedCutPlaceholder';
import { BrandSwoosh } from './BrandSwoosh';
import { ScrollReveal } from './ScrollReveal';

interface ProductsTeaserProps {
  products: Product[];
  onViewAllProducts: () => void;
  onOpenOrderPanel: (product: Product, initialCut?: string) => void;
}

export function ProductsTeaser({
  products,
  onViewAllProducts,
  onOpenOrderPanel,
}: ProductsTeaserProps) {
  const [activeCategory, setActiveCategory] = useState<'Featured' | WebsiteCategory>('Featured');

  const highlightProducts = useMemo(() => getHomeHighlightProducts(), []);

  const displayedItems: WebsiteProductItem[] = useMemo(() => {
    if (activeCategory === 'Featured') return highlightProducts;
    return WEBSITE_PRODUCTS.filter((item) => item.category === activeCategory);
  }, [activeCategory, highlightProducts]);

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
    <section
      id="products"
      className="scroll-mt-20 relative overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] py-10 sm:py-16 lg:py-20 transition-colors duration-200"
      aria-labelledby="products-teaser-heading"
    >
      <BrandSwoosh
        variant="edge-left"
        className="hidden xl:block absolute top-16 -left-12 w-52 2xl:w-64 h-auto opacity-80"
      />
      <BrandSwoosh
        variant="edge-right"
        className="hidden xl:block absolute bottom-14 -right-12 w-52 2xl:w-64 h-auto opacity-80"
      />

      <div className="relative z-10 w-full site-container space-y-6 sm:space-y-8">
        {/* Section Header */}
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 sm:gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5">
                <span className="h-[2px] w-7 bg-[var(--brand-primary)]" aria-hidden="true" />
                <p className="vb-eyebrow">FRESH CUTS &amp; SPECIALTIES</p>
              </div>

              <h2
                id="products-teaser-heading"
                className="mt-1.5 sm:mt-2 font-display text-[clamp(1.6rem,4vw,2.75rem)] font-bold text-[var(--text-primary)] tracking-tight leading-tight"
              >
                Beef, Offal, Goat &amp; Mutton, Poultry &amp; Fish
              </h2>

              <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Select any cut below to build a custom-weight order enquiry with butcher preparation notes.
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={onViewAllProducts}
                className="vb-btn-outline min-h-[44px] px-5 py-2.5 text-sm cursor-pointer"
              >
                <span>View All {WEBSITE_PRODUCTS.length} Products</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="Browse product categories"
          className="flex overflow-x-auto gap-1.5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeCategory === 'Featured'}
            onClick={() => setActiveCategory('Featured')}
            className={`min-h-[44px] sm:min-h-[38px] px-4 py-2 sm:py-1.5 rounded-full text-sm sm:text-[13px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
              activeCategory === 'Featured'
                ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)] shadow-sm'
                : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)]'
            }`}
          >
            All Categories ({WEBSITE_PRODUCTS.length})
          </button>

          {WEBSITE_CATEGORIES.map((category) => {
            const count =
              WEBSITE_CATEGORY_GROUPS.find((g) => g.category === category)?.items.length ?? 0;
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setActiveCategory(category)}
                className={`min-h-[44px] sm:min-h-[38px] px-4 py-2 sm:py-1.5 rounded-full text-sm sm:text-[13px] font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)] shadow-sm'
                    : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)]'
                }`}
              >
                {category} ({count})
              </button>
            );
          })}
        </div>

        {/* Clean 2-Column Mobile / 4-Column Desktop Product Cards Grid (No Prices) */}
        <div
          data-testid="home-products-grid"
          className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-5"
        >
          {displayedItems.map((item) => (
            <article
              key={item.id}
              data-testid={`home-product-card-${item.id}`}
              className="group vb-card rounded-2xl overflow-hidden flex flex-col justify-between transition-all duration-200 hover:border-[var(--brand-primary)]"
            >
              <div>
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#121316]">
                  {item.photoSrc ? (
                    <img
                      src={item.photoSrc}
                      alt={`${item.name} — ${item.category} at Victoria Butcheries Limited`}
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-cover ${item.objectPositionClass} transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none`}
                    />
                  ) : (
                    <BrandedCutPlaceholder title={item.name} category={item.category} compact />
                  )}

                  <span className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/70 backdrop-blur-xs border border-white/20 text-[9.5px] sm:text-[10px] font-bold uppercase tracking-wider text-white">
                    {item.category}
                  </span>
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

        {/* Bottom Primary CTA */}
        <div className="pt-1 text-center">
          <button
            type="button"
            onClick={onViewAllProducts}
            className="vb-btn-primary w-full sm:w-auto px-7 sm:px-8 py-3.5 min-h-[48px] text-sm inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            <span>Explore Full Menu &amp; Search ({WEBSITE_PRODUCTS.length} Cuts)</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
