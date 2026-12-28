import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Volume2, VolumeX, X } from 'lucide-react';
import { getNextTabIndex, resolveHorizontalSwipe } from '../lib/butcheryLogic';
import type { GalleryVideoItem } from '../data/galleryMedia';

interface VideoLightboxModalProps {
  videos: GalleryVideoItem[];
  activeIndex: number | null;
  onChangeIndex: (nextIndex: number) => void;
  onClose: () => void;
}

export function VideoLightboxModal({
  videos,
  activeIndex,
  onChangeIndex,
  onClose,
}: VideoLightboxModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const [isMuted, setIsMuted] = useState(true);

  const isOpen = activeIndex !== null && videos[activeIndex] !== undefined;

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
    if (activeIndex === null || videos.length === 0) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        onChangeIndex(getNextTabIndex(activeIndex, videos.length, 'next'));
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onChangeIndex(getNextTabIndex(activeIndex, videos.length, 'prev'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, videos.length, onChangeIndex, onClose]);

  useEffect(() => {
    const el = videoRef.current;
    if (!isOpen || !el) return;
    el.muted = isMuted;
  }, [activeIndex, isMuted, isOpen]);

  if (!isOpen || activeIndex === null) return null;

  const video = videos[activeIndex];
  const hasMultiple = videos.length > 1;
  const isVertical = video.orientation === 'vertical';

  const goPrev = () => {
    onChangeIndex(getNextTabIndex(activeIndex, videos.length, 'prev'));
  };

  const goNext = () => {
    onChangeIndex(getNextTabIndex(activeIndex, videos.length, 'next'));
  };

  const handleToggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (videoRef.current) {
      videoRef.current.muted = next;
    }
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
      aria-label={`Video ${activeIndex + 1} of ${videos.length}: ${video.title}`}
      data-testid="video-lightbox"
      className="fixed inset-0 z-50 flex flex-col justify-between bg-black/96 backdrop-blur-md text-white p-3 sm:p-6"
      onClick={onClose}
    >
      {/* Top Bar */}
      <div
        className="flex items-center justify-between gap-3 max-w-6xl w-full mx-auto z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-[var(--brand-primary)] text-white text-[10px] font-bold uppercase tracking-wider">
              {video.durationLabel}
            </span>
            <p className="font-mono tabular-nums text-xs font-semibold text-[var(--brand-gold-light)]">
              {String(activeIndex + 1).padStart(2, '0')} / {String(videos.length).padStart(2, '0')}
            </p>
          </div>
          <p className="mt-0.5 text-sm sm:text-base font-semibold text-white truncate">
            {video.title}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleToggleMute}
            aria-label={isMuted ? 'Unmute video sound' : 'Mute video sound'}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3 rounded-full bg-white/10 hover:bg-[var(--brand-primary)] text-white border border-white/25 text-xs font-semibold transition-colors cursor-pointer"
          >
            {isMuted ? (
              <>
                <VolumeX className="w-4 h-4 text-[var(--brand-gold-light)]" aria-hidden="true" />
                <span className="hidden sm:inline">Muted</span>
              </>
            ) : (
              <>
                <Volume2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span className="hidden sm:inline">Sound On</span>
              </>
            )}
          </button>

          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            data-testid="video-lightbox-close"
            aria-label="Close video player"
            className="inline-flex items-center justify-center w-11 h-11 rounded-full bg-white/10 hover:bg-[var(--brand-primary)] text-white border border-[var(--brand-gold)]/45 transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Responsive Orientation-Aware Video Player Stage (Never Autoplays with Sound) */}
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
            aria-label="Previous video"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--chrome-dark)]/85 hover:bg-[var(--brand-primary)] text-white border border-[var(--brand-gold)]/55 shadow-lg transition-colors duration-200 cursor-pointer mr-3 shrink-0"
          >
            <ChevronLeft className="w-6 h-6" aria-hidden="true" />
          </button>
        )}

        <div
          className={`relative overflow-hidden rounded-2xl border border-white/20 bg-black shadow-2xl flex items-center justify-center ${
            isVertical
              ? 'h-full max-h-[74dvh] aspect-[9/16] max-w-full'
              : 'w-full max-w-4xl aspect-video max-h-[74dvh]'
          }`}
        >
          <video
            key={video.id}
            ref={videoRef}
            src={video.mp4Src}
            poster={video.posterSrc}
            controls
            autoPlay
            muted={isMuted}
            playsInline
            preload="metadata"
            aria-label={video.title}
            className="w-full h-full object-contain bg-black"
          />
        </div>

        {hasMultiple && (
          <button
            type="button"
            onClick={goNext}
            aria-label="Next video"
            className="hidden sm:inline-flex items-center justify-center w-12 h-12 rounded-full bg-[var(--chrome-dark)]/85 hover:bg-[var(--brand-primary)] text-white border border-[var(--brand-gold)]/55 shadow-lg transition-colors duration-200 cursor-pointer ml-3 shrink-0"
          >
            <ChevronRight className="w-6 h-6" aria-hidden="true" />
          </button>
        )}
      </div>

      {/* Bottom Caption & Mobile Video Controls */}
      <div
        className="max-w-3xl w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 z-10"
        onClick={(e) => e.stopPropagation()}
      >
        <p className="text-xs sm:text-sm text-white/85 text-center sm:text-left">
          {video.caption}
        </p>

        {hasMultiple && (
          <div className="flex sm:hidden items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={goPrev}
              aria-label="Previous video"
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-5 rounded-full bg-white/10 hover:bg-[var(--brand-primary)] text-white text-sm font-semibold border border-[var(--brand-gold)]/45 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              <span>Prev</span>
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="Next video"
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

