import { MessageCircle, MessageSquareText, Phone, ShoppingBag } from 'lucide-react';
import { buildWhatsAppInquiryUrl, BUSINESS_INFO } from '../lib/butcheryLogic';

interface MobileStorefrontBottomBarProps {
  onOrderNow: () => void;
}

/**
 * Unified 4-tab mobile dock (phones only): Call · WhatsApp · Chat · Order.
 * Replaces the separate floating "Chat with us" pill on small screens so nothing overlaps.
 */
export function MobileStorefrontBottomBar({ onOrderNow }: MobileStorefrontBottomBarProps) {
  const whatsappUrl = buildWhatsAppInquiryUrl();
  const phoneHotline = `tel:+${BUSINESS_INFO.primaryWhatsApp}`;

  const openLiveChat = () => {
    window.dispatchEvent(new Event('open-live-chat'));
  };

  const tabClass =
    'h-11 min-w-0 px-1 rounded-xl flex flex-col items-center justify-center gap-0.5 text-[11.5px] font-semibold leading-none text-[#111827] dark:text-white hover:bg-[#F7F8FA] dark:hover:bg-white/[0.06] transition-colors active:scale-95 cursor-pointer';

  return (
    <nav
      aria-label="Quick Contact & Order Actions"
      data-testid="mobile-storefront-bottom-bar"
      className="no-print sm:hidden fixed bottom-0 inset-x-0 z-40 bg-white/97 dark:bg-[#121316]/96 backdrop-blur-md border-t border-[#E5E7EB] dark:border-white/10 px-2 pt-1.5 pb-[max(0.5rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(17,24,39,0.16)]"
    >
      <div className="grid grid-cols-4 gap-1.5 max-w-md mx-auto">
        <a href={phoneHotline} aria-label="Call Victoria Butcheries hotline" className={tabClass}>
          <Phone className="w-[18px] h-[18px] text-[#C8102E] dark:text-[#FF6B81] shrink-0" aria-hidden="true" />
          <span>Call</span>
        </a>

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className={tabClass}
        >
          <MessageCircle className="w-[18px] h-[18px] text-[#16A34A] shrink-0" aria-hidden="true" />
          <span>WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={openLiveChat}
          aria-label="Open live chat with our team"
          data-testid="mobile-dock-chat-button"
          className={tabClass}
        >
          <MessageSquareText className="w-[18px] h-[18px] text-[#C8102E] dark:text-[#FF6B81] shrink-0" aria-hidden="true" />
          <span>Chat</span>
        </button>

        <button
          type="button"
          onClick={onOrderNow}
          aria-label="View products catalog and order"
          className="vb-btn-primary h-11 min-w-0 px-1 rounded-xl flex-col gap-0.5 text-[11.5px] leading-none cursor-pointer active:scale-95"
        >
          <ShoppingBag className="w-[18px] h-[18px] text-white shrink-0" aria-hidden="true" />
          <span>Order</span>
        </button>
      </div>
    </nav>
  );
}
