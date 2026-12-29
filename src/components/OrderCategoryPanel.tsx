import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronDown,
  ChevronUp,
  Minus,
  Plus,
  ShoppingBag,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  calculateCartTotals,
  canOrderWeight,
  formatKg,
  MAX_ORDER_LINE_ITEMS,
  PRESET_WEIGHTS_KG,
  roundWeightKg,
} from '../lib/butcheryLogic';
import { CATEGORY_PHOTO_META, resolveSafeImageUrl, SITE_IMAGES, type ImageKey } from '../lib/images';
import { BrandEmblem } from './BrandEmblem';
import type { CartItem, Product } from '../types';

interface OrderCategoryPanelProps {
  product: Product | null;
  allProducts?: Product[];
  initialCut?: string;
  cart: CartItem[];
  onClose: () => void;
  onAddToCart: (product: Product, cut: string, weightKg: number, prepNotes: string) => void;
  onUpdateCartWeight?: (cartItemId: string, weightKg: number) => void;
  onRemoveCartItem?: (cartItemId: string) => void;
  onProceedToCheckout?: () => void;
}

interface CutDraftConfig {
  selected: boolean;
  weightInput: string;
  prepNotes: string;
}

function makeDraftKey(productId: string, cut: string): string {
  return `${productId}::${cut}`;
}

