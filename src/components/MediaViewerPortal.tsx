import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Volume2, VolumeX, X } from 'lucide-react';
import { getNextTabIndex, resolveHorizontalSwipe } from '../lib/butcheryLogic';
import type { GalleryPhotoItem, GalleryVideoItem, VideoOrientation } from '../data/galleryMedia';

export type MediaViewerItem =
  | {
      kind: 'photo';
      id: string;
      src: string;
      alt: string;
      title: string;
      subtitle: string;
      badge: string;
    }
  | {
      kind: 'video';
      id: string;
      mp4Src: string;
      posterSrc: string;
      title: string;
      subtitle: string;
      badge: string;
      category?: string;
      orientation: VideoOrientation;
      width?: number;
      height?: number;
    };

export function mapPhotosToViewerItems(photos: GalleryPhotoItem[]): MediaViewerItem[] {
  return photos.map((photo) => ({
    kind: 'photo',
    id: photo.id,
    src: photo.src,
    alt: photo.alt,
    title: photo.caption,
    subtitle: photo.alt,
    badge: photo.category === 'products' ? 'Product' : 'Our Shop',
  }));
}

export function mapVideosToViewerItems(videos: GalleryVideoItem[]): MediaViewerItem[] {
  return videos.map((video) => ({
    kind: 'video',
    id: video.id,
    mp4Src: video.mp4Src,
    posterSrc: video.posterSrc,
    title: video.title,
    subtitle: video.caption,
    badge: `${video.category} · ${video.durationLabel}`,
    category: video.category,
    orientation: video.orientation,
    width: video.width,
    height: video.height,
  }));
}

interface MediaViewerPortalProps {
  items: MediaViewerItem[];
  activeIndex: number | null;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export function MediaViewerPortal({
  items,
  activeIndex,
  onChangeIndex,
  onClose,
}: MediaViewerPortalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const pushedHistoryRef = useRef(false);
  const onCloseRef = useRef(onClose);

  const [isMuted, setIsMuted] = useState(false);
  const [autoplayMutedFallback, setAutoplayMutedFallback] = useState(false);

  onCloseRef.current = onClose;

  const currentItem =
    activeIndex !== null ? items[activeIndex] ?? null : null;
  const isOpen = currentItem !== null;

  // Attempt immediate unmuted playback whenever a video opens or switches;
  // gracefully fall back to muted autoplay + clear unmute prompt if blocked by browser policy.
  useEffect(() => {
    if (!isOpen || !currentItem || currentItem.kind !== 'video') {
      setAutoplayMutedFallback(false);
      return;
    }

    const video = videoElRef.current;
    if (!video) return;

    let cancelled = false;
    setAutoplayMutedFallback(false);
    video.muted = isMuted;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        if (cancelled || !videoElRef.current) return;
        if (!videoElRef.current.muted) {
          videoElRef.current.muted = true;
          setIsMuted(true);
          setAutoplayMutedFallback(true);
          void videoElRef.current.play().catch(() => {});
        }
      });
    }

