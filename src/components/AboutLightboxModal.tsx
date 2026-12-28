import { useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { getNextTabIndex, resolveHorizontalSwipe } from '../lib/butcheryLogic';
import type { GalleryPhotoItem } from '../data/galleryMedia';

interface AboutLightboxModalProps {
  photos: GalleryPhotoItem[];
  activeIndex: number | null;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export function AboutLightboxModal({
  photos,
  activeIndex,
  onChangeIndex,
  onClose,
}: AboutLightboxModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  const isOpen = activeIndex !== null && photos[activeIndex] !== undefined;

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = prevOverflow;
      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  useEffect(() => {
    if (activeIndex === null || photos.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex(getNextTabIndex(activeIndex, photos.length, 'next'));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex(getNextTabIndex(activeIndex, photos.length, 'prev'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, photos.length, onChangeIndex, onClose]);

  if (!isOpen || activeIndex === null) return null;

  const photo = photos[activeIndex];
  const hasMultiple = photos.length > 1;
  const categoryLabel = photo.category === 'products' ? 'Products' : 'Our Shop';

  const goPrev = () => {
    onChangeIndex(getNextTabIndex(activeIndex, photos.length, 'prev'));
  };

  const goNext = () => {
    onChangeIndex(getNextTabIndex(activeIndex, photos.length, 'next'));
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    const t = e.touches[0];
    if (!t) return;
    touchStartRef.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    const t = e.changedTouches[0];
    if (!start || !t || !hasMultiple) return;
    const dir = resolveHorizontalSwipe(t.clientX - start.x, t.clientY - start.y);
    if (dir === 'next') goNext();
    else if (dir === 'prev') goPrev();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Gallery photo ${activeIndex + 1} of ${photos.length}: ${photo.caption}`}
      data-testid="about-lightbox"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black/95 backdrop-blur-md text-white p-3 sm:p-6"
      onClick={onClose}
    >
      {/* Top Bar: Category Pill + Counter + Caption + Close */}
      <div
        className="flex items-center justify-between gap-3 max-w-6xl w-full mx-auto z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[var(--brand-primary)] text-white text-[10px] font-bold uppercase tracking-wider">
              {categoryLabel}
            </span>
            <p className="font-mono tabular-nums text-xs font-semibold text-[var(--brand-gold-light)]">
              {String(activeIndex + 1).padStart(2, '0')} / {String(photos.length).padStart(2, '0')}
            </p>
          </div>
          <p className="mt-0.5 text-sm sm:text-base font-semibold text-white truncate">
            {photo.caption}
          </p>
        </div>

        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          data-testid="about-lightbox-close"
          aria-label="Close photo lightbox"
          className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-[var(--brand-primary)] text-white border border-[var(--brand-gold)]/45 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] shrink-0"
        >
          <X className="w-5 h-5" aria-hidden="true" />
        </button>
      </div>

      {/* Main Uncropped Photo Stage (Shrink-Wrapped — Zero Excess Letterbox Frame) */}
      <div
        className="relative flex-1 flex items-center justify-center min-h-0 my-3 max-w-6xl w-full mx-auto touch-pan-y"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {hasMultiple && (
          <button
            type="button"
            onClick={goPrev}
            data-testid="about-lightbox-prev"
            aria-label="Previous photo"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--chrome-dark)]/85 hover:bg-[var(--brand-primary)] text-white border border-[var(--brand-gold)]/55 shadow-lg transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] mr-3 shrink-0"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>
        )}

        <img
          src={photo.src}
          alt={photo.alt}
          width={photo.width}
          height={photo.height}
          referrerPolicy="no-referrer"
          decoding="async"
          className="max-w-full max-h-[75dvh] w-auto h-auto object-contain rounded-2xl border border-white/15 shadow-2xl select-none"
        />

        {hasMultiple && (
          <button
            type="button"
            onClick={goNext}
            data-testid="about-lightbox-next"
            aria-label="Next photo"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--chrome-dark)]/85 hover:bg-[var(--brand-primary)] text-white border border-[var(--brand-gold)]/55 shadow-lg transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] ml-3 shrink-0"
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Bottom Caption + Mobile Navigation */}
      <div
        className="max-w-3xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs sm:text-sm text-white/85 text-center sm:text-left">
          {photo.alt}
        </p>

        {hasMultiple && (
          <div className="flex sm:hidden items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous photo"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 rounded-full bg-white/10 hover:bg-[var(--brand-primary)] text-white text-sm font-semibold border border-[var(--brand-gold)]/45 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next photo"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 rounded-full bg-white/10 hover:bg-[var(--brand-primary)] text-white text-sm font-semibold border border-[var(--brand-gold)]/45 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
