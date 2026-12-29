import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import { WEBSITE_CATEGORIES } from '../data/websiteCatalog';
import {
  buildClientOrderEmailUrl,
  buildClientOrderWhatsAppUrl,
  BUSINESS_INFO,
  calculateOrderTotalWeightKg,
  CLIENT_TYPES,
  DELIVERY_ZONES,
  formatKg,
  MAX_ORDER_LINE_ITEMS,
  roundWeightKg,
  validateClientOrderInquiry,
} from '../lib/butcheryLogic';
import type {
  ClientOrderInquiryInput,
  ClientOrderValidationErrors,
  ClientType,
  DispatchChannel,
  Order,
  OrderItem,
  Product,
  WebsiteCategory,
} from '../types';

interface ClientOrderPanelProps {
  clientType: ClientType | null;
  products?: Product[];
  cartCount: number;
  onClose: () => void;
  onOpenCart: () => void;
  onOpenCatalogBuilder?: () => void;
  onSubmitInquiryOrder: (input: ClientOrderInquiryInput) => Promise<Order>;
  onNotify: (message: string) => void;
}

interface LineItemDraft {
  id: string;
  category: WebsiteCategory;
  cutChoice: string;
  customCut: string;
  weightInput: string;
  prepNotes: string;
}

const CUSTOM_CUT_VALUE = '__custom__';

const CLIENT_TYPE_COPY: Record<
  ClientType,
  {
    heading: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    notesPlaceholder: string;
    submitLabel: string;
  }
> = {
  Household: {
    heading: 'Enquiry for Home',
    subtitle:
      'Add as many cuts and kilogram weights as you need below. Our dispatch desk calls to confirm before cutting.',
    nameLabel: 'Full Name',
    namePlaceholder: 'Your full name',
    notesPlaceholder:
      'Optional delivery timing or extra instructions (e.g. deliver before 4 PM, pack in meal portions)',
    submitLabel: 'Submit Home Enquiry',
  },
  Hotel: {
    heading: 'Hotel & Kitchen Supply Enquiry',
    subtitle:
      'List all your kitchen cuts, kilogram quantities, and chef trim notes below. Our desk calls directly to confirm dispatch.',
    nameLabel: 'Contact Name & Hotel / Restaurant Name',
    namePlaceholder: 'Your name and hotel or kitchen name',
    notesPlaceholder:
      'Optional restock schedule or receiving instructions (e.g. weekly Tuesday/Friday kitchen delivery)',
    submitLabel: 'Submit Kitchen Enquiry',
  },
  Supermarket: {
    heading: 'Supermarket & Counter Supply Enquiry',
    subtitle:
      'Build your store counter cut list and volumes below, or share your restock schedule for wholesale coordination.',
    nameLabel: 'Contact Name & Supermarket / Outlet Name',
    namePlaceholder: 'Your name and retail outlet name',
    notesPlaceholder:
      'Optional counter schedule or wholesale notes (e.g. chilled morning restock days)',
    submitLabel: 'Submit Supply Enquiry',
  },
};