    return () => {
      cancelled = true;
    };
  }, [isOpen, currentItem?.id, currentItem?.kind]);

  // Reset mute state back to sound ON when the viewer closes
  useEffect(() => {
    if (!isOpen) {
      setIsMuted(false);
      setAutoplayMutedFallback(false);
    }
  }, [isOpen]);

  // Scroll lock + exact scroll position restore + hardware back button integration
  useEffect(() => {
    if (!isOpen) return;

    const savedScrollY = window.scrollY;
    previousFocusRef.current = document.activeElement as HTMLElement | null;

    const prevHtmlOverflow = document.documentElement.style.overflow;
    const prevBodyOverflow = document.body.style.overflow;
    const prevScrollBehavior = document.documentElement.style.scrollBehavior;

    document.documentElement.style.overflow = 'hidden';
    document.body.style.overflow = 'hidden';

    window.history.pushState({ vbMediaViewer: true }, '');
    pushedHistoryRef.current = true;

    const handlePopState = () => {
      pushedHistoryRef.current = false;
      onCloseRef.current();
    };

    window.addEventListener('popstate', handlePopState);

    const focusTimer = window.setTimeout(() => {
      closeButtonRef.current?.focus();
    }, 10);

    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('popstate', handlePopState);

      if (videoElRef.current) {
        videoElRef.current.pause();
        videoElRef.current.currentTime = 0;
      }

      document.documentElement.style.overflow = prevHtmlOverflow;
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, savedScrollY);
      document.documentElement.style.scrollBehavior = prevScrollBehavior;

      if (pushedHistoryRef.current && window.history.state?.vbMediaViewer) {
        pushedHistoryRef.current = false;
        window.history.back();
      }

      previousFocusRef.current?.focus?.();
    };
  }, [isOpen]);

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen || activeIndex === null || items.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onCloseRef.current();
      } else if (e.key === 'ArrowRight' && items.length > 1) {
        e.preventDefault();
        onChangeIndex(getNextTabIndex(activeIndex, items.length, 'next'));
      } else if (e.key === 'ArrowLeft' && items.length > 1) {
        e.preventDefault();
        onChangeIndex(getNextTabIndex(activeIndex, items.length, 'prev'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, activeIndex, items.length, onChangeIndex]);

  if (!isOpen || activeIndex === null || !currentItem || typeof document === 'undefined') {
    return null;
  }

  const hasMultiple = items.length > 1;

  const goPrev = () => {
    if (!hasMultiple) return;
    if (videoElRef.current) {
      videoElRef.current.pause();
    }
    onChangeIndex(getNextTabIndex(activeIndex, items.length, 'prev'));
  };

  const goNext = () => {
    if (!hasMultiple) return;
    if (videoElRef.current) {
      videoElRef.current.pause();
    }
    onChangeIndex(getNextTabIndex(activeIndex, items.length, 'next'));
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

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    setAutoplayMutedFallback(false);
    if (videoElRef.current) {
      videoElRef.current.muted = nextMuted;
      if (!nextMuted && videoElRef.current.paused) {
        void videoElRef.current.play().catch(() => {});
      }
    }
  };

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${currentItem.badge} ${activeIndex + 1} of ${items.length}: ${currentItem.title}`}
      data-testid="fullscreen-media-viewer"
      onClick={() => onClose()}
      className="fixed inset-0 z-[9999] h-[100dvh] w-full overflow-hidden bg-black/96 backdrop-blur-md text-white flex flex-col justify-between p-3 sm:p-6 select-none animate-route-enter"
    >
      {/* Top Bar */}
      <div
        className="shrink-0 flex items-center justify-between gap-3 max-w-6xl w-full mx-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[var(--brand-primary)] text-white text-[10px] font-bold uppercase tracking-wider">
              {currentItem.badge}
            </span>
            <span className="font-mono tabular-nums text-xs font-semibold text-white/80">
              {String(activeIndex + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')}
            </span>
          </div>
          <p className="mt-1 text-sm sm:text-base font-semibold text-white truncate">
            {currentItem.title}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {currentItem.kind === 'video' && (
            <button
              type="button"
              onClick={toggleMute}
              data-testid="media-viewer-mute-toggle"
              aria-label={isMuted ? 'Unmute video' : 'Mute video'}
              className={`h-11 px-3 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                autoplayMutedFallback
                  ? 'bg-[var(--brand-primary)] border-white/40 text-white'
                  : 'bg-white/12 hover:bg-[var(--brand-primary)] border-white/25 text-white'
              }`}
            >
              {isMuted ? (
                <>
                  <VolumeX className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{autoplayMutedFallback ? 'Tap for sound' : 'Muted'}</span>
                </>
              ) : (
                <>
                  <Volume2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span className="hidden sm:inline">Sound on</span>
                </>
              )}
            </button>
          )}

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            data-testid="media-viewer-close"
            aria-label="Close fullscreen viewer"
            className="w-11 h-11 rounded-full bg-white/12 hover:bg-[var(--brand-primary)] border border-white/25 text-white inline-flex items-center justify-center shrink-0 cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Centered Viewport-Fit Media Stage (Zero Scroll, Uncropped Natural Aspect Ratio) */}
      <div
        className="relative flex-1 min-h-0 w-full max-w-6xl mx-auto my-2 sm:my-4 flex items-center justify-center overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        {hasMultiple && (
          <button
            type="button"
            onClick={goPrev}
            data-testid="media-viewer-prev"
            aria-label="Previous item"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/12 hover:bg-[var(--brand-primary)] border border-white/25 text-white cursor-pointer transition-colors mr-4 shrink-0"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>
        )}

        <div className="relative w-full h-full flex items-center justify-center min-h-0 min-w-0">
          {currentItem.kind === 'photo' ? (
            <img
              key={currentItem.id}
              src={currentItem.src}
              alt={currentItem.alt}
              decoding="async"
              className="max-w-full max-h-full w-auto h-auto object-contain rounded-xl shadow-2xl"
            />
          ) : (
            <video
              key={currentItem.id}
              ref={videoElRef}
              src={currentItem.mp4Src}
              poster={currentItem.posterSrc}
              controls
              autoPlay
              loop
              playsInline
              muted={isMuted}
              preload="auto"
              onVolumeChange={(e) => {
                const el = e.currentTarget;
                setIsMuted(el.muted || el.volume === 0);
                if (!el.muted && el.volume > 0) setAutoplayMutedFallback(false);
              }}
              aria-label={currentItem.title}
              style={{
                aspectRatio:
                  currentItem.width && currentItem.height
                    ? `${currentItem.width} / ${currentItem.height}`
                    : currentItem.orientation === 'vertical'
                      ? '9 / 16'
                      : '16 / 9',
              }}
              className="max-w-full max-h-full w-auto h-auto object-contain rounded-2xl bg-black shadow-[0_24px_70px_-16px_rgba(0,0,0,0.95)]"
            />
          )}
        </div>

        {hasMultiple && (
          <button
            type="button"
            onClick={goNext}
            data-testid="media-viewer-next"
            aria-label="Next item"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-white/12 hover:bg-[var(--brand-primary)] border border-white/25 text-white cursor-pointer transition-colors ml-4 shrink-0"
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Bottom Bar: Description + Mobile Navigation */}
      <div
        className="shrink-0 max-w-4xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs sm:text-sm text-white/80 text-center sm:text-left line-clamp-2">
          {currentItem.subtitle}
        </p>

        {hasMultiple && (
          <div className="flex sm:hidden items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous item"
              className="min-h-[44px] px-5 rounded-full bg-white/12 hover:bg-[var(--brand-primary)] border border-white/25 text-sm font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next item"
              className="min-h-[44px] px-5 rounded-full bg-white/12 hover:bg-[var(--brand-primary)] border border-white/25 text-sm font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>,
    document.body
  );
}
