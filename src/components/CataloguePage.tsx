import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Expand, Film, Images, UtensilsCrossed } from 'lucide-react';
import {
  GALLERY_PHOTOS,
  type CatalogueFilterTab,
} from '../data/galleryMedia';
import { SITE_IMAGES } from '../lib/images';
import type { AppRoute } from '../types';
import { BrandEmblem } from './BrandEmblem';
import { BrandSwoosh } from './BrandSwoosh';
import { mapPhotosToViewerItems, MediaViewerPortal } from './MediaViewerPortal';

interface CataloguePageProps {
  onNavigate: (route: AppRoute, sectionId?: string) => void;
}

export function CataloguePage({ onNavigate }: CataloguePageProps) {
  const [activeFilter, setActiveFilter] = useState<CatalogueFilterTab>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const productCount = useMemo(
    () => GALLERY_PHOTOS.filter((p) => p.category === 'products').length,
    []
  );
  const shopCount = useMemo(
    () => GALLERY_PHOTOS.filter((p) => p.category === 'shop').length,
    []
  );

  const filteredPhotos = useMemo(() => {
    if (activeFilter === 'products') {
      return GALLERY_PHOTOS.filter((p) => p.category === 'products');
    }
    if (activeFilter === 'shop') {
      return GALLERY_PHOTOS.filter((p) => p.category === 'shop');
    }
    return GALLERY_PHOTOS;
  }, [activeFilter]);

  const viewerItems = useMemo(
    () => mapPhotosToViewerItems(filteredPhotos),
    [filteredPhotos]
  );

  const filterTabs: { id: CatalogueFilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All Photos', count: GALLERY_PHOTOS.length },
    { id: 'products', label: 'Products & Cuts', count: productCount },
    { id: 'shop', label: 'Our Shop & Fleet', count: shopCount },
  ];

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col transition-colors duration-200 pb-6 sm:pb-14">
      {/* Editorial Brand Header Banner */}
      <section className="relative overflow-hidden vb-dark-stage text-white py-6 sm:py-12">
        <div className="absolute inset-0 overflow-hidden opacity-24" aria-hidden="true">
          <img
            src={SITE_IMAGES.countersWide}
            alt=""
            className="w-full h-full object-cover object-center"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#111317]/96 via-[#111317]/84 to-[#111317]/50"
        />
        <BrandSwoosh
          variant="edge-right"
          className="hidden lg:block absolute -top-10 -right-10 w-64 h-auto opacity-75"
        />

        <div className="relative z-10 w-full site-container space-y-3 sm:space-y-4">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-sm sm:text-xs text-white/75"
          >
            <button
              type="button"
              onClick={() => onNavigate('store', 'about')}
              className="min-h-[44px] sm:min-h-0 inline-flex items-center gap-1 hover:text-white transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Back to Craft &amp; Gallery</span>
            </button>
            <span aria-hidden="true">/</span>
            <span className="text-[#FF6B81] font-semibold">Photo Catalogue</span>
          </nav>

          <div className="flex items-center gap-3.5">
            <BrandEmblem variant="compact" shimmer />
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF6B81]">
                REAL GALLERY ARCHIVE · {GALLERY_PHOTOS.length} PHOTOS
              </p>
              <h1 className="font-display text-2xl sm:text-4xl font-bold text-white tracking-tight">
                Inside Our Shop &amp; Fresh Cuts
              </h1>
            </div>
          </div>

          <p className="text-sm sm:text-base text-white/85 max-w-2xl leading-relaxed">
            Every photograph below is taken inside Victoria Butcheries Limited—tap any frame to inspect uncropped full screen.
          </p>

          <div className="pt-1 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onNavigate('products')}
              className="vb-btn-primary min-h-[44px] px-5 py-2 text-sm cursor-pointer"
            >
              <span>Order Fresh Meat</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('store', 'about')}
              className="min-h-[44px] px-4 py-2 rounded-full bg-white/10 hover:bg-white/18 border border-white/20 text-sm font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <Film className="w-4 h-4 text-[#FF6B81]" aria-hidden="true" />
              <span>Shop Walkthrough Videos</span>
            </button>
          </div>
        </div>

        <div aria-hidden="true" className="absolute bottom-0 inset-x-0 vb-gold-hairline" />
      </section>

      {/* Filter Bar + Tidy Responsive Photo Grid */}
      <section
        aria-label="Full photo catalogue"
        className="flex-1 w-full site-container py-5 sm:py-10 space-y-5 sm:space-y-7"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-subtle)]">
          <div className="flex items-center gap-2 text-sm font-semibold text-[var(--text-secondary)]">
            <Images className="w-4 h-4 text-[var(--brand-accent-ink)]" aria-hidden="true" />
            <span>
              Showing {filteredPhotos.length} {filteredPhotos.length === 1 ? 'photo' : 'photos'}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Filter catalogue photos by category"
            className="flex overflow-x-auto gap-1.5 pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  data-testid={`catalogue-tab-${tab.id}`}
                  onClick={() => {
                    setActiveFilter(tab.id);
                    setLightboxIndex(null);
                  }}
                  className={`min-h-[44px] sm:min-h-[38px] px-4 py-2 sm:py-1.5 rounded-full text-sm sm:text-[13px] font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                    isActive
                      ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)] shadow-sm'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-subtle)] hover:border-[var(--brand-primary)] hover:text-[var(--brand-primary)]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] ${
                      isActive ? 'bg-black/25 text-white' : 'bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 2 Columns on Phone, 4 on Desktop */}
        <div
          data-testid="catalogue-photo-grid"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-4"
        >
          {filteredPhotos.map((photo, idx) => {
            const hasFailed = Boolean(failedImages[photo.id]);
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => setLightboxIndex(idx)}
                data-testid={`catalogue-item-${photo.id}`}
                aria-label={`Open full screen: ${photo.caption}`}
                className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl sm:rounded-2xl border border-[var(--border-subtle)] hover:border-[var(--brand-primary)] bg-[#121316] text-left cursor-pointer shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-primary)] transition-all duration-300"
              >
                {hasFailed ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-3 bg-white/[0.04] text-white/75">
                    <UtensilsCrossed className="w-6 h-6 text-[#FF6B81] mb-1.5" aria-hidden="true" />
                    <span className="text-xs font-semibold text-center">{photo.caption}</span>
                  </div>
                ) : (
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    onError={() => markImageFailed(photo.id)}
                    className={`w-full h-full object-cover ${photo.objectPositionClass} transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transform-none`}
                  />
                )}

                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-200"
                />

                <div className="absolute top-2 left-2">
                  <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs border border-white/20 text-[10px] font-bold uppercase tracking-wider text-white">
                    {photo.category === 'products' ? 'Product' : 'Shop'}
                  </span>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3 flex items-end justify-between gap-2">
                  <p className="text-xs sm:text-sm font-semibold text-white truncate">
                    {photo.caption}
                  </p>
                  <span
                    aria-hidden="true"
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/60 border border-white/30 text-white inline-flex items-center justify-center shrink-0 group-hover:bg-[var(--brand-primary)] transition-colors"
                  >
                    <Expand className="w-3.5 h-3.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <MediaViewerPortal
        items={viewerItems}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </div>
  );
}

