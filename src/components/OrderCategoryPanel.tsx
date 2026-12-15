import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import {
  canOrderWeight,
  formatKg,
  PRESET_WEIGHTS_KG,
} from '../lib/butcheryLogic';
import { SITE_IMAGES } from '../lib/images';
import type { CartItem, Product } from '../types';

interface OrderCategoryPanelProps {
  product: Product | null;
  initialCut?: string;
  cart: CartItem[];
  onClose: () => void;
  onAddToCart: (product: Product, cut: string, weightKg: number, prepNotes: string) => void;
}

export function OrderCategoryPanel({
  product,
  initialCut,
  cart,
  onClose,
  onAddToCart,
}: OrderCategoryPanelProps) {
  const [selectedCut, setSelectedCut] = useState<string>('');
  const [weightInput, setWeightInput] = useState<string>('1');
  const [prepNotes, setPrepNotes] = useState<string>('');

  useEffect(() => {
    if (!product) return;
    const matchedCut =
      initialCut && product.cuts.includes(initialCut)
        ? initialCut
        : product.cuts[0] ?? '';
    setSelectedCut(matchedCut);
    setWeightInput('1');
    setPrepNotes('');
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

  const inCartKg = selectedCut
    ? cart
        .filter((item) => item.productId === product.id && item.productName === selectedCut)
        .reduce((sum, item) => sum + item.weightKg, 0)
    : 0;

  const parsedWeight = parseFloat(weightInput);
  const validWeight =
    Number.isFinite(parsedWeight) && parsedWeight > 0 ? parsedWeight : 0;

  const orderCheck = selectedCut
    ? canOrderWeight(validWeight)
    : { allowed: false, reason: 'Please select a listed cut.' };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCut || !orderCheck.allowed) return;
    onAddToCart(product, selectedCut, validWeight, prepNotes.trim());
    onClose();
  };

  const fallbackImage =
    SITE_IMAGES.categories[
      product.category.toLowerCase() as keyof typeof SITE_IMAGES.categories
    ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[2px]"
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

      <div className="w-full max-w-lg bg-[var(--bg-surface)] text-[var(--text-primary)] h-full flex flex-col shadow-2xl overflow-hidden border-l border-[var(--border-subtle)] transition-colors duration-200">
        {/* Panel Header */}
        <div className="px-6 py-4 border-b border-[var(--border-subtle)] bg-[var(--bg-surface-muted)] flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <img
              src={product.imageUrl || fallbackImage}
              alt=""
              referrerPolicy="no-referrer"
              className="w-12 h-12 rounded-xl object-cover border border-[var(--border-subtle)] shrink-0"
            />
            <div className="min-w-0">
              <p className="vb-eyebrow">Add to Order</p>
              <h2
                id="order-panel-title"
                className="font-display text-xl font-bold text-[var(--text-primary)] truncate"
              >
                {product.category}
              </h2>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close order panel"
            className="w-10 h-10 rounded-full inline-flex items-center justify-center text-[var(--text-secondary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-[var(--brand-gold)] cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          id="order-category-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-6 py-5 space-y-6"
        >
          {/* Step 1: Select Cut */}
          <fieldset>
            <legend className="text-xs font-semibold tracking-wide text-[var(--text-primary)] mb-2.5">
              1. Choose your {product.category.toLowerCase()} cut
            </legend>
            <div className="space-y-2.5">
              {product.cuts.map((cut) => {
                const isSelected = selectedCut === cut;
                return (
                  <label
                    key={cut}
                    className={`block rounded-2xl border p-3.5 transition-colors ${
                      isSelected
                        ? 'bg-[var(--brand-surface-tint)] border-[var(--brand-gold)] ring-1 ring-[var(--brand-gold)] cursor-pointer'
                        : 'bg-[var(--bg-surface)] border-[var(--border-subtle)] hover:border-[var(--border-strong)] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <input
                        type="radio"
                        name="selected-cut"
                        value={cut}
                        checked={isSelected}
                        onChange={() => setSelectedCut(cut)}
                        className="mt-0.5 h-4 w-4 accent-[var(--brand-primary)] shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-baseline justify-between gap-2">
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {cut}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[var(--text-secondary)] leading-relaxed">
                          {product.description}
                        </p>
                      </div>
                    </div>
                  </label>
                );
              })}
            </div>
          </fieldset>

          {/* Step 2: Quantity in kg */}
          <div className="space-y-3 pt-4 border-t border-[var(--border-subtle)]">
            <p className="text-xs font-semibold tracking-wide text-[var(--text-primary)]">
              2. Quantity (kg)
            </p>

            <div
              className="grid grid-cols-4 gap-2"
              role="group"
              aria-label={`Preset kilogram weights for ${product.category}`}
            >
              {PRESET_WEIGHTS_KG.map((kg) => {
                const isSelected = validWeight === kg;
                const disabledPreset =
                  !selectedCut ||
                  !canOrderWeight(kg).allowed;

                return (
                  <button
                    key={kg}
                    type="button"
                    disabled={disabledPreset}
                    onClick={() => setWeightInput(String(kg))}
                    className={`min-h-[42px] px-2 py-2 rounded-full text-xs font-mono tabular-nums font-semibold border transition-colors whitespace-nowrap cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-gold)]'
                        : 'bg-[var(--bg-surface-muted)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-gold)]'
                    }`}
                  >
                    {kg} kg
                  </button>
                );
              })}
            </div>

            <div>
              <label
                htmlFor="order-panel-weight"
                className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5"
              >
                Or enter custom quantity in kg
              </label>
              <input
                id="order-panel-weight"
                type="number"
                inputMode="decimal"
                step="0.25"
                min="0.25"
                max={10000}
                disabled={!selectedCut}
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                placeholder="e.g. 1.5"
                className="vb-input w-full min-h-[44px] px-3.5 py-2 text-sm font-mono tabular-nums rounded-xl disabled:opacity-50"
              />
            </div>

            {inCartKg > 0 && (
              <p className="text-xs text-[var(--text-secondary)] font-mono tabular-nums">
                Already in cart for this cut: {formatKg(inCartKg)}
              </p>
            )}

            {!orderCheck.allowed && (
              <p className="text-xs font-medium text-[var(--text-error)]" role="alert">
                {orderCheck.reason}
              </p>
            )}
          </div>

          {/* Step 3: Preparation Notes */}
          <div className="pt-4 border-t border-[var(--border-subtle)]">
            <label
              htmlFor="order-panel-notes"
              className="block text-xs font-semibold tracking-wide text-[var(--text-primary)] mb-1.5"
            >
              3. Preparation Notes (optional)
            </label>
            <textarea
              id="order-panel-notes"
              rows={3}
              maxLength={160}
              disabled={!selectedCut}
              value={prepNotes}
              onChange={(e) => setPrepNotes(e.target.value)}
              placeholder="e.g. Cut into small stew cubes, keep fat on, mince twice, pack in 1 kg portions"
              className="vb-input w-full px-3.5 py-2.5 text-sm rounded-xl disabled:opacity-50 resize-none"
            />
          </div>
        </form>

        {/* Sticky Panel Footer */}
        <div className="px-6 py-4 border-t border-[var(--border-subtle)] bg-[var(--bg-surface-muted)]">
          <button
            type="submit"
            form="order-category-form"
            disabled={!orderCheck.allowed}
            className="vb-btn-primary w-full min-h-[48px] px-5 py-3 text-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold)] disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer whitespace-nowrap"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              {orderCheck.allowed
                ? `Add ${formatKg(validWeight)} to Cart`
                : 'Add to Cart'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
