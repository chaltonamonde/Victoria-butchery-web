import { ArrowRight, Plus, Sparkles } from 'lucide-react';
import { CATEGORY_EDITORIAL_META } from '../data/fallbackCatalog';
import { SITE_IMAGES } from '../lib/images';
import { BrandSwoosh } from './BrandSwoosh';
import { ScrollReveal } from './ScrollReveal';
import type { Product } from '../types';

interface ProductsTeaserProps {
  products: Product[];
  onViewAllProducts: () => void;
  onOpenOrderPanel: (product: Product, initialCut?: string) => void;
}

function getBentoSpanClass(index: number, total: number): string {
  if (total === 1) return 'lg:col-span-12';
  if (total === 2) return 'lg:col-span-6';
  // Asymmetric 7/5 + 5/7 editorial magazine bento rhythm
  const mod = index % 4;
  if (mod === 0 || mod === 3) return 'lg:col-span-7';
  return 'lg:col-span-5';
}

export function ProductsTeaser({
  products,
  onViewAllProducts,
  onOpenOrderPanel,
}: ProductsTeaserProps) {
  return (
    <section
      id="products"
      className="scroll-mt-20 relative overflow-hidden bg-[var(--bg-canvas)] text-[var(--text-primary)] py-14 sm:py-20 transition-colors duration-200"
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

      <div className="relative z-10 w-full site-container space-y-10">
        {/* Editorial Section Header */}
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2.5">
                <span className="h-px w-7 bg-[var(--brand-gold)]" aria-hidden="true" />
                <p className="vb-eyebrow">CURATED BUTCHER&apos;S SELECTION</p>
              </div>

              <h2
                id="products-teaser-heading"
                className="mt-2 font-display text-[clamp(1.85rem,4vw,2.85rem)] font-bold text-[var(--text-primary)] tracking-tight leading-tight"
              >
                Fresh Cuts, Trimmed to Order
              </h2>

              <p className="mt-2.5 text-sm sm:text-base text-[var(--text-secondary)] leading-relaxed">
                Tap any cut tag below to pre-select it instantly, or open a category to customize exact kilogram weights and butcher preparation notes.
              </p>
            </div>

            <div className="shrink-0">
              <button
                type="button"
                onClick={onViewAllProducts}
                className="vb-btn-outline px-5 py-2.5 min-h-[42px] text-xs sm:text-sm cursor-pointer"
              >
                <span>Explore Full Catalog</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Asymmetric Editorial Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-6">
          {products.map((product, idx) => {
            const meta = CATEGORY_EDITORIAL_META[product.category];
            const fallbackImage =
              SITE_IMAGES.categories[
                product.category.toLowerCase() as keyof typeof SITE_IMAGES.categories
              ];
            const cardImage = product.imageUrl || fallbackImage;
            const spanClass = getBentoSpanClass(idx, products.length);
            const isWideCard = idx % 4 === 0 || idx % 4 === 3;
            const previewCuts = product.cuts.slice(0, isWideCard ? 5 : 4);

            return (
              <ScrollReveal key={product.id} delayMs={idx * 65} className={spanClass}>
                <article
                  onClick={() => onOpenOrderPanel(product)}
                  data-testid={`teaser-bento-card-${product.category.toLowerCase()}`}
                  className="group relative min-h-[380px] sm:min-h-[420px] rounded-3xl overflow-hidden border border-[var(--border-subtle)] hover:border-[var(--brand-gold)] bg-[#161212] cursor-pointer shadow-[var(--card-shadow)] transition-all duration-300 hover:-translate-y-1 flex flex-col justify-between"
                >
                  {/* Live Hover-Zoom Background Photography */}
                  <img
                    src={cardImage}
                    alt={product.name || product.category}
                    referrerPolicy="no-referrer"
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.07] motion-reduce:transform-none"
                  />

                  {/* Layered Cinema Vignette */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#161212] via-[#161212]/65 to-[#161212]/18 group-hover:via-[#161212]/72 transition-colors duration-300"
                  />

                  {/* Top Row: Editorial Number + Category Specialty Pill */}
                  <div className="relative z-10 p-5 sm:p-6 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#161212]/72 backdrop-blur-md border border-[var(--brand-gold)]/45 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--brand-gold-light)]">
                      <Sparkles className="w-3 h-3 text-[var(--brand-gold)]" aria-hidden="true" />
                      <span>{meta.badge}</span>
                    </span>

                    <span className="font-mono tabular-nums text-xs font-bold text-white/75 px-2.5 py-1 rounded-full bg-black/45 backdrop-blur-xs border border-white/10">
                      0{idx + 1}
                    </span>
                  </div>

                  {/* Bottom Content + Interactive Quick-Add Cut Tags */}
                  <div className="relative z-10 p-5 sm:p-6 pt-0 space-y-4">
                    <div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--brand-gold-light)]/90">
                        {product.category}
                      </p>
                      <h3 className="mt-0.5 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight leading-tight">
                        {product.name || `${product.category} Cuts`}
                      </h3>
                      <p className="mt-1.5 text-xs sm:text-sm text-[var(--brand-cream)]/84 leading-relaxed max-w-xl line-clamp-2">
                        {product.description || meta.subtitle}
                      </p>
                    </div>

                    {/* Interactive 1-Click Cut Quick-Add Chips */}
                    {previewCuts.length > 0 && (
                      <div
                        className="flex flex-wrap items-center gap-1.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {previewCuts.map((cut) => (
                          <button
                            key={cut}
                            type="button"
                            onClick={() => onOpenOrderPanel(product, cut)}
                            title={`Order ${cut}`}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/[0.09] hover:bg-[var(--brand-primary)] backdrop-blur-xs border border-white/15 hover:border-[var(--brand-gold-light)] text-[11px] font-medium text-[var(--brand-cream)] hover:text-white transition-all duration-150 cursor-pointer"
                          >
                            <Plus className="w-3 h-3 text-[var(--brand-gold-light)]" aria-hidden="true" />
                            <span>{cut}</span>
                          </button>
                        ))}
                        {product.cuts.length > previewCuts.length && (
                          <span className="px-2 py-1 text-[11px] font-mono text-[var(--brand-gold-light)]/85">
                            +{product.cuts.length - previewCuts.length} more
                          </span>
                        )}
                      </div>
                    )}

                    {/* Bottom Card Action Bar */}
                    <div className="pt-3 border-t border-white/12 flex items-center justify-between gap-3">
                      <span className="text-xs text-[var(--brand-cream)]/75 font-medium">
                        {product.cuts.length} fresh cuts · Custom kg
                      </span>

                      <span className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[var(--brand-gold-light)] group-hover:text-white transition-colors">
                        <span>Select Cut &amp; Weight</span>
                        <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </article>
              </ScrollReveal>
            );
          })}
        </div>

        {/* Bottom Primary Catalog CTA */}
        <div className="pt-2 text-center">
          <button
            type="button"
            onClick={onViewAllProducts}
            className="vb-btn-primary px-8 py-3.5 min-h-[48px] text-sm inline-flex items-center gap-2 cursor-pointer shadow-lg"
          >
            <span>Open Full Cuts Catalog &amp; Search</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
