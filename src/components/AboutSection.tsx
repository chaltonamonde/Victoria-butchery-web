import { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Expand,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  Truck,
  UtensilsCrossed,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  ABOUT_SECTION_CONTENT,
  extractYouTubeVideoId,
  type AboutHighlightIcon,
} from '../data/aboutContent';
import { getNextTabIndex } from '../lib/butcheryLogic';
import { AboutLightboxModal } from './AboutLightboxModal';
import { BrandEmblem } from './BrandEmblem';
import { ScrollReveal } from './ScrollReveal';

const HIGHLIGHT_ICONS: Record<AboutHighlightIcon, typeof UtensilsCrossed> = {
  cuts: UtensilsCrossed,
  hygiene: ShieldCheck,
  delivery: Truck,
};

const PILLAR_SHORT_LABELS: Record<string, string> = {
  'fresh-cuts': 'Cuts',
  'clean-preparation': 'Hygiene',
  'reliable-delivery': 'Dispatch',
};

const GALLERY_SHORT_LABELS: Record<string, string> = {
  'shop-counters': 'Counters',
  'prep-room': 'Prep Room',
  'service-desk': 'Scales',
  'delivery-truck': 'Fleet',
};

function useIsDesktopBreakpoint(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mql = window.matchMedia('(min-width: 768px)');
    const onChange = () => setIsDesktop(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

export function AboutSection() {
  const { eyebrow, heading, intro, highlights, gallery, video } = ABOUT_SECTION_CONTENT;
  const isDesktop = useIsDesktopBreakpoint();

  const [mobileSpotlightIndex, setMobileSpotlightIndex] = useState(0);
  const [activePillarIndex, setActivePillarIndex] = useState(0);
  const [pillarAutoCycle, setPillarAutoCycle] = useState(true);
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [isYoutubeActivated, setIsYoutubeActivated] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(true);
  const [userPaused, setUserPaused] = useState(false);
  const [isInView, setIsInView] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const videoWrapperRef = useRef<HTMLDivElement | null>(null);
  const videoElRef = useRef<HTMLVideoElement | null>(null);
  const youtubeIframeRef = useRef<HTMLIFrameElement | null>(null);

  const youtubeVideoId = extractYouTubeVideoId(video.youtubeUrl);

  // Ambient auto-play when scrolled into view, auto-pause when scrolled away
  useEffect(() => {
    const container = videoWrapperRef.current;
    if (!container || typeof IntersectionObserver === 'undefined') return;

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        setIsInView(entry.isIntersecting);

        if (entry.isIntersecting) {
          if (!youtubeVideoId && videoElRef.current && !prefersReduced && !userPaused) {
            videoElRef.current
              .play()
              .then(() => setIsPlaying(true))
              .catch(() => {
                // Autoplay blocked by browser policy; user can tap Play
              });
          }
        } else {
          if (videoElRef.current && !videoElRef.current.paused) {
            videoElRef.current.pause();
            setIsPlaying(false);
          }
          if (youtubeVideoId && isYoutubeActivated && youtubeIframeRef.current?.contentWindow) {
            youtubeIframeRef.current.contentWindow.postMessage(
              JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
              '*'
            );
          }
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(container);
    return () => observer.disconnect();
  }, [isDesktop, isYoutubeActivated, userPaused, youtubeVideoId]);

  // Subtle live gallery spotlight & craft pillar cycle on mobile when in viewport
  useEffect(() => {
    if (isDesktop || !isInView || lightboxIndex !== null) return;
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) return;

    const photoTimer = window.setInterval(() => {
      setMobileSpotlightIndex((prev) => getNextTabIndex(prev, gallery.length, 'next'));
    }, 3500);

    return () => window.clearInterval(photoTimer);
  }, [gallery.length, isDesktop, isInView, lightboxIndex]);

  useEffect(() => {
    if (isDesktop || !isInView || !pillarAutoCycle || highlights.length <= 1) return;
    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (prefersReduced) return;

    const pillarTimer = window.setInterval(() => {
      setActivePillarIndex((prev) => getNextTabIndex(prev, highlights.length, 'next'));
    }, 4500);

    return () => window.clearInterval(pillarTimer);
  }, [highlights.length, isDesktop, isInView, pillarAutoCycle]);

  const toggleLocalPlay = () => {
    const el = videoElRef.current;
    if (!el) return;
    if (el.paused) {
      setUserPaused(false);
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    } else {
      setUserPaused(true);
      el.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const el = videoElRef.current;
    if (!el) return;
    const nextMuted = !isMuted;
    el.muted = nextMuted;
    setIsMuted(nextMuted);
    if (!nextMuted && el.paused) {
      setUserPaused(false);
      el.play()
        .then(() => setIsPlaying(true))
        .catch(() => {});
    }
  };

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const renderVideoPlayer = (compactMobile: boolean) => (
    <div
      ref={videoWrapperRef}
      data-testid="about-video-frame"
      className={`relative w-full overflow-hidden bg-[#100C0D] ${
        compactMobile
          ? 'aspect-[16/9] max-h-[184px] rounded-xl'
          : 'aspect-[3/4] rounded-2xl'
      }`}
    >
      {youtubeVideoId ? (
        isYoutubeActivated ? (
          <iframe
            ref={youtubeIframeRef}
            src={`https://www.youtube.com/embed/${youtubeVideoId}?autoplay=1&rel=0&enablejsapi=1`}
            title={video.title}
            loading="lazy"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            className="w-full h-full border-0"
          />
        ) : (
          <>
            <img
              src={video.posterSrc}
              alt={video.posterAlt}
              width={video.posterWidth}
              height={video.posterHeight}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-center animate-ken-burns motion-reduce:animate-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/15"
            />
            <button
              type="button"
              onClick={() => setIsYoutubeActivated(true)}
              data-testid="about-video-play-button"
              aria-label={`Play video: ${video.title}`}
              className="absolute inset-0 w-full h-full flex flex-col items-center justify-center gap-3 cursor-pointer group"
            >
              <span className="w-16 h-16 rounded-full bg-[var(--brand-primary)] group-hover:bg-[var(--brand-primary-hover)] text-white border border-[var(--brand-gold)]/75 flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                <Play className="w-7 h-7 fill-white translate-x-0.5" aria-hidden="true" />
              </span>
            </button>
          </>
        )
      ) : (
        <>
          <video
            ref={videoElRef}
            src={video.mp4Src}
            poster={video.posterSrc}
            autoPlay={!userPaused}
            muted={isMuted}
            loop
            playsInline
            preload="metadata"
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            onClick={toggleLocalPlay}
            aria-label={video.title}
            className="w-full h-full object-cover bg-[#100C0D] cursor-pointer"
          />

          {/* Subtle Top & Bottom Cinema Overlays */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-transparent to-black/45"
          />

          {/* Top Live Walkthrough Badge + Mute / Play Controls */}
          <div className="absolute top-2.5 inset-x-2.5 sm:top-3 sm:inset-x-3 flex items-center justify-between gap-2 z-10">
            <span className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-md border border-[var(--brand-gold)]/45 text-[10px] font-bold uppercase tracking-[0.16em] text-[var(--brand-gold-light)]">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  isPlaying ? 'bg-emerald-400 animate-pulse' : 'bg-[var(--brand-gold)]'
                }`}
                aria-hidden="true"
              />
              <span>{isPlaying ? 'Live Tour' : 'Shop Walkthrough'}</span>
              {isPlaying && (
                <span className="inline-flex items-end gap-[2px] h-2.5" aria-hidden="true">
                  <span className="w-[2px] h-full rounded-full bg-emerald-400 origin-bottom animate-vb-eq-1" />
                  <span className="w-[2px] h-full rounded-full bg-emerald-300 origin-bottom animate-vb-eq-2" />
                  <span className="w-[2px] h-full rounded-full bg-emerald-400 origin-bottom animate-vb-eq-3" />
                </span>
              )}
            </span>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={toggleMute}
                aria-label={isMuted ? 'Unmute walkthrough video' : 'Mute walkthrough video'}
                className="w-11 h-11 md:w-8 md:h-8 rounded-full bg-black/65 hover:bg-[var(--brand-primary)] backdrop-blur-md border border-white/25 hover:border-[var(--brand-gold-light)] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                {isMuted ? (
                  <VolumeX className="w-4 h-4 md:w-3.5 md:h-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4 md:w-3.5 md:h-3.5 text-[var(--brand-gold-light)]" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={toggleLocalPlay}
                data-testid="about-video-play-button"
                aria-label={isPlaying ? 'Pause walkthrough video' : 'Play walkthrough video'}
                className="w-11 h-11 md:w-8 md:h-8 rounded-full bg-black/65 hover:bg-[var(--brand-primary)] backdrop-blur-md border border-white/25 hover:border-[var(--brand-gold-light)] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                {isPlaying ? (
                  <Pause className="w-4 h-4 md:w-3.5 md:h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4 md:w-3.5 md:h-3.5 fill-white translate-x-0.25" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* Center Play Prompt Only When Paused */}
          {!isPlaying && (
            <button
              type="button"
              onClick={toggleLocalPlay}
              aria-label={`Play video: ${video.title}`}
              className="absolute inset-0 flex items-center justify-center cursor-pointer group"
            >
              <span className="w-14 h-14 md:w-15 md:h-15 rounded-full bg-[var(--brand-primary)]/90 group-hover:bg-[var(--brand-primary)] text-white border border-[var(--brand-gold-light)] shadow-xl flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                <Play className="w-6 h-6 fill-white translate-x-0.5" aria-hidden="true" />
              </span>
            </button>
          )}

          {/* Bottom Caption */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 md:p-4">
            <p className="text-sm font-bold text-white leading-snug">
              {video.title}
            </p>
            {!compactMobile && (
              <p className="mt-0.5 text-xs text-[var(--brand-cream)]/82 leading-snug line-clamp-2">
                {video.caption}
              </p>
            )}
          </div>
        </>
      )}
    </div>
  );

  const renderPhotoCard = (
    photoIndex: number,
    containerClassName: string,
    badgeLabel?: string
  ) => {
    const photo = gallery[photoIndex];
    if (!photo) return null;
    const hasFailed = Boolean(failedImages[photo.id]);

    return (
      <button
        key={photo.id}
        type="button"
        onClick={() => setLightboxIndex(photoIndex)}
        data-testid={`about-gallery-item-${photo.id}`}
        aria-label={`Open larger view: ${photo.caption}`}
        className={`group relative overflow-hidden rounded-2xl border border-[var(--brand-gold)]/28 hover:border-[var(--brand-gold-light)] bg-[#120E0F] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] transition-all duration-300 ${containerClassName}`}
      >
        {hasFailed ? (
          <div className="w-full h-full flex flex-col items-center justify-center p-4 bg-white/[0.04] text-[var(--brand-cream)]/75">
            <UtensilsCrossed className="w-7 h-7 text-[var(--brand-gold-light)] mb-2" aria-hidden="true" />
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
            referrerPolicy="no-referrer"
            onError={() => markImageFailed(photo.id)}
            className={`w-full h-full object-cover ${photo.objectPositionClass} transition-transform duration-700 ease-out group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:transform-none`}
          />
        )}

        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/22 to-transparent opacity-85 group-hover:opacity-95 transition-opacity duration-200"
        />

        <div className="absolute top-3 left-3">
          <span className="px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-xs border border-[var(--brand-gold)]/35 font-mono tabular-nums text-[10px] font-bold text-[var(--brand-gold-light)]">
            0{photoIndex + 1}
          </span>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex items-end justify-between gap-2">
          <div className="min-w-0">
            {badgeLabel && (
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--brand-gold-light)] mb-0.5">
                {badgeLabel}
              </p>
            )}
            <p className="text-xs sm:text-sm font-semibold text-white truncate">
              {photo.caption}
            </p>
          </div>
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-full bg-black/60 border border-[var(--brand-gold)]/55 text-white inline-flex items-center justify-center shrink-0 group-hover:bg-[var(--brand-primary)] group-hover:border-[var(--brand-gold-light)] transition-colors duration-200"
          >
            <Expand className="w-3.5 h-3.5" />
          </span>
        </div>
      </button>
    );
  };

  const activePillar = highlights[activePillarIndex] ?? highlights[0];
  const ActivePillarIcon = activePillar ? HIGHLIGHT_ICONS[activePillar.icon] : UtensilsCrossed;

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-16 md:scroll-mt-20 relative overflow-x-clip vb-dark-stage text-[var(--brand-cream)]"
    >
      {/* Top Animated Gold Hairline Divider */}
      <div aria-hidden="true" className="vb-gold-hairline" />

      {!isDesktop ? (
        /* Mobile One-Screen Studio Showcase (< 768px) */
        <div className="relative z-10 w-full site-container min-h-[calc(100svh-var(--header-h,60px))] flex flex-col justify-between py-2.5 sm:py-3.5 gap-2">
          {/* 1. Compact Luxury Brand Header + Expandable Story */}
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <BrandEmblem variant="compact" lazy shimmer />
                <div className="flex items-center gap-1.5 min-w-0">
                  <span
                    className="w-1.5 h-1.5 rounded-full bg-[var(--brand-gold-light)] animate-pulse shrink-0"
                    aria-hidden="true"
                  />
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--brand-gold-light)] truncate">
                    {eyebrow}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setLightboxIndex(mobileSpotlightIndex)}
                aria-label="Inspect full facility photo gallery"
                className="min-h-[44px] px-3 rounded-full bg-white/8 hover:bg-[var(--brand-primary)] border border-[var(--brand-gold)]/45 text-xs font-semibold text-white inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors"
              >
                <Expand className="w-3.5 h-3.5 text-[var(--brand-gold-light)]" aria-hidden="true" />
                <span>Gallery ({gallery.length})</span>
              </button>
            </div>

            <h2
              id="about-heading"
              className="font-display text-[1.4rem] sm:text-2xl font-bold text-white leading-[1.14] tracking-tight"
            >
              {heading}
            </h2>

            <div className="flex items-end justify-between gap-2">
              <p
                className={`text-sm leading-[1.4] text-[var(--brand-cream)]/84 ${
                  storyExpanded ? '' : 'line-clamp-2'
                }`}
              >
                {intro}
              </p>
              <button
                type="button"
                onClick={() => setStoryExpanded((prev) => !prev)}
                aria-expanded={storyExpanded}
                className="min-h-[44px] px-2.5 rounded-lg text-xs font-bold text-[var(--brand-gold-light)] hover:text-white inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
              >
                <span>{storyExpanded ? 'Less' : 'More'}</span>
                {storyExpanded ? (
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>

          {/* 2. Unified Live Media Frame: Cinema Video + 4-Photo Animated Bento Strip */}
          <div
            data-testid="about-mobile-carousel"
            className="vb-dark-glass-card relative overflow-hidden rounded-2xl p-1.5 border border-[var(--brand-gold)]/50 shadow-[0_22px_50px_-20px_rgba(0,0,0,0.92)]"
          >
            {renderVideoPlayer(true)}

            {/* Docked 4-Frame Bento Strip (All Facility Photos Visible at a Glance) */}
            <div className="grid grid-cols-4 gap-1.5 pt-1.5">
              {gallery.map((photo, idx) => {
                const hasFailed = Boolean(failedImages[photo.id]);
                const isSpotlight = idx === mobileSpotlightIndex;
                const shortLabel = GALLERY_SHORT_LABELS[photo.id] ?? photo.caption;

                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => {
                      setMobileSpotlightIndex(idx);
                      setLightboxIndex(idx);
                    }}
                    data-testid={`about-gallery-item-${photo.id}`}
                    aria-label={`Inspect facility photo: ${photo.caption}`}
                    className={`group relative min-h-[64px] h-[68px] rounded-xl overflow-hidden text-left cursor-pointer transition-all duration-300 focus-visible:outline-2 focus-visible:outline-[var(--brand-gold-light)] ${
                      isSpotlight
                        ? 'border border-[var(--brand-gold-light)] shadow-[0_0_16px_-4px_rgba(200,16,46,0.75)]'
                        : 'border border-white/15 opacity-90 hover:opacity-100'
                    }`}
                  >
                    {hasFailed ? (
                      <div className="w-full h-full flex items-center justify-center bg-white/[0.05] text-[var(--brand-gold-light)]">
                        <UtensilsCrossed className="w-4 h-4" aria-hidden="true" />
                      </div>
                    ) : (
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        loading="lazy"
                        decoding="async"
                        referrerPolicy="no-referrer"
                        onError={() => markImageFailed(photo.id)}
                        className={`w-full h-full object-cover ${photo.objectPositionClass} transition-transform duration-1000 ease-out motion-reduce:transition-none motion-reduce:transform-none ${
                          isSpotlight ? 'scale-[1.09]' : 'scale-100 group-hover:scale-105'
                        }`}
                      />
                    )}

                    {/* Live Sweeping Sheen on Currently Highlighted Tile */}
                    {isSpotlight && (
                      <span
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-y-0 w-1/2 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-vb-sheen motion-reduce:animate-none"
                      />
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent"
                    />

                    <div className="absolute top-1 left-1">
                      <span
                        className={`px-1.5 py-0.5 rounded-full font-mono tabular-nums text-[9px] font-bold ${
                          isSpotlight
                            ? 'bg-[var(--brand-primary)] text-white'
                            : 'bg-black/60 text-[var(--brand-gold-light)]'
                        }`}
                      >
                        0{idx + 1}
                      </span>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-1.5">
                      <p className="text-[11px] font-bold text-white truncate leading-tight">
                        {shortLabel}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Live Auto-Cycling 3-Pillar Craft Deck */}
          {activePillar && (
            <div className="space-y-1.5">
              <div
                className="grid grid-cols-3 gap-1.5"
                role="tablist"
                aria-label="Our craft standards"
              >
                {highlights.map((item, idx) => {
                  const Icon = HIGHLIGHT_ICONS[item.icon];
                  const isActive = idx === activePillarIndex;
                  const shortLabel = PILLAR_SHORT_LABELS[item.id] ?? item.title;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => {
                        setPillarAutoCycle(false);
                        setActivePillarIndex(idx);
                      }}
                      className={`relative min-h-[44px] px-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 overflow-hidden cursor-pointer transition-colors ${
                        isActive
                          ? 'bg-[var(--brand-primary)]/28 border-[var(--brand-gold-light)] text-white'
                          : 'bg-white/[0.04] border-white/12 text-[var(--brand-cream)]/75 hover:text-white'
                      }`}
                    >
                      <Icon
                        className={`w-3.5 h-3.5 shrink-0 ${
                          isActive ? 'text-[var(--brand-gold-light)]' : 'text-white/60'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{shortLabel}</span>

                      {isActive && pillarAutoCycle && isInView && (
                        <span
                          key={`pillar-progress-${activePillarIndex}`}
                          aria-hidden="true"
                          className="absolute bottom-0 inset-x-0 h-[2px] bg-[var(--brand-gold-light)] origin-left motion-reduce:hidden"
                          style={{ animation: 'progressFill 4.5s linear forwards' }}
                        />
                      )}
                    </button>
                  );
                })}
              </div>

              <div
                key={activePillar.id}
                role="tabpanel"
                className="vb-dark-glass-card rounded-xl p-3 border border-[var(--brand-gold)]/28 serve-panel-crossfade"
              >
                <div className="flex items-start gap-2.5">
                  <span className="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-[var(--brand-primary)]/55 border border-[var(--brand-gold)]/40 text-[var(--brand-gold-light)] shrink-0">
                    <ActivePillarIcon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-white leading-snug">
                        {activePillar.title}
                      </h3>
                      <Sparkles
                        className="w-3.5 h-3.5 text-[var(--brand-gold-light)]/80 shrink-0"
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-0.5 text-sm text-[var(--brand-cream)]/82 leading-snug">
                      {activePillar.description}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Desktop & Tablet Editorial Showcase (>= 768px — preserved) */
        <div className="relative z-10 w-full site-container py-20 lg:py-24 space-y-14">
          {/* Top Split: Authentic Brand Story + Highlights on Left, Ambient Live Shop Video on Right */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-7 space-y-7">
              <ScrollReveal>
                <div>
                  <div className="flex items-center gap-4 mb-3">
                    <BrandEmblem variant="badge" lazy />
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="h-px w-6 bg-[var(--brand-gold)]" aria-hidden="true" />
                        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold-light)]">
                          {eyebrow}
                        </p>
                      </div>

                      <h2
                        id="about-heading"
                        className="font-display fluid-section-title font-bold text-white tracking-tight"
                      >
                        {heading}
                      </h2>
                    </div>
                  </div>

                  <p className="mt-4 text-base lg:text-[17px] text-[var(--brand-cream)]/84 leading-relaxed max-w-2xl">
                    {intro}
                  </p>
                </div>
              </ScrollReveal>

              {/* Three Craft Pillars */}
              <ScrollReveal>
                <div className="grid grid-cols-3 gap-4">
                  {highlights.map((item) => {
                    const Icon = HIGHLIGHT_ICONS[item.icon];
                    return (
                      <div
                        key={item.id}
                        className="vb-dark-glass-card rounded-2xl p-5 h-full flex flex-col gap-3 hover:border-[var(--brand-gold)]/55 transition-colors duration-200"
                      >
                        <span className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[var(--brand-primary)]/55 border border-[var(--brand-gold)]/35 text-[var(--brand-gold-light)] shrink-0">
                          <Icon className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <div>
                          <h3 className="text-base font-bold text-white leading-snug">
                            {item.title}
                          </h3>
                          <p className="mt-1 text-[13px] text-[var(--brand-cream)]/78 leading-relaxed">
                            {item.description}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </ScrollReveal>
            </div>

            {/* Ambient Auto-Playing Live Shop Video Window (3:4 Portrait Cinema Frame) */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <ScrollReveal delayMs={100} className="w-full max-w-[420px] lg:max-w-[410px]">
                <div className="vb-dark-glass-card rounded-3xl p-3 border border-[var(--brand-gold)]/55 shadow-[0_26px_60px_-22px_rgba(0,0,0,0.9)]">
                  {renderVideoPlayer(false)}
                </div>
              </ScrollReveal>
            </div>
          </div>

          {/* Bottom Bento Facility Mosaic */}
          <div>
            <div className="flex flex-wrap items-end justify-between gap-2 mb-5">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-[var(--brand-gold-light)]">
                  Our Shop &amp; Fleet
                </p>
                <h3 className="mt-1 font-display text-2xl font-bold text-white tracking-tight">
                  A Closer Look Inside
                </h3>
              </div>
              <p className="text-sm text-[var(--brand-cream)]/75">
                Tap any frame to inspect
              </p>
            </div>

            <div
              data-testid="about-desktop-gallery"
              className="grid grid-cols-12 gap-4 lg:gap-5 items-stretch"
            >
              <div className="col-span-6">
                {renderPhotoCard(0, 'w-full h-full min-h-[340px] lg:min-h-[420px] aspect-[4/3]', 'Shop Floor')}
              </div>

              <div className="col-span-6 grid grid-cols-2 grid-rows-2 gap-4 lg:gap-5">
                {renderPhotoCard(1, 'row-span-2 w-full h-full min-h-[340px] lg:min-h-[420px]', 'Hygiene')}
                {renderPhotoCard(2, 'w-full h-full aspect-[4/3]', 'Precision')}
                {renderPhotoCard(3, 'w-full h-full aspect-[4/3]', 'Logistics')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Animated Gold Hairline Divider */}
      <div aria-hidden="true" className="vb-gold-hairline" />

      {/* Fullscreen Accessible Lightbox */}
      <AboutLightboxModal
        photos={gallery}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </section>
  );
}
