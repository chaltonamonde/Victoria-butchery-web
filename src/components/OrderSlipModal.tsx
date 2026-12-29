import { Download, Mail, MessageCircle, Printer, X } from 'lucide-react';
import {
  buildEmailOrderUrl,
  buildWhatsAppOrderUrl,
  BUSINESS_INFO,
  calculateOrderTotalWeightKg,
  formatKg,
} from '../lib/butcheryLogic';
import { downloadOrderSlipImage } from '../lib/receiptCanvas';
import type { Order } from '../types';
import { BrandEmblem } from './BrandEmblem';

interface OrderSlipModalProps {
  order: Order | null;
  onClose: () => void;
}

export function OrderSlipModal({ order, onClose }: OrderSlipModalProps) {
  if (!order) return null;

  const primaryWhatsAppUrl = buildWhatsAppOrderUrl(order, BUSINESS_INFO.primaryWhatsApp);
  const secondaryWhatsAppUrl = buildWhatsAppOrderUrl(order, BUSINESS_INFO.secondaryWhatsApp);
  const emailUrl = buildEmailOrderUrl(order);
  const totalWeightKg = calculateOrderTotalWeightKg(order.items);

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-[2px] flex items-center justify-center p-0 sm:p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-slip-title"
      data-testid="order-slip-modal"
    >
      <div className="bg-[var(--bg-surface)] text-[var(--text-primary)] w-full max-w-2xl rounded-none sm:rounded-3xl shadow-2xl overflow-hidden my-auto h-full max-h-[100dvh] sm:h-auto sm:max-h-[92vh] flex flex-col border-0 sm:border sm:border-[var(--border-subtle)] transition-colors duration-200">
        {/* Modal Top Bar */}
        <div className="no-print px-4 sm:px-6 py-3 sm:py-4 bg-[var(--chrome-dark)] text-white border-b border-[var(--brand-gold)]/35 flex items-center justify-between gap-3 sm:gap-4 shrink-0">
          <div className="min-w-0">
            <h2 id="order-slip-title" className="text-base font-bold text-[var(--brand-cream)] truncate">
              Digital Order Enquiry Slip
            </h2>
            <p className="text-sm sm:text-xs text-[var(--brand-cream)]/75 font-mono tabular-nums truncate">
              {order.orderNumber} · Confirmed by phone
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close digital order slip"
            className="w-11 h-11 sm:w-10 sm:h-10 rounded-full inline-flex items-center justify-center text-white/80 hover:bg-white/10 hover:text-white cursor-pointer transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Printable Receipt Body + Mobile Bottom Actions */}
        <div className="flex-1 overflow-y-auto">
          <div
            id="printable-order-slip"
            className="px-4 sm:px-8 py-4 sm:py-6 space-y-4 sm:space-y-6 bg-[var(--bg-surface)] text-[var(--text-primary)] transition-colors duration-200"
          >
            {/* Receipt Header */}
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 sm:gap-4 pb-4 sm:pb-5 border-b border-[var(--border-subtle)]">
              <div className="space-y-1.5 sm:space-y-2">
                <div className="flex items-center gap-3">
                  <BrandEmblem variant="badge" />
                  <div>
                    <p className="font-display text-lg font-bold text-[var(--text-primary)] leading-tight">
                      {BUSINESS_INFO.name}
                    </p>
                    <p className="text-sm sm:text-xs text-[var(--text-secondary)] mt-0.5">
                      {BUSINESS_INFO.tagline}
                    </p>
                  </div>
                </div>
                <p className="text-sm sm:text-xs font-mono tabular-nums text-[var(--text-muted)] break-words">
                  Phones: {BUSINESS_INFO.primaryPhoneDisplay} &amp; {BUSINESS_INFO.secondaryPhoneDisplay} ·{' '}
                  {BUSINESS_INFO.email}
                </p>
              </div>
              <div className="sm:text-right flex sm:block items-baseline justify-between gap-2 pt-2 sm:pt-0 border-t sm:border-t-0 border-[var(--border-subtle)]">
                <div>
                  <p className="text-xs text-[var(--text-muted)]">Order ID</p>
                  <p
                    className="font-mono tabular-nums text-lg font-bold text-[var(--brand-red-ink)]"
                    data-testid="slip-order-number"
                  >
                    {order.orderNumber}
                  </p>
                </div>
                <p className="text-sm sm:text-xs font-mono tabular-nums text-[var(--text-secondary)] mt-0.5">
                  {new Date(order.createdAt).toLocaleString('en-KE', {
                    dateStyle: 'medium',
                    timeStyle: 'short',
                  })}
                </p>
              </div>
            </div>

            {/* Customer & Delivery Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 vb-surface-muted rounded-2xl p-3.5 sm:p-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-[var(--text-muted)]">Customer</p>
                <p className="font-semibold text-[var(--text-primary)] mt-0.5">{order.customerName}</p>
                <p className="font-mono tabular-nums text-sm sm:text-xs text-[var(--text-secondary)] mt-0.5">
                  {order.customerPhone}
                </p>
                <p className="text-sm sm:text-xs text-[var(--brand-red-ink)] font-semibold mt-1">
                  Client Type: {order.clientType}
                </p>
              </div>
              <div>
                <p className="text-xs font-semibold text-[var(--text-muted)]">Delivery Schedule</p>
                <p className="font-semibold text-[var(--text-primary)] mt-0.5">
                  {order.deliveryDate} · {order.deliverySlot}
                </p>
                <p className="text-sm sm:text-xs text-[var(--text-secondary)] mt-0.5">
                  {order.county ? `${order.county} County · ` : ''}
                  {order.deliveryZone} — {order.area || order.deliveryAddress}
                </p>
                {order.deliveryInstructions && (
                  <p className="text-sm sm:text-xs text-[var(--text-muted)] mt-0.5">
                    Note: {order.deliveryInstructions}
                  </p>
                )}
              </div>
            </div>

            {/* Itemized Cuts Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--text-primary)] text-xs text-[var(--text-secondary)]">
                    <th className="py-2.5 pr-3 font-semibold">Cut &amp; Preparation</th>
                    <th className="py-2.5 pl-2 font-semibold text-right">Weight</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)]">
                  {order.items.map((item, index) => (
                    <tr key={`${item.productId}-${index}`}>
                      <td className="py-2.5 sm:py-3 pr-3">
                        <p className="font-semibold text-[var(--text-primary)]">{item.productName}</p>
                        <p className="text-sm sm:text-xs text-[var(--text-muted)]">
                          {item.displayCategory ?? item.category}
                          {item.prepNotes ? ` · Prep: ${item.prepNotes}` : ''}
                        </p>
                      </td>
                      <td className="py-2.5 sm:py-3 pl-2 text-right font-mono tabular-nums font-semibold text-[var(--text-primary)] whitespace-nowrap">
                        {formatKg(item.weightKg)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {order.orderNotes && (
              <div className="rounded-xl vb-surface-muted p-3.5 text-sm sm:text-xs text-[var(--text-secondary)]">
                <p className="font-semibold text-[var(--text-primary)] mb-1">Order Notes</p>
                <p className="whitespace-pre-wrap">{order.orderNotes}</p>
              </div>
            )}

            {/* Weight & Confirmation Summary */}
            <div className="border-t border-[var(--text-primary)] pt-3.5 sm:pt-4 space-y-1.5 text-sm">
              <div className="flex justify-between items-baseline">
                <span className="font-bold text-[var(--text-primary)] text-base">Total Enquiry Weight</span>
                <span className="font-mono tabular-nums text-xl font-bold text-[var(--brand-red-ink)]">
                  {totalWeightKg > 0 ? formatKg(totalWeightKg) : 'To confirm on call'}
                </span>
              </div>
              <p className="text-sm sm:text-xs text-[var(--text-secondary)]">
                Status: <span className="font-semibold text-[var(--text-primary)]">{order.status}</span> · Our team will call to confirm your order and delivery details before dispatch.
              </p>
            </div>
          </div>

          {/* Mobile Scroll-Inline Secondary Controls so receipt keeps maximum vertical room */}
          <div className="no-print sm:hidden px-4 pb-5 pt-2 space-y-2.5 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => void downloadOrderSlipImage(order)}
                className="vb-btn-outline min-h-[44px] px-3 py-2 text-sm cursor-pointer text-center"
              >
                <Download className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Save PNG</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="vb-btn-outline min-h-[44px] px-3 py-2 text-sm cursor-pointer text-center"
              >
                <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Print / PDF</span>
              </button>
            </div>

            <a
              href={secondaryWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="min-h-[44px] px-3 rounded-xl flex items-center justify-center text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--brand-red-ink)] hover:underline"
            >
              Alt WhatsApp: {BUSINESS_INFO.secondaryPhoneDisplay}
            </a>
          </div>
        </div>

        {/* Sticky Bottom Primary Dispatch Bar (Compact 1-row on Mobile, Full Action Bar on Desktop) */}
        <div className="no-print px-4 sm:px-6 py-3 sm:py-4 bg-[var(--bg-surface-muted)] border-t border-[var(--border-subtle)] space-y-3 shrink-0 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:pb-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 sm:gap-2.5">
            <a
              href={primaryWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={`min-h-[46px] sm:min-h-[44px] px-4 py-2.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors text-center sm:whitespace-nowrap ${
                order.channel === 'whatsapp' ? 'vb-btn-primary' : 'vb-btn-outline'
              }`}
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Send via WhatsApp ({BUSINESS_INFO.primaryPhoneDisplay})</span>
            </a>

            <a
              href={emailUrl}
              className={`min-h-[46px] sm:min-h-[44px] px-4 py-2.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors text-center sm:whitespace-nowrap ${
                order.channel === 'email' ? 'vb-btn-primary' : 'vb-btn-outline'
              }`}
            >
              <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Send via Email</span>
            </a>
          </div>

          <div className="hidden sm:flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void downloadOrderSlipImage(order)}
                className="vb-btn-outline min-h-[40px] px-4 py-2 text-xs cursor-pointer whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download Order Slip (PNG)</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="vb-btn-outline min-h-[40px] px-4 py-2 text-xs cursor-pointer whitespace-nowrap"
              >
                <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Print / Save PDF</span>
              </button>
            </div>

            <a
              href={secondaryWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--brand-red-ink)] hover:underline"
            >
              Alt WhatsApp: {BUSINESS_INFO.secondaryPhoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
