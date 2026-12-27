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
      className="no-print sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/96 dark:bg-[#121316]/95 backdrop-blur-md border-t border-[#E5E7EB] dark:border-white/10 px-3 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(17,24,39,0.16)]"
    >
      <div className="grid grid-cols-3 gap-2 max-w-md mx-auto">
        <a
          href={phoneHotline}
          aria-label="Call Victoria Butcheries hotline"
          className="h-10 px-2.5 rounded-full bg-[#F7F8FA] dark:bg-white/[0.06] hover:border-[#C8102E] text-[#111827] dark:text-white border border-[#D1D5DB] dark:border-white/15 inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors active:scale-95"
        >
          <Phone className="w-3.5 h-3.5 text-[#C8102E] dark:text-[#FF6B81] shrink-0" aria-hidden="true" />
          <span>Call</span>
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="h-10 px-2.5 rounded-full bg-[#F7F8FA] dark:bg-white/[0.06] hover:border-[#16A34A] text-[#111827] dark:text-white border border-[#D1D5DB] dark:border-white/15 inline-flex items-center justify-center gap-1.5 text-xs font-semibold transition-colors active:scale-95"
        >
          <MessageCircle className="w-3.5 h-3.5 text-[#16A34A] shrink-0" aria-hidden="true" />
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
