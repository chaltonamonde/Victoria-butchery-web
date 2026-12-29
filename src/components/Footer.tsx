import { useState } from 'react';
import { ChevronDown, Mail, MessageCircle, Phone } from 'lucide-react';
import { BUSINESS_INFO } from '../lib/butcheryLogic';
import { WEBSITE_CATEGORIES } from '../data/websiteCatalog';
import type { AppRoute } from '../types';
import { BrandEmblem } from './BrandEmblem';

interface FooterProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const [openSection, setOpenSection] = useState<'desk' | 'links' | null>(null);

  const toggleSection = (section: 'desk' | 'links') => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  return (
    <footer
      id="contact"
      className="scroll-mt-20 relative bg-[#161212] text-[var(--brand-cream)] transition-colors duration-200"
    >
      <div aria-hidden="true" className="vb-gold-hairline" />

      <div className="w-full site-container py-7 md:py-14">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 md:gap-8 pb-6 md:pb-10 border-b border-[var(--brand-gold)]/20">
          {/* Brand Summary */}
          <div className="md:col-span-5 space-y-2.5 md:space-y-3.5">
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
            <p className="text-sm md:text-[13px] text-[var(--brand-cream)]/75 leading-relaxed max-w-sm">
              Fresh beef cuts, offal &amp; soup, goat &amp; mutton, capon poultry, and fresh fish trimmed cleanly to your weight enquiry and delivered across Kenya.
            </p>
            <div className="flex flex-wrap gap-1.5 pt-1">
              {WEBSITE_CATEGORIES.map((category) => (
                <a
                  key={category}
                  href="/products"
                  onClick={(e) => {
                    e.preventDefault();
                    onNavigate('products');
                  }}
                  className="px-2.5 py-1 rounded-full bg-white/[0.06] hover:bg-[var(--brand-primary)] border border-white/12 text-[11px] font-medium text-white/85 transition-colors"
                >
                  {category}
                </a>
              ))}
            </div>
          </div>

          {/* Orders & Dispatch Desk — Collapsible Card on Mobile, Always Open on Desktop */}
          <div className="md:col-span-4">
            {/* Mobile Accordion Trigger */}
            <div className="md:hidden rounded-2xl border border-white/12 bg-white/[0.04] overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('desk')}
                aria-expanded={openSection === 'desk'}
                aria-controls="footer-desk-mobile"
                className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand-gold-light)]">
                  Orders &amp; Dispatch Desk
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[var(--brand-gold-light)] transition-transform duration-200 ${
                    openSection === 'desk' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openSection === 'desk' && (
                <div id="footer-desk-mobile" className="px-4 pb-4 pt-1 space-y-2 border-t border-white/10">
                  <div className="grid grid-cols-2 gap-2">
                    <a
                      href={`tel:+${BUSINESS_INFO.primaryPhoneRaw}`}
                      className="min-h-[44px] px-3 rounded-xl bg-white/[0.07] hover:bg-[var(--brand-primary)] border border-white/12 flex items-center justify-center gap-1.5 text-sm font-mono tabular-nums text-white transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-[var(--brand-gold-light)] shrink-0" aria-hidden="true" />
                      <span>{BUSINESS_INFO.primaryPhoneDisplay}</span>
                    </a>
                    <a
                      href={`tel:+${BUSINESS_INFO.secondaryPhoneRaw}`}
                      className="min-h-[44px] px-3 rounded-xl bg-white/[0.07] hover:bg-[var(--brand-primary)] border border-white/12 flex items-center justify-center gap-1.5 text-sm font-mono tabular-nums text-white transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-[var(--brand-gold-light)] shrink-0" aria-hidden="true" />
                      <span>{BUSINESS_INFO.secondaryPhoneDisplay}</span>
                    </a>
                  </div>

                  <a
                    href={`https://wa.me/${BUSINESS_INFO.primaryWhatsApp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] hover:bg-[var(--brand-primary)] border border-white/12 flex items-center gap-2 text-sm text-white transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" aria-hidden="true" />
                    <span>WhatsApp: {BUSINESS_INFO.primaryPhoneDisplay}</span>
                  </a>

                  <a
                    href={`mailto:${BUSINESS_INFO.email}`}
                    className="min-h-[44px] px-3.5 rounded-xl bg-white/[0.07] hover:bg-[var(--brand-primary)] border border-white/12 flex items-center gap-2 text-sm text-white break-all transition-colors"
                  >
                    <Mail className="w-4 h-4 text-[var(--brand-gold-light)] shrink-0" aria-hidden="true" />
                    <span className="truncate">{BUSINESS_INFO.email}</span>
                  </a>
                </div>
              )}
            </div>

            {/* Desktop Layout (Unchanged) */}
            <div className="hidden md:block space-y-2.5 text-sm">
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
          </div>

          {/* Quick Links — Collapsible Card on Mobile, Always Open on Desktop */}
          <div className="md:col-span-3">
            {/* Mobile Accordion Trigger */}
            <div className="md:hidden rounded-2xl border border-white/12 bg-white/[0.04] overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('links')}
                aria-expanded={openSection === 'links'}
                aria-controls="footer-links-mobile"
                className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <span className="text-xs font-bold uppercase tracking-[0.18em] text-[var(--brand-gold-light)]">
                  Quick Links
                </span>
                <ChevronDown
                  className={`w-4 h-4 text-[var(--brand-gold-light)] transition-transform duration-200 ${
                    openSection === 'links' ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>

              {openSection === 'links' && (
                <ul
                  id="footer-links-mobile"
                  className="px-3 pb-3 pt-1 grid grid-cols-2 gap-1.5 border-t border-white/10 text-sm text-[var(--brand-cream)]/90"
                >
                  <li>
                    <a
                      href="/products"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('products');
                      }}
                      className="min-h-[44px] px-2.5 rounded-xl flex items-center hover:bg-white/[0.06] hover:text-[var(--brand-gold-light)]"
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
                      className="min-h-[44px] px-2.5 rounded-xl flex items-center gap-1.5 hover:bg-white/[0.06] hover:text-[var(--brand-gold-light)]"
                    >
                      <span>Exports</span>
                      <span className="px-1.5 py-0.5 rounded-full bg-[var(--brand-gold)]/20 border border-[var(--brand-gold)]/45 text-[9px] font-bold uppercase text-[var(--brand-gold-light)] leading-none">
                        Soon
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
                      className="min-h-[44px] px-2.5 rounded-xl flex items-center hover:bg-white/[0.06] hover:text-[var(--brand-gold-light)]"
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
                      className="min-h-[44px] px-2.5 rounded-xl flex items-center hover:bg-white/[0.06] hover:text-[var(--brand-gold-light)]"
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
                      className="min-h-[44px] px-2.5 rounded-xl flex items-center hover:bg-white/[0.06] hover:text-[var(--brand-gold-light)]"
                    >
                      How It Works
                    </a>
                  </li>
                  <li>
                    <a
                      href="/admin"
                      onClick={(e) => {
                        e.preventDefault();
                        onNavigate('admin');
                      }}
                      className="min-h-[44px] px-2.5 rounded-xl flex items-center text-[var(--brand-cream)]/65 hover:bg-white/[0.06] hover:text-[var(--brand-gold-light)]"
                    >
                      Staff Portal
                    </a>
                  </li>
                </ul>
              )}
            </div>

            {/* Desktop Layout (Unchanged) */}
            <div className="hidden md:block space-y-2.5 text-sm">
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
        </div>

        <div className="pt-4 sm:pt-6 pb-2 sm:pr-36 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-[var(--brand-cream)]/65">
          <p>© {new Date().getFullYear()} {BUSINESS_INFO.name}. All rights reserved.</p>
          <p>Quality Meat, Freshness and Excellence You Can Trust · Delivery across Kenya.</p>
        </div>
      </div>
    </footer>
  );
}
