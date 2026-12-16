import { useState } from 'react';
import { Mail, MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  calculateCartTotals,
  CLIENT_TYPES,
  DELIVERY_SLOTS,
  DELIVERY_ZONES,
  formatKg,
  roundWeightKg,
  validateCheckoutForm,
} from '../lib/butcheryLogic';
import type {
  CartItem,
  CheckoutFormInput,
  ClientType,
  DeliveryTimeSlot,
  DispatchChannel,
  ValidationErrors,
} from '../types';

interface CartCheckoutDrawerProps {
  isOpen: boolean;
  cart: CartItem[];
  onClose: () => void;
  onAddMoreCuts?: () => void;
  onUpdateWeight: (cartItemId: string, weightKg: number) => void;
  onUpdatePrepNotes?: (cartItemId: string, prepNotes: string) => void;
  onRemoveItem: (cartItemId: string) => void;
  onSubmitOrder: (form: CheckoutFormInput) => Promise<void>;
}

export function CartCheckoutDrawer({
  isOpen,
  cart,
  onClose,
  onAddMoreCuts,
  onUpdateWeight,
  onUpdatePrepNotes,
  onRemoveItem,
  onSubmitOrder,
}: CartCheckoutDrawerProps) {
  const todayIso = new Date().toISOString().slice(0, 10);

  const [clientType, setClientType] = useState<ClientType>('Household');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [county, setCounty] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<string>(DELIVERY_ZONES[0]);
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [deliveryDate, setDeliveryDate] = useState(todayIso);
  const [deliverySlot, setDeliverySlot] = useState<DeliveryTimeSlot>(DELIVERY_SLOTS[0]);
  const [channel, setChannel] = useState<DispatchChannel>('whatsapp');
  const [errors, setErrors] = useState<ValidationErrors>({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [website, setWebsite] = useState('');

  if (!isOpen) return null;

  const totals = calculateCartTotals(cart);

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;
    if (website.trim()) {
      setSubmissionError('We couldn’t submit the order. Please try again.');
      return;
    }

    const formData: CheckoutFormInput = {
      clientType,
      customerName,
      customerPhone,
      county,
      deliveryZone,
      deliveryAddress,
      deliveryInstructions,
      orderNotes,
      deliveryDate,
      deliverySlot,
      channel,
    };

    const validationErrors = validateCheckoutForm(formData);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    setSubmissionError(null);
    try {
      await onSubmitOrder(formData);
      setClientType('Household');
      setCustomerName('');
      setCustomerPhone('');
      setCounty('');
      setDeliveryAddress('');
      setDeliveryInstructions('');
      setOrderNotes('');
      setErrors({});
    } catch (error) {
      console.error('Could not save customer order to Firestore.', error);
      setSubmissionError(
        'We couldn’t save your order. Please try again; your form and cart are still here.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="cart-drawer-title"
      data-testid="cart-checkout-drawer"
    >
      <button
        type="button"
        aria-label="Close order cart overlay"
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      <div className="w-full max-w-2xl bg-[var(--bg-surface)] text-[var(--text-primary)] h-full flex flex-col shadow-2xl overflow-hidden border-l border-[var(--border-subtle)] transition-colors duration-200">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] flex items-center justify-between gap-3 bg-[var(--bg-surface-muted)]">
          <div className="min-w-0">
            <p className="vb-eyebrow">Order Summary</p>
            <h2 id="cart-drawer-title" className="font-display text-xl font-bold text-[var(--text-primary)] truncate">
              Your Meat Order Cart
            </h2>
            <p className="text-xs text-[var(--text-secondary)] font-mono tabular-nums mt-0.5">
              {cart.length} {cart.length === 1 ? 'cut' : 'cuts'} · {formatKg(totals.totalWeightKg)} total
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {onAddMoreCuts && (
              <button
                type="button"
                onClick={onAddMoreCuts}
                className="vb-btn-outline h-9 px-3.5 text-xs cursor-pointer whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Add Cuts</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close order cart"
              className="w-10 h-10 rounded-full inline-flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {cart.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingBag className="w-10 h-10 text-[var(--text-muted)] mx-auto" aria-hidden="true" />
              <p className="mt-4 text-base font-semibold text-[var(--text-primary)]">
                Your meat cart is empty
              </p>
              <p className="mt-1 text-sm text-[var(--text-secondary)]">
                Select beef, goat, chicken, and pork cuts to build your multi-item order.
              </p>
              <button
                type="button"
                onClick={onAddMoreCuts ?? onClose}
                className="mt-6 vb-btn-primary px-6 py-2.5 min-h-[44px] text-sm cursor-pointer"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Select Cuts &amp; Build Order</span>
              </button>
            </div>
          ) : (
            <>
              {/* Cart Items List */}
              <div className="space-y-3">
                <ul className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                  {cart.map((item) => {
                    const maxKg = 10000;
                    return (
                      <li key={item.id} className="py-4 flex flex-col gap-2.5">
                        <div className="flex items-start justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-sm font-bold text-[var(--text-primary)]">{item.productName}</p>
                            <p className="text-xs text-[var(--text-muted)] mt-0.5">
                              {item.category} · Cut fresh to order
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label={`Remove ${item.productName} from cart`}
                            className="p-2 rounded-full text-[var(--text-muted)] hover:text-[var(--brand-accent-ink)] hover:bg-[var(--bg-surface-muted)] cursor-pointer transition-colors shrink-0"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>

                        {onUpdatePrepNotes ? (
                          <input
                            type="text"
                            maxLength={160}
                            value={item.prepNotes}
                            onChange={(e) => onUpdatePrepNotes(item.id, e.target.value)}
                            placeholder="Add butcher prep note (optional): e.g. stew cubes, mince twice..."
                            aria-label={`Preparation notes for ${item.productName}`}
                            className="vb-input w-full h-9 px-3 text-xs rounded-xl"
                          />
                        ) : (
                          item.prepNotes && (
                            <p className="text-xs text-[var(--text-secondary)]">
                              Prep: {item.prepNotes}
                            </p>
                          )
                        )}

                        <div className="flex items-center justify-between gap-4 pt-0.5">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateWeight(item.id, roundWeightKg(item.weightKg - 0.5))
                              }
                              aria-label={`Decrease weight for ${item.productName}`}
                              className="w-8 h-8 rounded-full border border-[var(--border-strong)] inline-flex items-center justify-center bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--brand-gold)] cursor-pointer"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>

                            <div className="relative w-24">
                              <input
                                type="number"
                                inputMode="decimal"
                                step="0.25"
                                min="0.25"
                                max={maxKg}
                                aria-label={`Exact kilogram weight for ${item.productName}`}
                                value={item.weightKg}
                                onChange={(e) => {
                                  const val = parseFloat(e.target.value);
                                  if (Number.isFinite(val) && val >= 0.25) {
                                    onUpdateWeight(item.id, Math.min(maxKg, roundWeightKg(val)));
                                  }
                                }}
                                className="vb-input w-full h-8 pl-2.5 pr-7 text-xs font-mono tabular-nums font-bold rounded-lg text-center"
                              />
                              <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-[10px] font-mono text-[var(--text-muted)]">
                                kg
                              </span>
                            </div>

                            <button
                              type="button"
                              disabled={item.weightKg + 0.5 > maxKg}
                              onClick={() =>
                                onUpdateWeight(
                                  item.id,
                                  Math.min(maxKg, roundWeightKg(item.weightKg + 0.5))
                                )
                              }
                              aria-label={`Increase weight for ${item.productName}`}
                              className="w-8 h-8 rounded-full border border-[var(--border-strong)] inline-flex items-center justify-center bg-[var(--bg-surface-muted)] text-[var(--text-primary)] hover:border-[var(--brand-gold)] disabled:opacity-40 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          </div>

                          <span className="font-mono tabular-nums text-xs font-semibold text-[var(--text-secondary)]">
                            {formatKg(item.weightKg)}
                          </span>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                {onAddMoreCuts && (
                  <button
                    type="button"
                    onClick={onAddMoreCuts}
                    className="w-full py-2.5 px-4 rounded-xl border border-dashed border-[var(--brand-gold)]/75 hover:border-[var(--brand-gold)] bg-[var(--bg-surface-muted)]/60 hover:bg-[var(--bg-surface-muted)] text-xs font-semibold text-[var(--brand-accent-ink)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Add More Cuts (Beef, Goat, Chicken or Pork)</span>
                  </button>
                )}
              </div>

              {/* Weight Summary */}
              <div className="vb-surface-muted rounded-2xl p-4 space-y-2 text-sm">
                <div className="flex justify-between text-[var(--text-secondary)]">
                  <span>Selected Cuts</span>
                  <span className="font-mono tabular-nums font-medium text-[var(--text-primary)]">
                    {cart.length} {cart.length === 1 ? 'item' : 'items'}
                  </span>
                </div>
                <div className="pt-2 border-t border-[var(--border-subtle)] flex justify-between items-baseline">
                  <span className="font-bold text-[var(--text-primary)]">Total Order Weight</span>
                  <span className="font-mono tabular-nums text-lg font-bold text-[var(--brand-red-ink)]">
                    {formatKg(totals.totalWeightKg)}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] pt-1">
                  Our team will call you to confirm availability, final preparation, and delivery details before dispatch.
                </p>
              </div>

              {/* Checkout Form */}
              <form id="checkout-form" onSubmit={handleCheckoutSubmit} noValidate className="space-y-4">
                <div className="absolute -left-[10000px]" aria-hidden="true">
                  <label htmlFor="checkout-website">Leave this field empty</label>
                  <input
                    id="checkout-website"
                    name="website"
                    type="text"
                    value={website}
                    onChange={(event) => setWebsite(event.target.value)}
                    autoComplete="off"
                    tabIndex={-1}
                  />
                </div>
                {submissionError && (
                  <p
                    role="alert"
                    className="rounded-xl border border-[#FECACA] dark:border-red-800/60 bg-[#FEF2F2] dark:bg-red-950/50 px-3.5 py-3 text-xs leading-relaxed text-[#991B1B] dark:text-[#FCA5A5]"
                    data-testid="checkout-submit-error"
                  >
                    {submissionError}
                  </p>
                )}
                <div>
                  <h3 className="text-base font-bold text-[var(--text-primary)]">
                    Delivery &amp; Order Dispatch Details
                  </h3>
                  <p className="text-xs text-[var(--text-muted)] mt-0.5">
                    We deliver across different parts of Kenya and call to confirm every order before dispatch.
                  </p>
                </div>

                {/* Client Type Selector */}
                <fieldset>
                  <legend className="text-xs font-semibold text-[var(--text-primary)] mb-2">
                    Ordering For
                  </legend>
                  <div
                    className="grid grid-cols-3 gap-2"
                    role="radiogroup"
                    aria-label="Client type"
                  >
                    {CLIENT_TYPES.map((typeOption) => {
                      const isSelected = clientType === typeOption;
                      return (
                        <button
                          key={typeOption}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setClientType(typeOption)}
                          data-testid={`checkout-client-type-${typeOption.toLowerCase()}`}
                          className={`min-h-[42px] px-3 py-2 rounded-full text-xs sm:text-sm font-semibold border transition-colors whitespace-nowrap cursor-pointer ${
                            isSelected
                              ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)]'
                              : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)] border-[var(--border-subtle)] hover:border-[var(--brand-gold)] hover:text-[var(--text-primary)]'
                          }`}
                        >
                          {typeOption}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                  <div>
                    <label htmlFor="checkout-name" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                      Full Name or Business Name
                    </label>
                    <input
                      id="checkout-name"
                      type="text"
                      required
                      maxLength={100}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Faith Wambui or Savanna Hotel"
                      className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                    />
                    {errors.customerName && (
                      <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.customerName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="checkout-phone" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="checkout-phone"
                      type="tel"
                      inputMode="tel"
                      required
                      maxLength={24}
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="e.g. 0712 345 678 or 0115 593 115"
                      className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums rounded-xl"
                    />
                    {errors.customerPhone && (
                      <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.customerPhone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="checkout-county" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                      County
                    </label>
                    <input
                      id="checkout-county"
                      type="text"
                      required
                      maxLength={80}
                      value={county}
                      onChange={(e) => setCounty(e.target.value)}
                      placeholder="e.g. Nairobi"
                      className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                    />
                    {errors.county && (
                      <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.county}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="checkout-zone" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                      Region in Kenya
                    </label>
                    <select
                      id="checkout-zone"
                      value={deliveryZone}
                      onChange={(e) => setDeliveryZone(e.target.value)}
                      className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                    >
                      {DELIVERY_ZONES.map((zone) => (
                        <option key={zone} value={zone}>
                          {zone}
                        </option>
                      ))}
                    </select>
                    {errors.deliveryZone && (
                      <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.deliveryZone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label htmlFor="checkout-date" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                      Preferred Delivery Date
                    </label>
                    <input
                      id="checkout-date"
                      type="date"
                      min={todayIso}
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums rounded-xl"
                    />
                    {errors.deliveryDate && (
                      <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.deliveryDate}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-address" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                      Area, Town, Estate, Building &amp; Landmark
                    </label>
                    <input
                      id="checkout-address"
                      type="text"
                      required
                      maxLength={200}
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      placeholder="e.g. Nakuru, Milimani Rd, Cedar Court House 8B"
                      className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                    />
                    {errors.deliveryAddress && (
                      <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.deliveryAddress}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-instructions" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                      Pin / Drop-off Instructions (optional)
                    </label>
                    <input
                      id="checkout-instructions"
                      type="text"
                      maxLength={240}
                      value={deliveryInstructions}
                      onChange={(e) => setDeliveryInstructions(e.target.value)}
                      placeholder="e.g. Call rider at gate, kitchen receiving entrance"
                      className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-notes" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                      Order notes (optional)
                    </label>
                    <textarea
                      id="checkout-notes"
                      rows={3}
                      maxLength={500}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Any other details about this order"
                      className="vb-input w-full resize-y px-3.5 py-2 text-sm rounded-xl"
                    />
                    {errors.orderNotes && (
                      <p className="mt-1 text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.orderNotes}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-slot" className="block text-xs font-semibold text-[var(--text-primary)] mb-1">
                      Delivery Time Slot
                    </label>
                    <select
                      id="checkout-slot"
                      value={deliverySlot}
                      onChange={(e) => setDeliverySlot(e.target.value as DeliveryTimeSlot)}
                      className="vb-input w-full min-h-[44px] px-3 py-2 text-sm rounded-xl"
                    >
                      {DELIVERY_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Channel Selection */}
                <fieldset>
                  <legend className="text-xs font-semibold text-[var(--text-primary)] mb-2">
                    Preferred Order Submission Channel
                  </legend>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setChannel('whatsapp')}
                      aria-pressed={channel === 'whatsapp'}
                      className={`min-h-[46px] px-3 py-2.5 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        channel === 'whatsapp'
                          ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--brand-gold)]'
                      }`}
                    >
                      <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>WhatsApp</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setChannel('email')}
                      aria-pressed={channel === 'email'}
                      className={`min-h-[46px] px-3 py-2.5 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                        channel === 'email'
                          ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)]'
                          : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--brand-gold)]'
                      }`}
                    >
                      <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Email</span>
                    </button>
                  </div>
                </fieldset>
              </form>
            </>
          )}
        </div>

        {/* Sticky Drawer Footer CTA */}
        {cart.length > 0 && (
          <div className="px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]">
            <button
              type="submit"
              form="checkout-form"
              disabled={submitting}
              data-testid="checkout-submit-button"
              className="vb-btn-primary w-full min-h-[48px] px-5 py-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold)] disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Generating Digital Order Slip...'
                : channel === 'whatsapp'
                ? `Place Order & Send via WhatsApp (${formatKg(totals.totalWeightKg)})`
                : `Place Order & Send via Email (${formatKg(totals.totalWeightKg)})`}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
