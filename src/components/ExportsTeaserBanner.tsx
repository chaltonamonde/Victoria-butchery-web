import { ArrowRight, Globe2, Plane } from 'lucide-react';
import { ScrollReveal } from './ScrollReveal';

interface ExportsTeaserBannerProps {
  onOpenExports: () => void;
}

const CORRIDOR_TAGS = [
  'Middle East & GCC',
  'East & Central Africa',
  'Global Air-Cargo Cold Chain',
] as const;

export function ExportsTeaserBanner({ onOpenExports }: ExportsTeaserBannerProps) {
  return (
    <section
      aria-labelledby="exports-teaser-heading"
      className="relative bg-[var(--bg-canvas)] text-[var(--text-primary)] pt-10 sm:pt-14 pb-2 transition-colors duration-200"
    >
      <div className="w-full site-container">
        <ScrollReveal>
          <div
            data-testid="exports-teaser-banner"
            className="relative overflow-hidden rounded-3xl vb-dark-stage border border-[var(--brand-gold)]/45 p-6 sm:p-8 lg:p-10 shadow-[0_24px_56px_-22px_rgba(0,0,0,0.8)]"
          >
            {/* Subtle Ambient Gold Radial Accent */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(227,199,122,0.18)_0%,transparent_70%)]"
            />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6 lg:gap-10">
              <div className="max-w-2xl space-y-3.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--brand-gold)]/15 border border-[var(--brand-gold)]/60 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold-light)]">
                    <Globe2 className="w-3.5 h-3.5 text-[var(--brand-gold)]" aria-hidden="true" />
                    <span>International Exports · Coming Soon</span>
                  </span>

                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/12 border border-emerald-400/35 text-[10.5px] font-semibold text-emerald-300">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                    <span>Accepting Early Overseas Inquiries</span>
                  </span>
                </div>

                <h2
                  id="exports-teaser-heading"
                  className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight leading-snug"
                >
                  Buying Meat from Outside Kenya? Talk to Our Export Desk
                </h2>

                <p className="text-xs sm:text-sm text-[var(--brand-cream)]/82 leading-relaxed">
                  Our dedicated international meat export program is launching soon. Overseas importers, hotel groups, supermarkets, and distributors can already enquire from abroad to align carcass or boxed-cut specifications, chilled/frozen logistics, and priority launch supply.
                </p>

                <div className="pt-1 flex flex-wrap items-center gap-2">
                  {CORRIDOR_TAGS.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/[0.06] border border-white/12 text-[11px] font-medium text-[var(--brand-cream)]/88"
                    >
                      <Plane className="w-3 h-3 text-[var(--brand-gold-light)]" aria-hidden="true" />
                      <span>{tag}</span>
                    </span>
                  ))}
                </div>
              </div>

              <div className="shrink-0">
                <button
                  type="button"
                  onClick={onOpenExports}
                  data-testid="exports-teaser-cta"
                  className="vb-btn-primary px-6 sm:px-7 py-3.5 min-h-[48px] text-xs sm:text-sm whitespace-nowrap cursor-pointer shadow-lg"
                >
                  <span>Explore Exports &amp; Enquire</span>
                  <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
