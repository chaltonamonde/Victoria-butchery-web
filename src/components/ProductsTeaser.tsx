import { ArrowRight, Plus, Sparkles } from 'lucide-react';
import { CATEGORY_EDITORIAL_META } from '../data/fallbackCatalog';
import { CATEGORY_PHOTO_META, resolveSafeImageUrl, SITE_IMAGES, type ImageKey } from '../lib/images';
import { BrandSwoosh } from './BrandSwoosh';
import { ScrollReveal } from './ScrollReveal';
import type { Product } from '../types';

interface ProductsTeaserProps {
  products: Product[];
  onViewAllProducts: () => void;
  onOpenOrderPanel: (product: Product, initialCut?: string) => void;
}

function getBalancedGridClass(total: number): string {
  if (total <= 1) return 'md:grid-cols-1 md:max-w-3xl md:mx-auto';
  if (total === 2) return 'md:grid-cols-2';
  return 'md:grid-cols-3';
}

export function ProductsTeaser({
  products,
  onViewAllProducts,
  onOpenOrderPanel,
}: ProductsTeaserProps) {
  const gridColsClass = getBalancedGridClass(products.length);

  return (
    <section
      id="products"
      className="scroll-mt-20 relative overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] py-8 md:py-20 transition-colors duration-200"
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

      <div className="relative z-10 w-full site-container space-y-6 md:space-y-10">
        {/* Editorial Section Header */}
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 md:gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5">
                <span className="h-[2px] w-7 bg-[var(--brand-primary)]" aria-hidden="true" />
                <p className="vb-eyebrow">CURATED BUTCHER&apos;S SELECTION</p>
              </div>

              <h2
                id="products-teaser-heading"
                className="mt-1.5 md:mt-2 font-display text-[clamp(1.6rem,4vw,2.85rem)] font-bold text-[var(--text-primary)] tracking-tight leading-tight"
              >
                Fresh Beef, Goat &amp; Chicken — Trimmed to Order
              </h2>

              <p className="mt-2 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Tap any cut tag below to pre-select it instantly, or open a category to customize exact kilogram weights and butcher preparation notes.
              </p>
            </div>

            <div className="shrink-0 flex items-center justify-between gap-3">
              <button
                type="button"
                onClick={onViewAllProducts}
                className="vb-btn-outline px-5 py-2.5 min-h-[44px] md:min-h-[42px] text-sm cursor-pointer"
              >
                <span>Explore Full Catalog</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>

              {products.length > 1 && (
                <span className="md:hidden text-sm font-medium text-[var(--text-muted)]">
                  Swipe →
                </span>
              )}
            </div>
          </div>
        </ScrollReveal>

        {/* Horizontal Swipe Row on Mobile (< 768px), 3-Column Grid on Tablet/Desktop */}
        <ScrollReveal>
          <div
            className={`flex overflow-x-auto snap-x snap-mandatory gap-3.5 pb-2 md:pb-0 md:grid md:overflow-visible ${gridColsClass} md:gap-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden`}
          >
            {products.map((product, idx) => {
              const meta = CATEGORY_EDITORIAL_META[product.category];
              const imageKey = product.category.toLowerCase() as ImageKey;
              const fallbackImage = SITE_IMAGES.categories[imageKey];
              const photoMeta = CATEGORY_PHOTO_META[imageKey];
              const cardImage = resolveSafeImageUrl(product.imageUrl, fallbackImage);
              const previewCuts = product.cuts.slice(0, 4);

              return (
                <article
                  key={product.id}
                  onClick={() => onOpenOrderPanel(product)}
                  data-testid={`teaser-bento-card-${product.category.toLowerCase()}`}
                  className="group relative w-[84vw] max-w-[330px] md:w-auto md:max-w-none shrink-0 snap-center h-full min-h-[300px] sm:min-h-[320px] md:min-h-[440px] rounded-3xl overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] bg-[#121316] cursor-pointer shadow-[var(--card-shadow)] transition-all duration-300 md:hover:-translate-y-1 flex flex-col justify-between"
                >
                  {/* Live Hover-Zoom Background Photography */}
                  <img
                    src={cardImage}
                    alt={photoMeta.alt}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className={`absolute inset-0 w-full h-full object-cover ${photoMeta.objectPositionClass} transition-transform duration-700 ease-out group-hover:scale-[1.07] motion-reduce:transform-none`}
                  />

                  {/* High-Contrast Vignette */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#111317] via-[#111317]/74 to-[#111317]/22 group-hover:via-[#111317]/78 transition-colors duration-300"
                  />

                  {/* Top Row: Category Specialty Pill + Number */}
                  <div className="relative z-10 p-4 md:p-6 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/95 text-[#C8102E] text-[10.5px] font-bold uppercase tracking-[0.16em] shadow-sm">
                      <Sparkles className="w-3 h-3 text-[#C8102E]" aria-hidden="true" />
                      <span>{meta.badge}</span>
                    </span>

                    <span className="font-mono tabular-nums text-xs font-bold text-white px-2.5 py-1 rounded-full bg-black/50 backdrop-blur-xs border border-white/15">
                      0{idx + 1}
                    </span>
                  </div>

                  {/* Bottom Content + Interactive Quick-Add Cut Tags */}
                  <div className="relative z-10 p-4 md:p-6 pt-0 space-y-3 md:space-y-4">
                    <div>
                      <p className="text-xs md:text-[11px] font-bold uppercase tracking-[0.18em] text-[#FF6B81]">
                        {product.category}
                      </p>
                      <h3 className="mt-0.5 font-display text-2xl md:text-[26px] font-bold text-white tracking-tight leading-tight">
                        {product.name || `${product.category} Cuts`}
                      </h3>
                      <p className="mt-1.5 text-sm text-white/88 leading-relaxed line-clamp-2">
                        {product.description || meta.subtitle}
                      </p>
                    </div>

                    {/* Interactive 1-Click Cut Quick-Add Chips (44px tap targets on mobile) */}
                    {previewCuts.length > 0 && (
                      <div
                        className="flex flex-wrap items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {previewCuts.map((cut, cutIdx) => (
                          <button
                            key={cut}
                            type="button"
                            onClick={() => onOpenOrderPanel(product, cut)}
                            title={`Order ${cut}`}
                            className={`${cutIdx >= 2 ? 'hidden md:inline-flex' : 'inline-flex'
                              } items-center gap-1 min-h-[44px] md:min-h-0 px-3 md:px-2.5 py-2 md:py-1 rounded-full bg-white/[0.14] hover:bg-[#C8102E] backdrop-blur-xs border border-white/25 hover:border-[#C8102E] text-sm md:text-[11px] font-medium text-white transition-all duration-150 cursor-pointer`}
                          >
                            <Plus className="w-3.5 h-3.5 md:w-3 md:h-3 text-[#FF8597] group-hover:text-white shrink-0" aria-hidden="true" />
                            <span>{cut}</span>
                          </button>
                        ))}
                        {product.cuts.length > 2 && (
                          <span className="md:hidden px-2 py-1 text-sm font-mono text-white/85">
                            +{product.cuts.length - 2} cuts
                          </span>
                        )}
                        {product.cuts.length > previewCuts.length && (
                          <span className="hidden md:inline px-2 py-1 text-[11px] font-mono text-white/80">
                            +{product.cuts.length - previewCuts.length} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Bottom Card Action Bar */}
                    <div className="pt-2.5 md:pt-3 border-t border-white/15 flex items-center justify-between gap-3">
                      <span className="text-sm md:text-xs text-white/85 font-medium">
                        {product.cuts.length} fresh cuts · Custom kg
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-sm font-bold text-white group-hover:text-[#FF8597] transition-colors shrink-0">
                        <span>Select Cuts</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </ScrollReveal>

        {/* Bottom Primary Catalog CTA */}
        <div className="pt-1 md:pt-2 text-center">
          <button
            type="button"
            onClick={onViewAllProducts}
            className="vb-btn-primary w-full sm:w-auto px-7 md:px-8 py-3.5 min-h-[48px] text-sm inline-flex items-center justify-center gap-2 cursor-pointer shadow-lg"
          >
            <span>Open Full Cuts Catalog &amp; Search</span>
            <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
