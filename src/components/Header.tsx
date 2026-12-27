import { useEffect, useRef, useState } from 'react';
import {
  ExternalLink,
  Menu,
  MessageCircle,
  Phone,
  ShoppingBag,
  X,
} from 'lucide-react';
import { buildWhatsAppInquiryUrl, BUSINESS_INFO } from '../lib/butcheryLogic';
import type { AppRoute } from '../types';
import { BrandEmblem } from './BrandEmblem';
import { ThemeToggleButton } from './ThemeToggleButton';

interface HeaderProps {
  currentRoute: AppRoute;
  cartCount: number;
  onNavigate: (route: AppRoute, sectionId?: string) => void;
  onOpenCart: () => void;
}

type NavSectionId = 'products' | 'exports' | 'about' | 'who-we-serve' | 'how-it-works' | 'contact';

const NAV_LINKS: { id: NavSectionId; label: string; href: string; badge?: string }[] = [
  { id: 'products', label: 'Products', href: '/products' },
  { id: 'exports', label: 'Exports', href: '/exports', badge: 'Soon' },
  { id: 'about', label: 'About', href: '/#about' },
  { id: 'who-we-serve', label: 'Who We Serve', href: '/#who-we-serve' },
  { id: 'how-it-works', label: 'How It Works', href: '/#how-it-works' },
  { id: 'contact', label: 'Contact', href: '/#contact' },
];