function createNewLineDraft(
  products: Product[],
  category: WebsiteCategory = 'Beef cuts'
): LineItemDraft {
  const prod = products.find((p) => (p.websiteCategory ?? p.category) === category);
  const firstCut = prod?.cuts[0] ?? CUSTOM_CUT_VALUE;
  return {
    id: `line-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category,
    cutChoice: firstCut,
    customCut: '',
    weightInput: '1',
    prepNotes: '',
  };
}

export function ClientOrderPanel({
  clientType,
  products = [],
  cartCount,
  onClose,
  onOpenCart,
  onOpenCatalogBuilder,
  onSubmitInquiryOrder,
  onNotify,
}: ClientOrderPanelProps) {
  const [selectedType, setSelectedType] = useState<ClientType>('Household');
  const [mobileStep, setMobileStep] = useState<'items' | 'details'>('items');
  const [contactName, setContactName] = useState('');
  const [phone, setPhone] = useState('');
  const [county, setCounty] = useState('');
  const [deliveryZone, setDeliveryZone] = useState<string>(DELIVERY_ZONES[0]);
  const [locationDetails, setLocationDetails] = useState('');
  const [lineItems, setLineItems] = useState<LineItemDraft[]>([]);
  const [orderNotes, setOrderNotes] = useState('');
  const [channel, setChannel] = useState<DispatchChannel>('whatsapp');
  const [errors, setErrors] = useState<ClientOrderValidationErrors>({});
  const [lineError, setLineError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const [submittedOrderNumber, setSubmittedOrderNumber] = useState<string | null>(null);
  const [submittedRequest, setSubmittedRequest] =
    useState<ClientOrderInquiryInput | null>(null);
  const [website, setWebsite] = useState('');

  useEffect(() => {
    if (!clientType) return;
    setSelectedType(clientType);
    setMobileStep('items');
    setSubmittedRequest(null);
    setSubmittedOrderNumber(null);
    setErrors({});
    setLineError(null);
    setSubmissionError(null);
    setLineItems((prev) =>
      prev.length > 0 ? prev : [createNewLineDraft(products, 'Beef cuts')]
    );
  }, [clientType, products]);

  useEffect(() => {
    if (!clientType) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [clientType, onClose]);

  const cutsByCategory = useMemo(() => {
    const map: Record<WebsiteCategory, string[]> = {
      'Beef cuts': [],
      'Offal and soup': [],
      'Goat and mutton': [],
      Poultry: [],
      Fish: [],
    };
    for (const prod of products) {
      const key = prod.websiteCategory;
      if (key && map[key]) {
        map[key] = prod.cuts;
      }
    }
    return map;
  }, [products]);

  if (!clientType) return null;

  const copy = CLIENT_TYPE_COPY[selectedType];

  const updateLine = (id: string, patch: Partial<LineItemDraft>) => {
    setLineItems((prev) =>
      prev.map((row) => {
        if (row.id !== id) return row;
        const updated = { ...row, ...patch };
        if (patch.category && patch.category !== row.category) {
          const nextCuts = cutsByCategory[patch.category];
          updated.cutChoice = nextCuts[0] ?? CUSTOM_CUT_VALUE;
          updated.customCut = '';
        }
        return updated;
      })
    );
  };

  const addAnotherLine = () => {
    if (lineItems.length >= MAX_ORDER_LINE_ITEMS) return;
    const nextCategory = WEBSITE_CATEGORIES[lineItems.length % WEBSITE_CATEGORIES.length];
    setLineItems((prev) => [...prev, createNewLineDraft(products, nextCategory)]);
  };

  const removeLine = (id: string) => {
    setLineItems((prev) => prev.filter((row) => row.id !== id));
  };

  const resolvedOrderItems: OrderItem[] = lineItems
    .map((row, idx) => {
      const cutName =
        row.cutChoice === CUSTOM_CUT_VALUE ? row.customCut.trim() : row.cutChoice.trim();
      const parsedKg = parseFloat(row.weightInput);
      const weightKg = Number.isFinite(parsedKg) && parsedKg > 0 ? roundWeightKg(parsedKg) : 0;
      const matchedProduct = products.find(
        (p) => (p.websiteCategory ?? p.category) === row.category
      );
      return {
        productId: matchedProduct?.id ?? `custom-${row.category.toLowerCase().replace(/\s+/g, '-')}-${idx}`,
        productName: cutName,
        category: matchedProduct?.category ?? 'Beef',
        displayCategory: row.category,
        weightKg,
        prepNotes: row.prepNotes.trim(),
      };
    })
    .filter((item) => item.productName.length >= 2 && item.weightKg >= 0.25 && item.weightKg <= 10000);

  const totalWeightKg = calculateOrderTotalWeightKg(resolvedOrderItems);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (website.trim()) {
      setSubmissionError('We couldn’t submit the request. Please try again.');
      return;
    }

    // Validate line items if user entered rows
    const hasInvalidRow = lineItems.some((row) => {
      const cutName =
        row.cutChoice === CUSTOM_CUT_VALUE ? row.customCut.trim() : row.cutChoice.trim();
      const parsedKg = parseFloat(row.weightInput);
      return cutName.length < 2 || !Number.isFinite(parsedKg) || parsedKg < 0.25 || parsedKg > 10000;
    });

    if (lineItems.length > 0 && hasInvalidRow) {
      setLineError('Check each cut item: enter a valid cut name (2+ chars) and weight (0.25–10,000 kg).');
      setMobileStep('items');
      return;
    }
    setLineError(null);

    const derivedCategories = Array.from(
      new Set(resolvedOrderItems.map((item) => item.category))
    );
    const derivedWebsiteCategories = Array.from(
      new Set(
        resolvedOrderItems.map(
          (item) => (item.displayCategory ?? 'Beef cuts') as WebsiteCategory
        )
      )
    );

    const payload: ClientOrderInquiryInput = {
      clientType: selectedType,
      contactName,
      phone,
      county,
      deliveryZone,
      locationDetails,
      categories: derivedCategories.length > 0 ? derivedCategories : ['Beef'],
      displayCategories:
        derivedWebsiteCategories.length > 0 ? derivedWebsiteCategories : ['Beef cuts'],
      items: resolvedOrderItems,
      orderNotes,
      channel,
    };
    const nextErrors = validateClientOrderInquiry(payload);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setMobileStep('details');
      return;
    }

    setSubmitting(true);
    setSubmissionError(null);
    try {
      const createdOrder = await onSubmitInquiryOrder(payload);
      setSubmittedOrderNumber(createdOrder.orderNumber);
      setSubmittedRequest(payload);
      onNotify(
        `${selectedType} order ${createdOrder.orderNumber} (${resolvedOrderItems.length} ${resolvedOrderItems.length === 1 ? 'item' : 'items'
        }) received.`
      );
    } catch (error) {
      console.error('Could not save client inquiry to Firestore.', error);
      setSubmissionError(
        'We couldn’t save your request. Please try again; your form details are still here.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const waUrl = submittedRequest
    ? buildClientOrderWhatsAppUrl(submittedRequest)
    : '';
  const emailUrl = submittedRequest
    ? buildClientOrderEmailUrl(submittedRequest)
    : '';

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="client-order-panel-title"
      data-testid="client-order-panel"
    >
      <button
        type="button"
        aria-label="Close order form overlay"
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      <div className="w-full max-w-2xl bg-[var(--bg-surface)] text-[var(--text-primary)] h-full flex flex-col shadow-2xl overflow-hidden border-l border-[var(--border-subtle)] transition-colors duration-200">
        {/* Panel Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] flex items-center justify-between gap-3 sm:gap-4">
          <div className="min-w-0">
            <p className="vb-eyebrow">{selectedType} Multi-Item Order</p>
            <h2
              id="client-order-panel-title"
              className="font-display text-lg sm:text-xl font-bold text-[var(--text-primary)] truncate mt-0.5"
            >
              {copy.heading}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close order form"
            className="w-11 h-11 sm:w-10 sm:h-10 rounded-full inline-flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--brand-gold)] cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mobile Two-Step Progress Switcher (< 640px only) */}
        {!submittedRequest && (
          <div
            role="tablist"
            aria-label="Client order steps"
            className="sm:hidden px-4 py-2 bg-[var(--bg-surface)] border-b border-[var(--border-subtle)] grid grid-cols-2 gap-2"
          >
            <button
              type="button"
              role="tab"
              aria-selected={mobileStep === 'items'}
              onClick={() => setMobileStep('items')}
              className={`min-h-[44px] px-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${mobileStep === 'items'
                  ? 'bg-[var(--brand-primary)] text-white shadow-xs'
                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
                }`}
            >
              1. Cuts ({resolvedOrderItems.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mobileStep === 'details'}
              onClick={() => setMobileStep('details')}
              className={`min-h-[44px] px-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer ${mobileStep === 'details'
                  ? 'bg-[var(--brand-primary)] text-white shadow-xs'
                  : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
                }`}
            >
              2. Delivery Details
            </button>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 sm:py-5 space-y-4 sm:space-y-5">
          {!submittedRequest && (cartCount > 0 || onOpenCatalogBuilder) && (
            <div className={`${mobileStep === 'items' ? 'flex' : 'hidden'} sm:flex rounded-2xl vb-surface-muted px-3.5 sm:px-4 py-3 flex-wrap items-center justify-between gap-2.5 sm:gap-3`}>
              <p className="text-sm sm:text-xs text-[var(--text-secondary)]">
                {cartCount > 0 ? (
                  <>
                    You already have{' '}
                    <span className="font-semibold text-[var(--text-primary)]">
                      {cartCount} {cartCount === 1 ? 'cut' : 'cuts'}
                    </span>{' '}
                    in your shopping cart.
                  </>
                ) : (
                  'Prefer browsing cuts visually across Beef, Goat & Chicken?'
                )}
              </p>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                {onOpenCatalogBuilder && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCatalogBuilder();
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 text-sm sm:text-xs font-semibold text-[var(--brand-accent-ink)] hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[var(--brand-gold)] shrink-0" aria-hidden="true" />
                    <span>Open Visual Cut Picker</span>
                  </button>
                )}

                {cartCount > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenCart();
                    }}
                    className="inline-flex items-center gap-1.5 min-h-[44px] sm:min-h-0 text-sm sm:text-xs font-semibold text-[var(--brand-red-ink)] hover:underline cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4 sm:w-3.5 sm:h-3.5 shrink-0" aria-hidden="true" />
                    <span>Open Cart ({cartCount})</span>
                  </button>
                )}
              </div>
            </div>
          )}

          {submittedRequest ? (
            <div className="space-y-5 py-2" data-testid="client-order-confirmation">
              <div className="rounded-2xl vb-surface-muted p-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2
                    className="w-5 h-5 text-[#1E6B3A] dark:text-[#86EFAC] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="font-display text-lg font-bold text-[var(--text-primary)]">
                      {submittedRequest.clientType} Order Logged &amp; Ready
                    </h3>
                    <p className="mt-1 text-sm text-[var(--text-secondary)] leading-relaxed">
                      Send your formatted {submittedRequest.clientType.toLowerCase()} order directly to our desk below. We will call{' '}
                      <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                        {submittedRequest.phone}
                      </span>{' '}
                      to confirm.
                    </p>
                  </div>
                </div>

                <dl className="mt-4 pt-4 border-t border-[var(--border-subtle)] space-y-2 text-xs text-[var(--text-secondary)]">
                  {submittedOrderNumber && (
                    <div className="flex justify-between gap-4">
                      <dt className="text-[var(--text-muted)]">Order Reference</dt>
                      <dd className="font-mono tabular-nums font-bold text-[var(--brand-red-ink)]">
                        {submittedOrderNumber}
                      </dd>
                    </div>
                  )}
                  <div className="flex justify-between gap-4">
                    <dt className="text-[var(--text-muted)]">Client Type</dt>
                    <dd className="font-semibold text-[var(--text-primary)]">
                      {submittedRequest.clientType}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[var(--text-muted)]">Contact</dt>
                    <dd className="font-semibold text-[var(--text-primary)] text-right">
                      {submittedRequest.contactName}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-4">
                    <dt className="text-[var(--text-muted)]">Location</dt>
                    <dd className="text-right text-[var(--text-primary)]">
                      {submittedRequest.county ? `${submittedRequest.county}, ` : ''}
                      {submittedRequest.deliveryZone} — {submittedRequest.locationDetails}
                    </dd>
                  </div>
                </dl>

                {submittedRequest.items && submittedRequest.items.length > 0 && (
                  <div className="mt-4 pt-3 border-t border-[var(--border-subtle)] space-y-1.5">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      Ordered Cuts ({formatKg(calculateOrderTotalWeightKg(submittedRequest.items))})
                    </p>
                    <ul className="space-y-1 text-xs">
                      {submittedRequest.items.map((it, idx) => (
                        <li key={`${it.productName}-${idx}`} className="flex justify-between gap-3">
                          <span className="text-[var(--text-primary)] font-medium">
                            {it.productName}{' '}
                            <span className="text-[var(--text-muted)]">({it.category})</span>
                            {it.prepNotes ? ` · ${it.prepNotes}` : ''}
                          </span>
                          <span className="font-mono font-bold text-[var(--text-primary)] shrink-0">
                            {formatKg(it.weightKg)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <a
                  href={waUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`min-h-[46px] px-4 py-2.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${submittedRequest.channel === 'whatsapp'
                    ? 'vb-btn-primary'
                    : 'vb-btn-outline'
                    }`}
                >
                  <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Send via WhatsApp</span>
                </a>

                <a
                  href={emailUrl}
                  className={`min-h-[46px] px-4 py-2.5 rounded-full text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${submittedRequest.channel === 'email'
                    ? 'vb-btn-primary'
                    : 'vb-btn-outline'
                    }`}
                >
                  <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Send via Email</span>
                </a>
              </div>

              <div className="pt-2 flex items-center justify-between text-xs">
                <button
                  type="button"
                  onClick={() => setSubmittedRequest(null)}
                  className="font-semibold text-[var(--text-secondary)] hover:text-[var(--text-primary)] underline cursor-pointer"
                >
                  Edit details
                </button>
                <span className="font-mono tabular-nums text-[var(--text-muted)]">
                  Desk: {BUSINESS_INFO.primaryPhoneDisplay}
                </span>
              </div>
            </div>
          ) : (
            <form
              id="client-order-form"
              onSubmit={handleSubmit}
              noValidate
              className="space-y-5"
            >
              <div className="absolute -left-[10000px]" aria-hidden="true">
                <label htmlFor="client-website">Leave this field empty</label>
                <input
                  id="client-website"
                  name="website"
                  type="text"
                  value={website}
                  onChange={(event) => setWebsite(event.target.value)}
                  autoComplete="off"
                  tabIndex={-1}
                />
              </div>

              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {copy.subtitle}
              </p>

              {submissionError && (
                <p
                  role="alert"
                  className="rounded-xl border border-[#FECACA] dark:border-red-800/60 bg-[#FEF2F2] dark:bg-red-950/50 px-3.5 py-3 text-sm sm:text-xs leading-relaxed text-[#991B1B] dark:text-[#FCA5A5]"
                  data-testid="client-order-submit-error"
                >
                  {submissionError}
                </p>
              )}

              {/* Step 1 on Mobile (Always visible on sm:+) — Client Type + Cuts Builder */}
              <div className={`${mobileStep === 'items' ? 'block' : 'hidden'} sm:block space-y-5`}>
                {/* Client Type Selector */}
                <fieldset>
                  <legend className="text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-2">
                    Client Type
                  </legend>
                  <div
                    className="grid grid-cols-3 gap-1.5 sm:gap-2"
                    role="radiogroup"
                    aria-label="Client type"
                  >
                    {CLIENT_TYPES.map((typeOption) => {
                      const isSelected = selectedType === typeOption;
                      return (
                        <button
                          key={typeOption}
                          type="button"
                          role="radio"
                          aria-checked={isSelected}
                          onClick={() => setSelectedType(typeOption)}
                          className={`min-h-[44px] sm:min-h-[42px] px-1.5 sm:px-3 py-2 rounded-full text-[13px] sm:text-sm font-semibold border transition-colors cursor-pointer ${isSelected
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

                {/* Multi-Item Cuts & Weights Builder */}
                <div className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]/55 p-3 sm:p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="text-sm sm:text-xs font-bold text-[var(--text-primary)]">
                        Your Cuts &amp; Quantities
                      </p>
                      <p className="text-sm sm:text-[11px] text-[var(--text-muted)]">
                        Add every cut you need across Beef, Goat, and Chicken
                      </p>
                    </div>
                    {resolvedOrderItems.length > 0 && (
                      <span className="px-2.5 py-1 rounded-full bg-[var(--brand-surface-tint)] border border-[var(--brand-gold)]/45 font-mono text-xs font-bold text-[var(--brand-red-ink)]">
                        {resolvedOrderItems.length} {resolvedOrderItems.length === 1 ? 'item' : 'items'} ·{' '}
                        {formatKg(totalWeightKg)}
                      </span>
                    )}
                  </div>

                  {lineError && (
                    <p className="text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                      {lineError}
                    </p>
                  )}

                  <div className="space-y-3">
                    {lineItems.map((row, idx) => {
                      const categoryCuts = cutsByCategory[row.category];
                      const isCustom = row.cutChoice === CUSTOM_CUT_VALUE || categoryCuts.length === 0;
                      return (
                        <div
                          key={row.id}
                          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm sm:text-[11px] font-mono font-bold text-[var(--brand-accent-ink)]">
                              Item #{idx + 1}
                            </span>
                            {lineItems.length > 1 && (
                              <button
                                type="button"
                                onClick={() => removeLine(row.id)}
                                aria-label={`Remove item ${idx + 1}`}
                                className="min-h-[44px] sm:min-h-0 px-2 inline-flex items-center gap-1 text-sm sm:text-[11px] font-semibold text-[var(--text-muted)] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                                <span>Remove</span>
                              </button>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                            <div className="sm:col-span-3">
                              <label className="block text-sm sm:text-[10px] font-semibold text-[var(--text-muted)] mb-1">
                                Category
                              </label>
                              <select
                                value={row.category}
                                onChange={(e) =>
                                  updateLine(row.id, { category: e.target.value as WebsiteCategory })
                                }
                                className="vb-input w-full h-11 sm:h-10 px-2.5 text-sm sm:text-xs rounded-lg"
                              >
                                {WEBSITE_CATEGORIES.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>
                            </div>

                            <div className="sm:col-span-6">
                              <label className="block text-sm sm:text-[10px] font-semibold text-[var(--text-muted)] mb-1">
                                Cut
                              </label>
                              {categoryCuts.length > 0 ? (
                                <select
                                  value={row.cutChoice}
                                  onChange={(e) => updateLine(row.id, { cutChoice: e.target.value })}
                                  className="vb-input w-full h-11 sm:h-10 px-2.5 text-sm sm:text-xs rounded-lg"
                                >
                                  {categoryCuts.map((cut) => (
                                    <option key={cut} value={cut}>
                                      {cut}
                                    </option>
                                  ))}
                                  <option value={CUSTOM_CUT_VALUE}>+ Custom / Other cut...</option>
                                </select>
                              ) : (
                                <input
                                  type="text"
                                  maxLength={80}
                                  value={row.customCut}
                                  onChange={(e) =>
                                    updateLine(row.id, {
                                      cutChoice: CUSTOM_CUT_VALUE,
                                      customCut: e.target.value,
                                    })
                                  }
                                  placeholder={`Enter ${row.category.toLowerCase()} cut`}
                                  className="vb-input w-full h-11 sm:h-10 px-2.5 text-sm sm:text-xs rounded-lg"
                                />
                              )}
                            </div>

                            <div className="sm:col-span-3">
                              <label className="block text-sm sm:text-[10px] font-semibold text-[var(--text-muted)] mb-1">
                                Weight (kg)
                              </label>
                              <input
                                type="number"
                                inputMode="decimal"
                                step="0.25"
                                min="0.25"
                                max={10000}
                                value={row.weightInput}
                                onChange={(e) => updateLine(row.id, { weightInput: e.target.value })}
                                className="vb-input w-full h-11 sm:h-10 px-2.5 text-sm sm:text-xs font-mono tabular-nums font-bold rounded-lg"
                              />
                            </div>
                          </div>

                          {isCustom && categoryCuts.length > 0 && (
                            <input
                              type="text"
                              maxLength={80}
                              value={row.customCut}
                              onChange={(e) => updateLine(row.id, { customCut: e.target.value })}
                              placeholder={`Type custom ${row.category.toLowerCase()} cut name (e.g. Ox Tail, Liver, Matumbo)...`}
                              className="vb-input w-full h-11 sm:h-9 px-3 text-sm sm:text-xs rounded-lg"
                            />
                          )}

                          <input
                            type="text"
                            maxLength={160}
                            value={row.prepNotes}
                            onChange={(e) => updateLine(row.id, { prepNotes: e.target.value })}
                            placeholder="Prep notes (optional): e.g. stew cubes, mince twice..."
                            className="vb-input w-full h-11 sm:h-9 px-3 text-sm sm:text-xs rounded-lg"
                          />
                        </div>
                      );
                    })}
                  </div>

                  {lineItems.length < MAX_ORDER_LINE_ITEMS && (
                    <button
                      type="button"
                      onClick={addAnotherLine}
                      className="w-full min-h-[44px] sm:min-h-0 py-2.5 px-4 rounded-xl border border-dashed border-[var(--brand-gold)] bg-[var(--bg-surface)] hover:bg-[var(--brand-surface-tint)] text-sm sm:text-xs font-semibold text-[var(--brand-accent-ink)] inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                      <span>Add Another Cut / Meat Item</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Step 2 on Mobile (Always visible on sm:+) — Contact, Location & Channel */}
              <div className={`${mobileStep === 'details' ? 'block' : 'hidden'} sm:block space-y-5`}>
                {/* Contact & Delivery Details */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="client-contact-name"
                      className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      {copy.nameLabel}
                    </label>
                    <input
                      id="client-contact-name"
                      type="text"
                      required
                      maxLength={100}
                      value={contactName}
                      onChange={(e) => setContactName(e.target.value)}
                      placeholder={copy.namePlaceholder}
                      className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                    />
                    {errors.contactName && (
                      <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.contactName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="client-phone"
                      className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      Phone / WhatsApp Number
                    </label>
                    <input
                      id="client-phone"
                      type="tel"
                      required
                      maxLength={24}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="e.g. 0712 345 678 or 0115 593 115"
                      className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums rounded-xl"
                    />
                    {errors.phone && (
                      <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="client-county"
                      className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      County
                    </label>
                    <input
                      id="client-county"
                      type="text"
                      required
                      maxLength={80}
                      value={county}
                      onChange={(e) => setCounty(e.target.value)}
                      placeholder="e.g. Nairobi"
                      className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                    />
                    {errors.county && (
                      <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.county}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="client-region"
                      className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      Region in Kenya
                    </label>
                    <select
                      id="client-region"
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
                      <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.deliveryZone}
                      </p>
                    )}
                  </div>

                  <div className="sm:col-span-2">
                    <label
                      htmlFor="client-location"
                      className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
                    >
                      Area, Town, Estate, or Business Address
                    </label>
                    <input
                      id="client-location"
                      type="text"
                      required
                      maxLength={180}
                      value={locationDetails}
                      onChange={(e) => setLocationDetails(e.target.value)}
                      placeholder="e.g. Town, road, estate, or receiving entrance"
                      className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm rounded-xl"
                    />
                    {errors.locationDetails && (
                      <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                        {errors.locationDetails}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="client-order-notes"
                    className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-1"
                  >
                    Additional Delivery or Supply Notes (optional)
                  </label>
                  <textarea
                    id="client-order-notes"
                    rows={2}
                    maxLength={500}
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder={copy.notesPlaceholder}
                    className="vb-input w-full px-3.5 py-2.5 text-sm rounded-xl resize-none"
                  />
                  {errors.orderNotes && (
                    <p className="mt-1 text-sm sm:text-xs text-[#DC2626] dark:text-[#FCA5A5]" role="alert">
                      {errors.orderNotes}
                    </p>
                  )}
                </div>

                <fieldset>
                  <legend className="text-sm sm:text-xs font-semibold text-[var(--text-primary)] mb-2">
                    Preferred Channel
                  </legend>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setChannel('whatsapp')}
                      aria-pressed={channel === 'whatsapp'}
                      className={`min-h-[46px] sm:min-h-[44px] px-3 py-2 rounded-full border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${channel === 'whatsapp'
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
                      className={`min-h-[46px] sm:min-h-[44px] px-3 py-2 rounded-full border text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer ${channel === 'email'
                        ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--brand-gold)]'
                        }`}
                    >
                      <Mail className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>Email</span>
                    </button>
                  </div>
                </fieldset>
              </div>
            </form>
          )}
        </div>

        {/* Sticky Footer CTA */}
        {!submittedRequest && (
          <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]">
            {mobileStep === 'items' ? (
              <button
                type="button"
                onClick={() => setMobileStep('details')}
                className="sm:hidden vb-btn-primary w-full min-h-[48px] px-4 py-3 text-sm cursor-pointer"
              >
                <span>
                  Next: Delivery Details
                  {resolvedOrderItems.length > 0 ? ` (${formatKg(totalWeightKg)})` : ''}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            ) : (
              <div className="sm:hidden flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMobileStep('items')}
                  className="vb-btn-outline min-h-[48px] px-4 py-3 text-sm shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Cuts</span>
                </button>
                <button
                  type="submit"
                  form="client-order-form"
                  disabled={submitting}
                  className="vb-btn-primary flex-1 min-h-[48px] px-4 py-3 text-sm disabled:opacity-60 cursor-pointer text-center"
                >
                  {submitting
                    ? 'Logging Order...'
                    : resolvedOrderItems.length > 0
                      ? `Submit (${resolvedOrderItems.length} ${resolvedOrderItems.length === 1 ? 'cut' : 'cuts'})`
                      : copy.submitLabel}
                </button>
              </div>
            )}

            <button
              type="submit"
              form="client-order-form"
              disabled={submitting}
              className="hidden sm:inline-flex vb-btn-primary w-full min-h-[48px] px-5 py-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold)] disabled:opacity-60 cursor-pointer"
            >
              {submitting
                ? 'Logging Your Multi-Item Order...'
                : resolvedOrderItems.length > 0
                  ? `${copy.submitLabel} (${resolvedOrderItems.length} ${resolvedOrderItems.length === 1 ? 'cut' : 'cuts'
                  } · ${formatKg(totalWeightKg)})`
                  : copy.submitLabel}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
