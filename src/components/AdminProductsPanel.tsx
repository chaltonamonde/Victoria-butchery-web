import { useEffect, useMemo, useState } from 'react';
import { Eye, EyeOff, Loader2, Package, Plus, Save, Trash2 } from 'lucide-react';
import { MEAT_CATEGORIES } from '../lib/butcheryLogic';
import type { MeatCategory, Product } from '../types';

interface AdminProductsPanelProps {
  products: Product[];
  loading: boolean;
  error: string | null;
  onSave: (product: Product) => Promise<void>;
  onDelete: (productId: string) => Promise<void>;
  onNotify: (message: string) => void;
}

const EMPTY_CATEGORY: MeatCategory = 'Beef';

export function AdminProductsPanel({
  products,
  loading,
  error,
  onSave,
  onDelete,
  onNotify,
}: AdminProductsPanelProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [isNew, setIsNew] = useState(true);
  const [category, setCategory] = useState<MeatCategory>(EMPTY_CATEGORY);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [cutsText, setCutsText] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [visible, setVisible] = useState(true);
  const [saving, setSaving] = useState(false);

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === selectedId) ?? null,
    [products, selectedId]
  );
  const unusedCategory = MEAT_CATEGORIES.find(
    (value) => !products.some((product) => product.category === value)
  );

  useEffect(() => {
    if (isNew) return;
    if (!selectedProduct) {
      setIsNew(true);
      setSelectedId(null);
      return;
    }
    setCategory(selectedProduct.category);
    setName(selectedProduct.name);
    setDescription(selectedProduct.description);
    setCutsText(selectedProduct.cuts.join('\n'));
    setImageUrl(selectedProduct.imageUrl);
    setVisible(selectedProduct.visible);
  }, [isNew, selectedProduct]);

  const beginNewProduct = () => {
    if (!unusedCategory) return;
    setSelectedId(null);
    setIsNew(true);
    setCategory(unusedCategory);
    setName(unusedCategory);
    setDescription('');
    setCutsText('');
    setImageUrl('');
    setVisible(true);
  };

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    const cuts = cutsText
      .split('\n')
      .map((cut) => cut.trim())
      .filter(Boolean);
    if (name.trim().length < 2 || description.trim().length < 3 || cuts.length < 1 || cuts.length > 40) {
      onNotify('Enter a product name, description and 1–40 cuts.');
      return;
    }
    if (cuts.some((cut) => cut.length > 80)) {
      onNotify('Each cut name must be 80 characters or fewer.');
      return;
    }
    if (!/^https?:\/\/.{1,2040}$/i.test(imageUrl.trim())) {
      onNotify('Enter a valid http or https image URL.');
      return;
    }

    const productId = isNew ? category.toLowerCase() : selectedProduct?.id;
    if (!productId) {
      onNotify('Select a product category before saving.');
      return;
    }
    setSaving(true);
    try {
      await onSave({
        id: productId,
        name: name.trim(),
        category,
        description: description.trim(),
        cuts,
        imageUrl: imageUrl.trim(),
        visible,
        sortOrder: MEAT_CATEGORIES.indexOf(category) + 1,
      });
      setIsNew(false);
      setSelectedId(productId);
      onNotify('Product saved to the live catalog.');
    } catch (saveError) {
      console.error('Could not save product to Firestore.', saveError);
      onNotify('Could not save this product. Check the Firebase rules and try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedProduct) return;
    if (!window.confirm(`Delete ${selectedProduct.name} from the live catalog?`)) return;
    setSaving(true);
    try {
      await onDelete(selectedProduct.id);
      setIsNew(true);
      setSelectedId(null);
      setCategory(unusedCategory ?? EMPTY_CATEGORY);
      setName(unusedCategory ?? EMPTY_CATEGORY);
      setDescription('');
      setCutsText('');
      setImageUrl('');
      setVisible(true);
      onNotify('Product removed from the live catalog.');
    } catch (deleteError) {
      console.error(`Could not delete product ${selectedProduct.id}.`, deleteError);
      onNotify('Could not delete this product. Check the Firebase rules and try again.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-5" data-testid="admin-products-panel" aria-labelledby="products-admin-heading">
      <div>
        <p className="vb-eyebrow">
          Live catalog
        </p>
        <h1 id="products-admin-heading" className="mt-1 font-display text-3xl font-bold text-[var(--text-primary)]">
          Products &amp; cuts
        </h1>
        <p className="mt-1 text-sm text-[var(--text-secondary)]">
          Manage visible categories and their cuts. Prices are not stored in Firestore.
        </p>
      </div>

      {error && (
        <p role="alert" className="rounded-xl border border-red-200 dark:border-red-800/60 bg-red-50 dark:bg-red-950/40 px-4 py-3 text-sm text-red-800 dark:text-red-200">
          {error}
        </p>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <div className="vb-card rounded-2xl p-4">
          <div className="mb-3 flex items-center justify-between gap-2">
            <h2 className="font-semibold text-[var(--text-primary)]">Catalog categories</h2>
            <button
              type="button"
              disabled={!unusedCategory || loading}
              onClick={beginNewProduct}
              className="vb-btn-primary inline-flex min-h-11 sm:min-h-9 items-center gap-1.5 px-4 sm:px-3.5 text-sm sm:text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              <Plus className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
              Add
            </button>
          </div>
          {loading ? (
            <p className="flex items-center gap-2 py-4 text-sm text-[var(--text-secondary)]">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--brand-accent-ink)]" aria-hidden="true" /> Loading catalog...
            </p>
          ) : products.length === 0 ? (
            <div className="vb-surface-muted rounded-xl p-5 text-center">
              <Package className="mx-auto h-7 w-7 text-[var(--brand-gold)]" aria-hidden="true" />
              <p className="mt-2 text-sm font-semibold text-[var(--text-primary)]">No live products yet</p>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">Add a category and its available cuts.</p>
            </div>
          ) : (
            <ul className="space-y-2">
              {products.map((product) => (
                <li key={product.id}>
                  <button
                    type="button"
                    onClick={() => {
                      setIsNew(false);
                      setSelectedId(product.id);
                    }}
                    className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl border px-3 text-left text-sm transition-colors cursor-pointer ${
                      !isNew && selectedId === product.id
                        ? 'border-[var(--brand-gold)] bg-[var(--brand-surface-tint)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] hover:border-[var(--brand-gold)]'
                    }`}
                  >
                    <span className="font-semibold text-[var(--text-primary)]">{product.name}</span>
                    <span className="inline-flex items-center gap-1 text-sm sm:text-xs text-[var(--text-secondary)]">
                      {product.visible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                      {product.visible ? 'Visible' : 'Hidden'}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <form onSubmit={handleSave} className="vb-card space-y-4 rounded-2xl p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-semibold text-[var(--text-primary)]">{isNew ? 'Add product category' : `Edit ${name}`}</h2>
            <label className="inline-flex min-h-[44px] sm:min-h-0 items-center gap-2 text-sm sm:text-xs font-medium text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={visible}
                onChange={(event) => setVisible(event.target.checked)}
                className="h-5 w-5 sm:h-4 sm:w-4 accent-[var(--brand-primary)]"
              />
              Visible on storefront
            </label>
          </div>

          <label className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)]">
            Category
            <select
              value={category}
              disabled={!isNew}
              onChange={(event) => {
                const next = event.target.value as MeatCategory;
                setCategory(next);
                setName(next);
              }}
              className="vb-input mt-1 min-h-11 w-full rounded-xl px-3 text-sm disabled:opacity-60"
            >
              {MEAT_CATEGORIES.map((value) => (
                <option
                  key={value}
                  value={value}
                  disabled={isNew && products.some((product) => product.category === value)}
                >
                  {value}
                </option>
              ))}
            </select>
          </label>

          <label className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)]">
            Product name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={80}
              required
              className="vb-input mt-1 min-h-11 w-full rounded-xl px-3 text-sm"
            />
          </label>

          <label className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)]">
            Description
            <textarea
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              maxLength={280}
              rows={3}
              required
              className="vb-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)]">
            Cuts (one per line)
            <textarea
              value={cutsText}
              onChange={(event) => setCutsText(event.target.value)}
              maxLength={3600}
              rows={5}
              required
              placeholder={'T-Bone steak\nSirloin\nShort ribs'}
              className="vb-input mt-1 w-full rounded-xl px-3 py-2 text-sm"
            />
          </label>

          <label className="block text-sm sm:text-xs font-semibold text-[var(--text-primary)]">
            Image URL
            <input
              type="url"
              value={imageUrl}
              onChange={(event) => setImageUrl(event.target.value)}
              maxLength={2048}
              required
              placeholder="https://..."
              className="vb-input mt-1 min-h-11 w-full rounded-xl px-3 text-sm"
            />
          </label>

          <div className="flex flex-wrap justify-end gap-2 border-t border-[var(--border-subtle)] pt-4">
            {!isNew && selectedProduct && (
              <button
                type="button"
                disabled={saving}
                onClick={() => void handleDelete()}
                className="mr-auto inline-flex min-h-11 sm:min-h-10 items-center gap-1.5 rounded-full border border-red-300 dark:border-red-800/70 px-4 sm:px-3.5 text-sm sm:text-xs font-semibold text-red-700 dark:text-red-300 hover:bg-red-50 dark:hover:bg-red-950/40 disabled:opacity-50 cursor-pointer"
              >
                <Trash2 className="h-4 w-4 sm:h-3.5 sm:w-3.5" aria-hidden="true" />
                Delete
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="vb-btn-primary inline-flex min-h-11 sm:min-h-10 items-center gap-1.5 px-5 sm:px-4 text-sm sm:text-xs font-semibold disabled:opacity-50 cursor-pointer"
            >
              {saving ? <Loader2 className="h-4 w-4 sm:h-3.5 sm:w-3.5 animate-spin" /> : <Save className="h-4 w-4 sm:h-3.5 sm:w-3.5" />}
              {saving ? 'Saving...' : 'Save product'}
            </button>
          </div>
        </form>
      </div>
    </section>
  );
}
