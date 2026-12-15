import { MessageCircle, Phone, ShoppingBag } from 'lucide-react';
import { buildWhatsAppInquiryUrl, BUSINESS_INFO } from '../lib/butcheryLogic';

interface MobileStorefrontBottomBarProps {
  onOrderNow: () => void;
}

export function MobileStorefrontBottomBar({ onOrderNow }: MobileStorefrontBottomBarProps) {
  const whatsappUrl = buildWhatsAppInquiryUrl();
  const phoneHotline = `tel:+${BUSINESS_INFO.primaryWhatsApp}`;

  return (
    <aside
      aria-label="Quick Contact & Order Actions"
      data-testid="mobile-storefront-bottom-bar"
      className="no-print sm:hidden fixed bottom-0 inset-x-0 z-40 bg-[#161212]/95 backdrop-blur-md border-t border-white/10 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]"
    >
      <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
        <a
          href={phoneHotline}
          aria-label="Call Victoria Butcheries hotline"
          className="h-10 px-2.5 rounded-full bg-white/[0.06] hover:bg-white/10 text-[var(--brand-cream)] border border-white/15 inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors active:scale-95"
        >
          <Phone className="w-3.5 h-3.5 text-[var(--brand-gold-light)] shrink-0" aria-hidden="true" />
          <span>Call</span>
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="h-10 px-2.5 rounded-full bg-white/[0.06] hover:bg-white/10 text-[var(--brand-cream)] border border-white/15 inline-flex items-center justify-center gap-1.5 text-xs font-medium transition-colors active:scale-95"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#25D366] shrink-0" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={onOrderNow}
          aria-label="View products catalog and order"
          className="vb-btn-primary h-10 px-3 text-xs cursor-pointer active:scale-95"
        >
          <ShoppingBag className="w-3.5 h-3.5 text-white shrink-0" aria-hidden="true" />
          <span>Order</span>
        </button>
      </div>
    </aside>
  );
}