export function OrderCategoryPanel({
  product,
  allProducts,
  initialCut,
  cart,
  onClose,
  onAddToCart,
  onUpdateCartWeight,
  onRemoveCartItem,
  onProceedToCheckout,
}: OrderCategoryPanelProps) {
  const catalog = useMemo(() => {
    if (allProducts && allProducts.length > 0) return allProducts;
    return product ? [product] : [];
  }, [allProducts, product]);

  const [activeProductId, setActiveProductId] = useState<string>('');
  const [drafts, setDrafts] = useState<Record<string, CutDraftConfig>>({});
  const [basketExpanded, setBasketExpanded] = useState(false);

  // Custom cut adder for items not listed as preset chips
  const [showCustomCut, setShowCustomCut] = useState(false);
  const [customCutName, setCustomCutName] = useState('');
  const [customWeightInput, setCustomWeightInput] = useState('1');
  const [customPrepNotes, setCustomPrepNotes] = useState('');
  const [customError, setCustomError] = useState<string | null>(null);

  // Initialize active category and pre-check initialCut if user clicked a specific cut chip
  useEffect(() => {
    if (!product) return;
    setActiveProductId(product.id);
    setDrafts({});
    setShowCustomCut(false);
    setCustomCutName('');
    setCustomWeightInput('1');
    setCustomPrepNotes('');
    setCustomError(null);

    if (initialCut && product.cuts.includes(initialCut)) {
      const key = makeDraftKey(product.id, initialCut);
      setDrafts({
        [key]: {
          selected: true,
          weightInput: '1',
          prepNotes: '',
        },
      });
    }
  }, [product, initialCut]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  if (!product) return null;

  const activeProduct =
    catalog.find((entry) => entry.id === activeProductId) ?? product;

  const fallbackImage =
    SITE_IMAGES.categories[
    activeProduct.category.toLowerCase() as keyof typeof SITE_IMAGES.categories
    ];

  const getDraft = (prodId: string, cut: string): CutDraftConfig => {
    return (
      drafts[makeDraftKey(prodId, cut)] ?? {
        selected: false,
        weightInput: '1',
        prepNotes: '',
      }
    );
  };

  const toggleCutSelection = (prodId: string, cut: string) => {
    const key = makeDraftKey(prodId, cut);
    setDrafts((prev) => {
      const current = prev[key] ?? { selected: false, weightInput: '1', prepNotes: '' };
      return {
        ...prev,
        [key]: {
          ...current,
          selected: !current.selected,
        },
      };
    });
  };

  const updateCutWeight = (prodId: string, cut: string, nextWeight: string) => {
    const key = makeDraftKey(prodId, cut);
    setDrafts((prev) => {
      const current = prev[key] ?? { selected: true, weightInput: '1', prepNotes: '' };
      return {
        ...prev,
        [key]: {
          ...current,
          selected: true,
          weightInput: nextWeight,
        },
      };
    });
  };

  const updateCutNotes = (prodId: string, cut: string, nextNotes: string) => {
    const key = makeDraftKey(prodId, cut);
    setDrafts((prev) => {
      const current = prev[key] ?? { selected: true, weightInput: '1', prepNotes: '' };
      return {
        ...prev,
        [key]: {
          ...current,
          selected: true,
          prepNotes: nextNotes,
        },
      };
    });
  };

  // Collect all currently selected valid draft items across ALL categories
  const selectedDraftEntries = catalog.flatMap((catProduct) =>
    catProduct.cuts
      .map((cut) => {
        const draft = drafts[makeDraftKey(catProduct.id, cut)];
        if (!draft?.selected) return null;
        const parsed = parseFloat(draft.weightInput);
        const weightKg = Number.isFinite(parsed) && parsed > 0 ? roundWeightKg(parsed) : 0;
        const check = canOrderWeight(weightKg);
        return {
          product: catProduct,
          cut,
          weightKg,
          prepNotes: draft.prepNotes.trim(),
          valid: check.allowed,
          reason: check.reason,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null)
  );

  const validSelectedEntries = selectedDraftEntries.filter((entry) => entry.valid);
  const hasInvalidSelected = selectedDraftEntries.some((entry) => !entry.valid);
  const selectedTotalKg = roundWeightKg(
    validSelectedEntries.reduce((sum, entry) => sum + entry.weightKg, 0)
  );

  const cartTotals = calculateCartTotals(cart);
  const remainingSlots = Math.max(0, MAX_ORDER_LINE_ITEMS - cart.length);

  const commitSelectedDraftsToCart = (): boolean => {
    if (validSelectedEntries.length === 0 || hasInvalidSelected) return false;
    const entriesToAdd = validSelectedEntries.slice(0, Math.max(1, remainingSlots));
    for (const entry of entriesToAdd) {
      onAddToCart(entry.product, entry.cut, entry.weightKg, entry.prepNotes);
    }
    // Clear selected checkboxes while keeping user inside the drawer if they want more
    setDrafts({});
    return true;
  };

  const handleAddSingleCutNow = (catProduct: Product, cut: string) => {
    const draft = getDraft(catProduct.id, cut);
    const parsed = parseFloat(draft.weightInput);
    const weightKg = Number.isFinite(parsed) && parsed > 0 ? roundWeightKg(parsed) : 0;
    if (!canOrderWeight(weightKg).allowed) return;
    if (cart.length >= MAX_ORDER_LINE_ITEMS) return;

    onAddToCart(catProduct, cut, weightKg, draft.prepNotes.trim());
    const key = makeDraftKey(catProduct.id, cut);
    setDrafts((prev) => ({
      ...prev,
      [key]: { selected: false, weightInput: '1', prepNotes: '' },
    }));
  };

  const handleAddCustomCut = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = customCutName.trim();
    if (cleanName.length < 2 || cleanName.length > 80) {
      setCustomError('Enter a cut name between 2 and 80 characters.');
      return;
    }
    const parsed = parseFloat(customWeightInput);
    const weightKg = Number.isFinite(parsed) && parsed > 0 ? roundWeightKg(parsed) : 0;
    const weightCheck = canOrderWeight(weightKg);
    if (!weightCheck.allowed) {
      setCustomError(weightCheck.reason ?? 'Enter a valid weight in kg.');
      return;
    }
    if (cart.length >= MAX_ORDER_LINE_ITEMS) {
      setCustomError(`Maximum ${MAX_ORDER_LINE_ITEMS} distinct items per order reached.`);
      return;
    }

    onAddToCart(activeProduct, cleanName, weightKg, customPrepNotes.trim());
    setCustomCutName('');
    setCustomWeightInput('1');
    setCustomPrepNotes('');
    setCustomError(null);
    setShowCustomCut(false);
  };

  const handleAddAndCheckout = () => {
    if (validSelectedEntries.length > 0) {
      if (hasInvalidSelected) return;
      commitSelectedDraftsToCart();
    }
    if (onProceedToCheckout) {
      onClose();
      onProceedToCheckout();
    } else {
      onClose();
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/65 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="order-panel-title"
      data-testid="order-category-panel"
    >
      <button
        type="button"
        aria-label="Close order panel overlay"
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      <div className="w-full max-w-xl bg-[var(--bg-surface)] text-[var(--text-primary)] h-full flex flex-col shadow-2xl overflow-hidden border-l border-[var(--border-subtle)] transition-colors duration-200">
        {/* Panel Header + Multi-Category Switcher Tabs */}
        <div className="border-b border-[var(--border-subtle)] bg-[#161212] text-[var(--brand-cream)]">
          <div className="px-4 sm:px-6 pt-3.5 sm:pt-4 pb-2.5 sm:pb-3 flex items-center justify-between gap-3 sm:gap-4">
            <div className="flex items-center gap-3 sm:gap-3.5 min-w-0">
              {activeProduct.imageUrl ? (
                <img
                  src={resolveSafeImageUrl(activeProduct.imageUrl, fallbackImage)}
                  alt={activeProduct.websiteCategory ?? activeProduct.category}
                  referrerPolicy="no-referrer"
                  className="w-11 h-11 rounded-xl object-cover object-center border border-[var(--brand-gold)]/45 shrink-0"
                />
              ) : (
                <span className="w-11 h-11 rounded-xl bg-black/40 border border-[var(--brand-gold)]/45 inline-flex items-center justify-center shrink-0">
                  <BrandEmblem variant="compact" />
                </span>
              )}
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold-light)]">
                  Order Enquiry Builder
                </p>
                <h2
                  id="order-panel-title"
                  className="font-display text-lg sm:text-xl font-bold text-white truncate"
                >
                  Select Your Fresh Cuts
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close order panel"
              className="w-11 h-11 sm:w-9 sm:h-9 rounded-full inline-flex items-center justify-center text-white/75 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--brand-gold-light)] cursor-pointer shrink-0 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Switch Across Beef, Goat, and Chicken Without Leaving the Drawer */}
          {catalog.length > 1 && (
            <div
              role="tablist"
              aria-label="Switch meat category"
              className="px-4 sm:px-6 pb-3 flex items-center gap-2 sm:gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {catalog.map((catProd) => {
                const isActive = catProd.id === activeProduct.id;
                const catTitle = catProd.websiteCategory ?? catProd.category;
                const draftCountForCat = catProd.cuts.filter(
                  (c) => drafts[makeDraftKey(catProd.id, c)]?.selected
                ).length;
                const cartCountForCat = cart.filter(
                  (item) =>
                    (item.displayCategory ?? item.category) === catTitle ||
                    item.productId === catProd.id
                ).length;
                const totalBadge = draftCountForCat + cartCountForCat;

                return (
                  <button
                    key={catProd.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveProductId(catProd.id);
                      setCustomError(null);
                    }}
                    className={`min-h-[44px] sm:min-h-[34px] px-4 sm:px-3.5 py-2 sm:py-1.5 rounded-full text-sm sm:text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer border ${isActive
                      ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)] shadow-xs'
                      : 'bg-white/[0.06] text-[var(--brand-cream)]/80 border-white/12 hover:bg-white/10 hover:text-white'
                      }`}
                  >
                    <span>{catTitle}</span>
                    {totalBadge > 0 && (
                      <span
                        className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-mono font-bold inline-flex items-center justify-center ${isActive
                          ? 'bg-black/35 text-[var(--brand-gold-light)]'
                          : 'bg-[var(--brand-gold)]/25 text-[var(--brand-gold-light)]'
                          }`}
                      >
                        {totalBadge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Helper Banner */}
        <div className="px-4 sm:px-6 py-2.5 bg-[var(--bg-surface-muted)] border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 text-sm sm:text-xs">
          <span className="text-[var(--text-secondary)]">
            Check <strong className="text-[var(--text-primary)]">as many cuts as you need</strong>—each with its own weight &amp; prep notes.
          </span>
          {selectedDraftEntries.length > 0 && (
            <span className="shrink-0 font-mono font-bold text-[var(--brand-red-ink)]">
              {selectedDraftEntries.length} selected
            </span>
          )}
        </div>

        {/* Scrollable Multi-Cut Checklist Body */}
        <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-3.5 sm:py-4 space-y-2.5 sm:space-y-3">
          {activeProduct.cuts.map((cut) => {
            const draft = getDraft(activeProduct.id, cut);
            const isSelected = draft.selected;
            const parsedWeight = parseFloat(draft.weightInput);
            const validWeight =
              Number.isFinite(parsedWeight) && parsedWeight > 0 ? roundWeightKg(parsedWeight) : 0;
            const weightCheck = canOrderWeight(validWeight);

            const inCartItems = cart.filter(
              (item) =>
                (item.productId === activeProduct.id ||
                  (item.displayCategory ?? item.category) ===
                    (activeProduct.websiteCategory ?? activeProduct.category)) &&
                item.productName === cut
            );
            const inCartKg = roundWeightKg(
              inCartItems.reduce((sum, item) => sum + item.weightKg, 0)
            );

            return (
              <div
                key={cut}
                className={`rounded-2xl border transition-all duration-150 ${isSelected
                  ? 'bg-[var(--brand-surface-tint)] border-[var(--brand-gold)] ring-1 ring-[var(--brand-gold)]/65 shadow-xs'
                  : inCartKg > 0
                    ? 'bg-[var(--bg-surface)] border-emerald-600/45 dark:border-emerald-400/40'
                    : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)]'
                  }`}
              >
                {/* Top Cut Toggle Row */}
                <div
                  onClick={() => toggleCutSelection(activeProduct.id, cut)}
                  role="checkbox"
                  aria-checked={isSelected}
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === ' ' || e.key === 'Enter') {
                      e.preventDefault();
                      toggleCutSelection(activeProduct.id, cut);
                    }
                  }}
                  className="p-3.5 sm:p-4 min-h-[54px] flex items-center justify-between gap-3 cursor-pointer select-none"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-6 h-6 sm:w-5 sm:h-5 rounded-md border inline-flex items-center justify-center shrink-0 transition-colors ${isSelected
                        ? 'bg-[var(--brand-primary)] border-[var(--brand-gold)] text-white'
                        : 'bg-[var(--bg-input)] border-[var(--border-strong)]'
                        }`}
                    >
                      {isSelected && <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />}
                    </span>

                    <div className="min-w-0">
                      <p className="text-[15px] sm:text-sm font-bold text-[var(--text-primary)] truncate">
                        {cut}
                      </p>
                      <p className="text-sm sm:text-[11px] text-[var(--text-muted)] truncate">
                        {activeProduct.category} · Trimmed fresh to order
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {inCartKg > 0 && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/12 border border-emerald-600/35 text-xs sm:text-[11px] font-mono font-bold text-emerald-800 dark:text-emerald-300">
                        In basket: {formatKg(inCartKg)}
                      </span>
                    )}
                    {isSelected ? (
                      <span className="text-sm sm:text-xs font-mono font-bold text-[var(--brand-red-ink)]">
                        {weightCheck.allowed ? formatKg(validWeight) : 'Set kg'}
                      </span>
                    ) : (
                      <span className="text-sm sm:text-xs font-semibold text-[var(--brand-accent-ink)]">
                        + Select
                      </span>
                    )}
                  </div>
                </div>

                {/* Expanded Per-Cut Weight & Butcher Prep Configuration */}
                {isSelected && (
                  <div
                    className="px-3.5 pb-3.5 sm:px-4 sm:pb-4 pt-3 border-t border-[var(--border-subtle)] space-y-2.5 sm:space-y-3"
                    onClick={(e) => e.stopPropagation()}
                  >
                    {/* Preset Weights + Stepper + Custom Input */}
                    <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-2.5 sm:gap-2">
                      <div className="grid grid-cols-4 sm:flex sm:flex-wrap items-center gap-1.5">
                        {PRESET_WEIGHTS_KG.map((kg) => {
                          const activePreset = validWeight === kg;
                          return (
                            <button
                              key={kg}
                              type="button"
                              onClick={() => updateCutWeight(activeProduct.id, cut, String(kg))}
                              className={`min-h-[44px] sm:min-h-[32px] px-2 sm:px-2.5 py-1 rounded-xl sm:rounded-full text-sm sm:text-xs font-mono tabular-nums font-semibold border transition-colors cursor-pointer ${activePreset
                                ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)]'
                                : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-gold)]'
                                }`}
                            >
                              {kg} kg
                            </button>
                          );
                        })}
                      </div>

                      {/* Stepper + Custom Exact Kg Box */}
                      <div className="inline-flex items-center justify-between sm:justify-start gap-2 sm:gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            const next = Math.max(0.25, roundWeightKg(validWeight - 0.5));
                            updateCutWeight(activeProduct.id, cut, String(next));
                          }}
                          aria-label={`Decrease kg for ${cut}`}
                          className="w-11 h-11 sm:w-8 sm:h-8 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] inline-flex items-center justify-center text-[var(--text-primary)] hover:border-[var(--brand-gold)] cursor-pointer shrink-0"
                        >
                          <Minus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                        </button>

                        <div className="relative flex-1 sm:flex-none sm:w-20">
                          <input
                            type="number"
                            inputMode="decimal"
                            step="0.25"
                            min="0.25"
                            max={10000}
                            aria-label={`Custom weight in kg for ${cut}`}
                            value={draft.weightInput}
                            onChange={(e) => updateCutWeight(activeProduct.id, cut, e.target.value)}
                            className="vb-input w-full h-11 sm:h-8 pl-2.5 pr-8 sm:pr-7 text-sm sm:text-xs font-mono tabular-nums font-bold rounded-xl sm:rounded-lg text-center"
                          />
                          <span className="pointer-events-none absolute right-2.5 sm:right-2 top-1/2 -translate-y-1/2 text-xs sm:text-[10px] font-mono text-[var(--text-muted)]">
                            kg
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            const next = Math.min(10000, roundWeightKg(validWeight + 0.5));
                            updateCutWeight(activeProduct.id, cut, String(next));
                          }}
                          aria-label={`Increase kg for ${cut}`}
                          className="w-11 h-11 sm:w-8 sm:h-8 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)] inline-flex items-center justify-center text-[var(--text-primary)] hover:border-[var(--brand-gold)] cursor-pointer shrink-0"
                        >
                          <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                        </button>
                      </div>
                    </div>

                    {!weightCheck.allowed && (
                      <p className="text-sm sm:text-xs font-medium text-[var(--text-error)]" role="alert">
                        {weightCheck.reason}
                      </p>
                    )}

                    {/* Per-Cut Prep Notes + Optional Instant Add Button */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        maxLength={160}
                        value={draft.prepNotes}
                        onChange={(e) => updateCutNotes(activeProduct.id, cut, e.target.value)}
                        placeholder="Prep notes (optional): e.g. stew cubes, mince twice..."
                        className="vb-input flex-1 h-11 sm:h-9 px-3 text-sm sm:text-xs rounded-xl"
                      />

                      <button
                        type="button"
                        disabled={!weightCheck.allowed || cart.length >= MAX_ORDER_LINE_ITEMS}
                        onClick={() => handleAddSingleCutNow(activeProduct, cut)}
                        className="min-h-[44px] sm:h-9 px-4 sm:px-3.5 rounded-xl border border-[var(--brand-gold)] bg-[var(--bg-surface)] hover:bg-[var(--brand-primary)] text-sm sm:text-xs font-semibold text-[var(--brand-accent-ink)] hover:text-white inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0 disabled:opacity-45"
                      >
                        <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                        <span>Add now</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}

          {/* Custom / Unlisted Cut Adder so Clients Can Order Literally Anything */}
          <div className="pt-2">
            {!showCustomCut ? (
              <button
                type="button"
                onClick={() => setShowCustomCut(true)}
                className="w-full min-h-[44px] py-3 px-4 rounded-2xl border border-dashed border-[var(--brand-gold)]/70 hover:border-[var(--brand-gold)] bg-[var(--bg-surface-muted)]/60 hover:bg-[var(--bg-surface-muted)] text-sm sm:text-xs font-semibold text-[var(--brand-accent-ink)] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[var(--brand-gold)] shrink-0" aria-hidden="true" />
                <span>Need a special or unlisted {activeProduct.category.toLowerCase()} cut? Add custom item</span>
              </button>
            ) : (
              <form
                onSubmit={handleAddCustomCut}
                className="rounded-2xl border border-[var(--brand-gold)] bg-[var(--bg-surface-muted)] p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm sm:text-xs font-bold text-[var(--text-primary)]">
                    Add Custom {activeProduct.category} Cut or Portion
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setShowCustomCut(false);
                      setCustomError(null);
                    }}
                    className="min-h-[44px] sm:min-h-0 px-2 text-sm sm:text-xs text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>

                {customError && (
                  <p className="text-sm sm:text-xs text-[var(--text-error)]" role="alert">
                    {customError}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <div className="sm:col-span-2">
                    <label htmlFor="custom-cut-name" className="block text-sm sm:text-[11px] font-semibold text-[var(--text-secondary)] mb-1">
                      Cut / Item Name
                    </label>
                    <input
                      id="custom-cut-name"
                      type="text"
                      maxLength={80}
                      required
                      value={customCutName}
                      onChange={(e) => setCustomCutName(e.target.value)}
                      placeholder={`e.g. ${
                        activeProduct.websiteCategory === 'Beef cuts'
                          ? 'Beef Fillet, Rib Eye, T-Bone'
                          : activeProduct.websiteCategory === 'Offal and soup'
                            ? 'Liver, Oxtail, Matumbo'
                            : activeProduct.websiteCategory === 'Goat and mutton'
                              ? 'Mutton / Goat Meat'
                              : activeProduct.websiteCategory === 'Poultry'
                                ? 'Capon'
                                : 'Fish Fillet, Whole Tilapia'
                      }`}
                      className="vb-input w-full h-11 sm:h-10 px-3 text-sm sm:text-xs rounded-xl"
                    />
                  </div>

                  <div>
                    <label htmlFor="custom-cut-kg" className="block text-sm sm:text-[11px] font-semibold text-[var(--text-secondary)] mb-1">
                      Weight (kg)
                    </label>
                    <input
                      id="custom-cut-kg"
                      type="number"
                      inputMode="decimal"
                      step="0.25"
                      min="0.25"
                      max={10000}
                      required
                      value={customWeightInput}
                      onChange={(e) => setCustomWeightInput(e.target.value)}
                      className="vb-input w-full h-11 sm:h-10 px-3 text-sm sm:text-xs font-mono tabular-nums rounded-xl"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="custom-cut-notes" className="block text-sm sm:text-[11px] font-semibold text-[var(--text-secondary)] mb-1">
                    Preparation Notes (optional)
                  </label>
                  <input
                    id="custom-cut-notes"
                    type="text"
                    maxLength={160}
                    value={customPrepNotes}
                    onChange={(e) => setCustomPrepNotes(e.target.value)}
                    placeholder="e.g. Trim skin, slice 1-inch thick, pack separately..."
                    className="vb-input w-full h-11 sm:h-10 px-3 text-sm sm:text-xs rounded-xl"
                  />
                </div>

                <button
                  type="submit"
                  className="vb-btn-primary w-full h-11 sm:h-10 px-4 text-sm sm:text-xs cursor-pointer"
                >
                  <Plus className="w-4 h-4 sm:w-3.5 sm:h-3.5" aria-hidden="true" />
                  <span>Add Custom Cut to Basket</span>
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Collapsible Live Order Basket Preview Inside the Builder */}
        {cart.length > 0 && (
          <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <button
              type="button"
              onClick={() => setBasketExpanded((prev) => !prev)}
              className="w-full min-h-[44px] px-4 sm:px-6 py-2.5 flex items-center justify-between gap-3 text-sm sm:text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-muted)] transition-colors cursor-pointer"
            >
              <span className="inline-flex items-center gap-2">
                <ShoppingBag className="w-4 h-4 sm:w-3.5 sm:h-3.5 text-[var(--brand-accent-ink)] shrink-0" aria-hidden="true" />
                <span>
                  Basket: <strong>{cart.length}</strong> {cart.length === 1 ? 'item' : 'items'} ·{' '}
                  <span className="font-mono text-[var(--brand-red-ink)]">
                    {formatKg(cartTotals.totalWeightKg)}
                  </span>
                </span>
              </span>
              <span className="inline-flex items-center gap-1 text-[var(--brand-accent-ink)] shrink-0">
                <span>{basketExpanded ? 'Hide' : 'Review'}</span>
                {basketExpanded ? (
                  <ChevronDown className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                ) : (
                  <ChevronUp className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                )}
              </span>
            </button>

            {basketExpanded && (
              <ul className="max-h-48 overflow-y-auto px-4 sm:px-6 pb-3 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                {cart.map((item) => (
                  <li key={item.id} className="py-2 flex items-center justify-between gap-2 text-sm sm:text-xs">
                    <div className="min-w-0">
                      <p className="font-semibold text-[var(--text-primary)] truncate">
                        {item.productName}{' '}
                        <span className="font-normal text-[var(--text-muted)]">
                          ({item.displayCategory ?? item.category})
                        </span>
                      </p>
                      {item.prepNotes && (
                        <p className="text-xs sm:text-[11px] text-[var(--text-secondary)] truncate">
                          Prep: {item.prepNotes}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
                      {onUpdateCartWeight && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCartWeight(item.id, roundWeightKg(item.weightKg - 0.5))
                          }
                          aria-label={`Decrease ${item.productName}`}
                          className="w-11 h-11 sm:w-6 sm:h-6 rounded-full border border-[var(--border-strong)] inline-flex items-center justify-center hover:border-[var(--brand-gold)] cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                        </button>
                      )}
                      <span className="font-mono font-bold text-[var(--text-primary)] min-w-[46px] text-center">
                        {formatKg(item.weightKg)}
                      </span>
                      {onUpdateCartWeight && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateCartWeight(item.id, roundWeightKg(item.weightKg + 0.5))
                          }
                          aria-label={`Increase ${item.productName}`}
                          className="w-11 h-11 sm:w-6 sm:h-6 rounded-full border border-[var(--border-strong)] inline-flex items-center justify-center hover:border-[var(--brand-gold)] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5 sm:w-3 sm:h-3" />
                        </button>
                      )}
                      {onRemoveCartItem && (
                        <button
                          type="button"
                          onClick={() => onRemoveCartItem(item.id)}
                          aria-label={`Remove ${item.productName}`}
                          className="w-11 h-11 sm:w-auto sm:h-auto sm:p-1 inline-flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--text-error)] cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4 sm:w-3.5 sm:h-3.5" />
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Sticky Multi-Action Footer */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] space-y-2">
          {validSelectedEntries.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                disabled={hasInvalidSelected || remainingSlots === 0}
                onClick={() => commitSelectedDraftsToCart()}
                className="vb-btn-outline min-h-[46px] px-4 py-2.5 text-sm sm:text-[13px] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer text-center sm:whitespace-nowrap"
              >
                <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>
                  Add {validSelectedEntries.length}{' '}
                  {validSelectedEntries.length === 1 ? 'Cut' : 'Cuts'} ({formatKg(selectedTotalKg)}) &amp; Keep Picking
                </span>
              </button>

              <button
                type="button"
                disabled={hasInvalidSelected || remainingSlots === 0}
                onClick={handleAddAndCheckout}
                className="vb-btn-primary min-h-[46px] px-4 py-2.5 text-sm sm:text-[13px] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer text-center sm:whitespace-nowrap"
              >
                <span>Add &amp; Send Enquiry</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          ) : cart.length > 0 ? (
            <button
              type="button"
              onClick={handleAddAndCheckout}
              className="vb-btn-primary w-full min-h-[48px] px-4 sm:px-5 py-3 text-sm cursor-pointer text-center sm:whitespace-nowrap"
            >
              <span>
                Review Order Enquiry ({cart.length} {cart.length === 1 ? 'item' : 'items'} ·{' '}
                {formatKg(cartTotals.totalWeightKg)})
              </span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled
              className="vb-btn-primary w-full min-h-[46px] px-4 sm:px-5 py-3 text-sm opacity-45 cursor-not-allowed"
            >
              <span>Check cuts above to build your enquiry</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