export function Header({
  currentRoute,
  cartCount,
  onNavigate,
  onOpenCart,
}: HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [hiddenOnScroll, setHiddenOnScroll] = useState(false);
  const [activeSection, setActiveSection] = useState<NavSectionId | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [badgeBounced, setBadgeBounced] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const prevCartCountRef = useRef(cartCount);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;

    const syncHeaderHeight = () => {
      if (window.scrollY <= 20) {
        document.documentElement.style.setProperty('--header-h', `${el.offsetHeight}px`);
      }
    };

    syncHeaderHeight();
    const ro = new ResizeObserver(syncHeaderHeight);
    ro.observe(el);
    window.addEventListener('resize', syncHeaderHeight, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', syncHeaderHeight);
    };
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      setIsScrolled(currentScrollY > 16);

      if (window.innerWidth < 1024) {
        if (currentScrollY > lastScrollYRef.current && currentScrollY > 90) {
          setHiddenOnScroll(true);
        } else if (currentScrollY < lastScrollYRef.current || currentScrollY < 20) {
          setHiddenOnScroll(false);
        }
      } else {
        setHiddenOnScroll(false);
      }
      lastScrollYRef.current = currentScrollY;
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (cartCount > prevCartCountRef.current) {
      setBadgeBounced(true);
      const timer = setTimeout(() => setBadgeBounced(false), 450);
      return () => clearTimeout(timer);
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    if (currentRoute !== 'store') return;

    const sections = NAV_LINKS.map((link) => document.getElementById(link.id)).filter(
      Boolean
    ) as HTMLElement[];

    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visibleEntries = entries.filter((entry) => entry.isIntersecting);
        if (visibleEntries.length > 0) {
          visibleEntries.sort(
            (a, b) => b.intersectionRatio - a.intersectionRatio
          );
          setActiveSection(visibleEntries[0].target.id as NavSectionId);
        }
      },
      {
        rootMargin: '-72px 0px -40% 0px',
        threshold: [0.1, 0.3, 0.6],
      }
    );

    sections.forEach((sec) => observer.observe(sec));
    return () => observer.disconnect();
  }, [currentRoute]);

  const handleNavClick = (sectionId?: NavSectionId) => {
    setMobileMenuOpen(false);
    if (!sectionId) {
      onNavigate('store', 'top');
      return;
    }
    if (sectionId === 'products') {
      onNavigate('products');
      return;
    }
    if (sectionId === 'exports') {
      onNavigate('exports');
      return;
    }
    onNavigate('store', sectionId);
  };

  const whatsappUrl = buildWhatsAppInquiryUrl();
  const phoneHotline = `tel:+${BUSINESS_INFO.primaryWhatsApp}`;
  const phoneDisplay = BUSINESS_INFO.primaryPhoneDisplay;

  return (
    <>
      <header
        ref={headerRef}
        className={`sticky top-0 z-40 w-full transition-all duration-200 ${
          hiddenOnScroll ? '-translate-y-full opacity-0' : 'translate-y-0 opacity-100'
        } ${
          isScrolled
            ? 'bg-[#161212]/95 backdrop-blur-md border-b border-[var(--brand-gold)]/30 shadow-[0_8px_24px_-12px_rgba(0,0,0,0.75)]'
            : 'bg-[#161212] border-b border-white/10'
        }`}
      >
        <div className="site-container h-14 sm:h-16 flex items-center justify-between gap-4">
          {/* Left: Compact Brand Emblem + Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              handleNavClick(undefined);
            }}
            aria-label="Victoria Butcheries Limited — Home"
            className="group flex items-center gap-2.5 min-w-0 shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] rounded-lg py-1"
          >
            <BrandEmblem variant="header" />
            <div className="min-w-0 leading-none">
              <span className="block font-display text-[15px] sm:text-[17px] font-semibold tracking-tight text-[var(--brand-cream)] group-hover:text-white transition-colors duration-150 whitespace-nowrap">
                {BUSINESS_INFO.shortName}
              </span>
              <span className="mt-0.5 block text-[9px] font-semibold uppercase tracking-[0.22em] text-[var(--brand-gold)]/85">
                Limited
              </span>
            </div>
          </a>

          {/* Center: Clean Editorial Navigation Links */}
          {currentRoute !== 'admin' && (
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-1 xl:gap-2"
            >
              {NAV_LINKS.map((link) => {
                const isActive =
                  currentRoute === 'products'
                    ? link.id === 'products'
                    : currentRoute === 'exports'
                    ? link.id === 'exports'
                    : activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.id);
                    }}
                    className={`relative inline-flex items-center gap-1.5 px-3 py-2 text-[13.5px] font-medium tracking-[0.01em] transition-colors duration-150 whitespace-nowrap shrink-0 group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] rounded-md ${
                      isActive
                        ? 'text-[var(--brand-gold-light)]'
                        : 'text-[var(--brand-cream)]/78 hover:text-white'
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.badge && (
                      <span className="px-1.5 py-0.25 rounded-full bg-[var(--brand-gold)]/18 border border-[var(--brand-gold)]/55 text-[9px] font-bold uppercase tracking-wider text-[var(--brand-gold-light)] leading-none">
                        {link.badge}
                      </span>
                    )}
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0.5 left-3 right-3 h-[1.5px] rounded-full bg-[var(--brand-gold)] transition-transform duration-200 origin-center ${
                        isActive
                          ? 'scale-x-100'
                          : 'scale-x-0 group-hover:scale-x-100'
                      }`}
                    />
                  </a>
                );
              })}
            </nav>
          )}

          {/* Right: Utility Controls */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            <ThemeToggleButton testId="header-theme-toggle" variant="chrome" />

            {currentRoute !== 'admin' ? (
              <button
                type="button"
                onClick={onOpenCart}
                aria-label={`Open order cart (${cartCount} items)`}
                data-testid="header-cart-button"
                className={`inline-flex items-center gap-2 h-9 px-3.5 sm:px-4 rounded-full border text-xs sm:text-[13px] font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] whitespace-nowrap shrink-0 ${
                  cartCount > 0
                    ? 'bg-[var(--brand-primary)] hover:bg-[var(--brand-primary-hover)] border-[var(--brand-gold)]/80 text-white shadow-sm'
                    : 'bg-white/[0.04] hover:bg-white/[0.09] border-[var(--brand-gold)]/45 hover:border-[var(--brand-gold)] text-[var(--brand-cream)] hover:text-white'
                } ${badgeBounced ? 'scale-105' : ''}`}
              >
                <ShoppingBag
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[var(--brand-gold-light)] shrink-0"
                  aria-hidden="true"
                />
                <span>Cart</span>
                {cartCount > 0 && (
                  <span className="min-w-[18px] h-[18px] px-1.5 rounded-full bg-black/35 text-[var(--brand-gold-light)] text-[11px] font-mono tabular-nums font-bold inline-flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onNavigate('store', 'top')}
                className="inline-flex items-center gap-2 h-9 px-4 rounded-full border border-[var(--brand-gold)]/60 bg-[var(--brand-primary)] text-white font-semibold text-xs sm:text-[13px] whitespace-nowrap cursor-pointer hover:bg-[var(--brand-primary-hover)] transition-colors shrink-0"
              >
                <span>Storefront</span>
              </button>
            )}

            {/* Mobile Hamburger Menu Toggle */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open mobile menu"
              aria-expanded={mobileMenuOpen}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-full border border-white/15 bg-white/[0.04] text-[var(--brand-cream)] hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-[var(--brand-gold-light)] cursor-pointer shrink-0 transition-colors"
            >
              <Menu className="w-4 h-4 text-[var(--brand-gold-light)]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-In Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation Menu"
          className="lg:hidden fixed inset-0 z-50 flex justify-end"
        >
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          <div className="relative w-full max-w-xs bg-[#161212] text-[var(--brand-cream)] h-full shadow-2xl flex flex-col justify-between border-l border-white/10 z-10 animate-in slide-in-from-right duration-200">
            <div className="h-14 px-4 border-b border-white/10 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <BrandEmblem variant="header" />
                <span className="font-display text-sm font-semibold text-[var(--brand-cream)] truncate">
                  {BUSINESS_INFO.shortName}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 rounded-full border border-white/15 text-[var(--brand-cream)]/80 hover:text-white hover:bg-white/10 inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[var(--brand-gold-light)]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-5 space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold)]/80 px-3 mb-2">
                Navigation
              </p>
              {NAV_LINKS.map((link) => {
                const isActive =
                  currentRoute === 'products'
                    ? link.id === 'products'
                    : currentRoute === 'exports'
                    ? link.id === 'exports'
                    : activeSection === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      handleNavClick(link.id);
                    }}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors duration-150 ${
                      isActive
                        ? 'bg-white/[0.07] text-[var(--brand-gold-light)] font-semibold'
                        : 'text-[var(--brand-cream)]/85 hover:bg-white/[0.05] hover:text-white'
                    }`}
                  >
                    <span>{link.label}</span>
                    {link.badge && (
                      <span className="px-2 py-0.5 rounded-full bg-[var(--brand-gold)]/18 border border-[var(--brand-gold)]/55 text-[10px] font-bold uppercase tracking-wider text-[var(--brand-gold-light)]">
                        {link.badge}
                      </span>
                    )}
                  </a>
                );
              })}

              <div className="pt-4 mt-4 border-t border-white/10">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onNavigate('admin');
                  }}
                  className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-medium text-[var(--brand-cream)]/70 hover:bg-white/[0.05] hover:text-[var(--brand-gold-light)] flex items-center justify-between cursor-pointer transition-colors"
                >
                  <span>Admin Portal</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[var(--brand-gold)]/80" aria-hidden="true" />
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-white/10 bg-black/25 space-y-2.5">
              <a
                href={phoneHotline}
                className="vb-btn-primary w-full min-h-[42px] px-4 py-2 text-xs cursor-pointer"
              >
                <Phone className="w-3.5 h-3.5 text-white" aria-hidden="true" />
                <span>Call Us ({phoneDisplay})</span>
              </a>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full min-h-[42px] px-4 py-2 rounded-full bg-white/[0.04] text-[var(--brand-cream)] text-xs font-semibold hover:bg-white/[0.09] inline-flex items-center justify-center gap-2 border border-white/15 transition-colors duration-150 cursor-pointer"
              >
                <MessageCircle className="w-3.5 h-3.5 text-[#25D366]" aria-hidden="true" />
                <span>WhatsApp Desk</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
