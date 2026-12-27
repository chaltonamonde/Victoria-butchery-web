import { BUSINESS_INFO } from '../lib/butcheryLogic';
import type { AppRoute } from '../types';
import { BrandEmblem } from './BrandEmblem';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer
      id="contact"
      className="scroll-mt-20 relative bg-[#161212] text-[var(--brand-cream)] transition-colors duration-200"
    >
      <div aria-hidden="true" className="vb-gold-hairline" />

      <div className="w-full site-container py-12 sm:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[var(--brand-gold)]/20">
          <div className="md:col-span-5 space-y-3.5">
            <div className="flex items-center gap-3.5">
              <BrandEmblem variant="footer" lazy />
              <div className="min-w-0">
                <p className="font-display text-lg sm:text-xl font-bold text-[var(--brand-cream)] leading-tight">
                  {BUSINESS_INFO.name}
                </p>
                <p className="mt-1 text-xs font-semibold text-[var(--brand-gold-light)]">
                  &ldquo;{BUSINESS_INFO.tagline}&rdquo;
                </p>
              </div>
            </div>
            <p className="text-xs sm:text-[13px] text-[var(--brand-cream)]/75 leading-relaxed max-w-sm">
              Fresh beef, goat, chicken, and pork trimmed to your exact kilogram weight in our chilled butchery and delivered across Kenya.
            </p>
          </div>

          <div className="md:col-span-4 space-y-2.5 text-sm">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold-light)]">
              Orders &amp; Dispatch Desk
            </p>
            <p className="font-mono tabular-nums text-[var(--brand-cream)]/90">
              Phones:{' '}
              <a
                href={`tel:+${BUSINESS_INFO.primaryPhoneRaw}`}
                className="underline decoration-[var(--brand-gold)]/70 hover:text-[var(--brand-gold-light)] transition-colors"
              >
                {BUSINESS_INFO.primaryPhoneDisplay}
              </a>{' '}
              &amp;{' '}
              <a
                href={`tel:+${BUSINESS_INFO.secondaryPhoneRaw}`}
                className="underline decoration-[var(--brand-gold)]/70 hover:text-[var(--brand-gold-light)] transition-colors"
              >
                {BUSINESS_INFO.secondaryPhoneDisplay}
              </a>
            </p>
            <p className="font-mono tabular-nums text-[var(--brand-cream)]/90">
              WhatsApp:{' '}
              <a
                href={`https://wa.me/${BUSINESS_INFO.primaryWhatsApp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline decoration-[var(--brand-gold)]/70 hover:text-[var(--brand-gold-light)] transition-colors"
              >
                {BUSINESS_INFO.primaryPhoneDisplay}
              </a>
            </p>
            <p className="text-[var(--brand-cream)]/90">
              Email:{' '}
              <a
                href={`mailto:${BUSINESS_INFO.email}`}
                className="underline decoration-[var(--brand-gold)]/70 hover:text-[var(--brand-gold-light)] transition-colors break-all"
              >
                {BUSINESS_INFO.email}
              </a>
            </p>
          </div>

          <div className="md:col-span-3 space-y-2.5 text-sm">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold-light)]">
              Quick Links
            </p>
            <ul className="space-y-2 text-[var(--brand-cream)]/85">
              <li>
                <a
                  href="/products"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('products');
                  }}
                  className="hover:text-[var(--brand-gold-light)] hover:underline decoration-[var(--brand-gold)]"
                >
                  Fresh Cuts Catalog
                </a>
              </li>
              <li>
                <a
                  href="/exports"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('exports');
                  }}
                  className="inline-flex items-center gap-2 hover:text-[var(--brand-gold-light)] hover:underline decoration-[var(--brand-gold)]"
                >
                  <span>International Exports</span>
                  <span className="px-1.5 py-0.5 rounded-full bg-[var(--brand-gold)]/15 border border-[var(--brand-gold)]/45 text-[9px] font-bold uppercase tracking-wider text-[var(--brand-gold-light)] leading-none">
                    Coming Soon
                  </span>
                </a>
              </li>
              <li>
                <a
                  href="/#about"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('store', 'about');
                  }}
                  className="hover:text-[var(--brand-gold-light)] hover:underline decoration-[var(--brand-gold)]"
                >
                  About Our Shop
                </a>
              </li>
              <li>
                <a
                  href="/#who-we-serve"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('store', 'who-we-serve');
                  }}
                  className="hover:text-[var(--brand-gold-light)] hover:underline decoration-[var(--brand-gold)]"
                >
                  Who We Serve
                </a>
              </li>
              <li>
                <a
                  href="/#how-it-works"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('store', 'how-it-works');
                  }}
                  className="hover:text-[var(--brand-gold-light)] hover:underline decoration-[var(--brand-gold)]"
                >
                  How It Works
                </a>
              </li>
              <li className="pt-1">
                <a
                  href="/admin"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('admin');
                  }}
                  className="text-xs text-[var(--brand-cream)]/55 hover:text-[var(--brand-gold-light)] transition-colors"
                >
                  Staff Portal
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-6 pb-10 sm:pb-2 sm:pr-36 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--brand-cream)]/65">
          <p>© {new Date().getFullYear()} {BUSINESS_INFO.name}. All rights reserved.</p>
          <p>Quality Meat, Freshness and Excellence You Can Trust · Delivery across Kenya.</p>
        </div>
      </div>
    </footer>
  );
}
