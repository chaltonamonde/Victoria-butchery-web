import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Expand,
  Film,
  Images,
  Play,
  ShieldCheck,
  Truck,
  UtensilsCrossed,
} from 'lucide-react';
import {
  ABOUT_SECTION_CONTENT,
  type AboutHighlightIcon,
} from '../data/aboutContent';
import {
  getFeaturedHighlights,
  type AboutSectionTab,
} from '../data/galleryMedia';
import { AboutLightboxModal } from './AboutLightboxModal';
import { BrandEmblem } from './BrandEmblem';

interface AboutSectionProps {
  onOpenCatalogue: () => void;
}

const HIGHLIGHT_ICONS: Record<AboutHighlightIcon, typeof UtensilsCrossed> = {
  cuts: UtensilsCrossed,
  hygiene: ShieldCheck,
  delivery: Truck,
};

export function AboutSection({ onOpenCatalogue }: AboutSectionProps) {
  const { eyebrow, heading, intro, highlights, gallery, videos } = ABOUT_SECTION_CONTENT;

  const [activeTab, setActiveTab] = useState<AboutSectionTab>('photos');
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeVideoIndex, setActiveVideoIndex] = useState(0);
  const [playingVideoId, setPlayingVideoId] = useState<string | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const activeVideoRef = useRef<HTMLVideoElement | null>(null);

  const highlightPhotos = useMemo(() => getFeaturedHighlights(5), []);
  const activeVideo = videos[activeVideoIndex] ?? videos[0];
  const isActiveVideoVertical = activeVideo?.orientation === 'vertical';
  const isVideoPlayingNow = Boolean(activeVideo && playingVideoId === activeVideo.id);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const handleSwitchSectionTab = (nextTab: AboutSectionTab) => {
    if (nextTab === 'photos' && activeVideoRef.current) {
      activeVideoRef.current.pause();
    }
    if (nextTab === 'photos') {
      setPlayingVideoId(null);
    }
    setActiveTab(nextTab);
  };

  const handlePlayVideoInline = (index: number) => {
    const target = videos[index];
    if (!target) return;

    if (activeVideoRef.current && playingVideoId && playingVideoId !== target.id) {
      activeVideoRef.current.pause();
    }

    setActiveVideoIndex(index);
    setPlayingVideoId(target.id);
  };

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-16 md:scroll-mt-20 relative overflow-x-clip vb-dark-stage text-[var(--brand-cream)]"
    >
      <div aria-hidden="true" className="vb-gold-hairline" />

      <div className="relative z-10 w-full site-container py-6 sm:py-10 lg:py-14 space-y-4 sm:space-y-6">
        {/* Compact Header + Intro */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-5">
          <div className="max-w-2xl">
            <div className="flex items-center gap-3">
              <BrandEmblem variant="compact" lazy shimmer />
              <div>
                <div className="flex items-center gap-2">
                  <span className="h-px w-5 bg-[var(--brand-gold)]" aria-hidden="true" />
                  <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--brand-gold-light)]">
                    {eyebrow}
                  </p>
                </div>
                <h2
                  id="about-heading"
                  className="mt-0.5 font-display fluid-section-title font-bold text-white tracking-tight"
                >
                  {heading}
                </h2>
              </div>
            </div>

            <div className="mt-2 flex items-end justify-between gap-2 sm:block">
              <p
                className={`text-sm sm:text-[15px] text-[var(--brand-cream)]/84 leading-relaxed ${
                  storyExpanded ? '' : 'line-clamp-2 sm:line-clamp-none'
                }`}
              >
                {intro}
              </p>
              <button
                type="button"
                onClick={() => setStoryExpanded((prev) => !prev)}
                aria-expanded={storyExpanded}
                className="sm:hidden min-h-[44px] px-2 text-xs font-bold text-[var(--brand-gold-light)] inline-flex items-center gap-1 shrink-0 cursor-pointer"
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

          {/* Primary Top Tabs: Photos & Videos (One Tap Away) */}
          <div
            role="tablist"
            aria-label="Gallery views"
            data-testid="about-media-tabs"
            className="grid grid-cols-2 sm:inline-flex gap-1.5 p-1 rounded-2xl bg-white/[0.06] border border-white/15 shrink-0"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'photos'}
              data-testid="gallery-tab-photos"
              onClick={() => handleSwitchSectionTab('photos')}
              className={`min-h-[44px] sm:min-h-[40px] px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
                activeTab === 'photos'
                  ? 'bg-[var(--brand-primary)] text-white shadow-sm'
                  : 'text-[var(--brand-cream)]/80 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <Images className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Photos</span>
              <span
                className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] ${
                  activeTab === 'photos' ? 'bg-black/25 text-white' : 'bg-white/10 text-white/75'
                }`}
              >
                {gallery.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'videos'}
              data-testid="gallery-tab-videos"
              onClick={() => handleSwitchSectionTab('videos')}
              className={`min-h-[44px] sm:min-h-[40px] px-4 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer ${
                activeTab === 'videos'
                  ? 'bg-[var(--brand-primary)] text-white shadow-sm'
                  : 'text-[var(--brand-cream)]/80 hover:text-white hover:bg-white/[0.06]'
              }`}
            >
              <Film className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Videos</span>
              <span
                className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] ${
                  activeTab === 'videos' ? 'bg-black/25 text-white' : 'bg-white/10 text-white/75'
                }`}
              >
                {videos.length}
              </span>
            </button>
          </div>
        </div>

        {/* TAB 1: PHOTOS — 5-Highlight Creative Collage (1 Large + 4 Small) + Catalogue CTA */}
        {activeTab === 'photos' && (
          <div className="space-y-4 animate-in fade-in duration-300" data-testid="photos-collage-view">
            <div
              data-testid="about-highlights-collage"
              className="grid grid-cols-2 sm:grid-cols-4 sm:grid-rows-2 gap-2.5 sm:gap-3.5"
            >
              {highlightPhotos.map((photo, idx) => {
                const isLead = idx === 0;
                const hasFailed = Boolean(failedImages[photo.id]);
                const slotClass = isLead
                  ? 'col-span-2 aspect-[16/10] sm:aspect-auto sm:col-span-2 sm:row-span-2 sm:h-full sm:min-h-[290px] lg:min-h-[360px]'
                  : 'col-span-1 aspect-[4/3] sm:h-full';

                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setLightboxIndex(idx)}
                    data-testid={`about-gallery-item-${photo.id}`}
                    aria-label={`Open photo full screen: ${photo.caption}`}
                    className={`group relative overflow-hidden rounded-xl sm:rounded-2xl border border-white/15 hover:border-[var(--brand-gold-light)] bg-[#100D0E] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] transition-all duration-300 ${slotClass}`}
                  >
                    {hasFailed ? (
                      <div className="w-full h-full flex flex-col items-center justify-center p-3 bg-white/[0.04] text-white/75">
                        <UtensilsCrossed className="w-6 h-6 text-[var(--brand-gold-light)] mb-1.5" aria-hidden="true" />
                        <span className="text-xs font-semibold text-center">{photo.caption}</span>
                      </div>
                    ) : (
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        width={photo.width}
                        height={photo.height}
                        loading={isLead ? 'eager' : 'lazy'}
                        decoding="async"
                        onError={() => markImageFailed(photo.id)}
                        className={`w-full h-full object-cover ${photo.objectPositionClass} transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transform-none`}
                      />
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-200"
                    />

                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-xs border border-white/20 text-[10px] font-bold uppercase tracking-wider text-white">
                        {photo.category === 'products' ? 'Product' : 'Our Shop'}
                      </span>
                      {isLead && (
                        <span className="px-2 py-0.5 rounded-full bg-[var(--brand-primary)] text-[10px] font-bold uppercase tracking-wider text-white">
                          Featured
                        </span>
                      )}
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-4 flex items-end justify-between gap-2">
                      <p
                        className={`${
                          isLead ? 'text-sm sm:text-lg font-bold' : 'text-xs sm:text-sm font-semibold'
                        } text-white truncate`}
                      >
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

            {/* Full Catalogue CTA */}
            <div className="flex justify-center pt-0.5">
              <button
                type="button"
                onClick={onOpenCatalogue}
                data-testid="view-full-catalogue-btn"
                className="vb-btn-primary w-full sm:w-auto min-h-[48px] px-7 py-3 text-sm cursor-pointer shadow-lg"
              >
                <Images className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>View full catalogue ({gallery.length} photos)</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>
        )}

        {/* TAB 2: VIDEOS — Inline Immediate-Play Walkthrough (With Sound) + Sideways Swipe Row */}
        {activeTab === 'videos' && activeVideo && (
          <div className="space-y-4 animate-in fade-in duration-300" data-testid="gallery-video-section">
            {/* Featured Video Stage — Same Frame Size Before/After Tap (No Page Jump), Respects Orientation */}
            <div
              data-testid="featured-video-card"
              className="vb-dark-glass-card rounded-2xl sm:rounded-3xl border border-[var(--brand-gold)]/45 p-3 sm:p-5"
            >
              <div
                className={`grid gap-4 sm:gap-6 items-center ${
                  isActiveVideoVertical ? 'grid-cols-1 md:grid-cols-12' : 'grid-cols-1'
                }`}
              >
                <div
                  className={
                    isActiveVideoVertical
                      ? 'md:col-span-5 flex justify-center'
                      : 'w-full flex justify-center'
                  }
                >
                  <div
                    className={`relative overflow-hidden rounded-2xl bg-black border border-white/20 shadow-2xl ${
                      isActiveVideoVertical
                        ? 'aspect-[9/16] h-[52svh] max-h-[410px] sm:h-[430px] sm:max-h-[440px] w-auto max-w-full'
                        : 'aspect-video w-full max-w-3xl max-h-[52svh] sm:max-h-[420px]'
                    }`}
                  >
                    {isVideoPlayingNow ? (
                      <video
                        key={activeVideo.id}
                        ref={activeVideoRef}
                        src={activeVideo.mp4Src}
                        poster={activeVideo.posterSrc}
                        controls
                        autoPlay
                        playsInline
                        muted={false}
                        preload="auto"
                        aria-label={activeVideo.title}
                        onEnded={() => setPlayingVideoId(null)}
                        className="w-full h-full object-contain bg-black"
                      />
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePlayVideoInline(activeVideoIndex)}
                        data-testid="featured-video-play-btn"
                        aria-label={`Play walkthrough video with sound: ${activeVideo.title}`}
                        className="group relative w-full h-full block cursor-pointer"
                      >
                        <img
                          src={activeVideo.posterSrc}
                          alt={activeVideo.title}
                          width={activeVideo.width}
                          height={activeVideo.height}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/30"
                        />
                        <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-black/70 border border-[var(--brand-gold)]/45 text-[10px] font-bold uppercase tracking-wider text-[var(--brand-gold-light)]">
                            Featured
                          </span>
                          <span className="px-2 py-0.5 rounded-full bg-black/70 font-mono text-[11px] font-semibold text-white">
                            {activeVideo.durationLabel}
                          </span>
                        </div>
                        <span className="absolute inset-0 flex items-center justify-center">
                          <span className="w-16 h-16 rounded-full bg-[var(--brand-primary)]/95 group-hover:bg-[var(--brand-primary)] text-white border border-white/60 shadow-2xl inline-flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                            <Play className="w-7 h-7 fill-white translate-x-0.5" aria-hidden="true" />
                          </span>
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Video Title & Info */}
                <div
                  className={`${
                    isActiveVideoVertical ? 'md:col-span-7' : ''
                  } space-y-2 sm:space-y-3 text-center md:text-left`}
                >
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--brand-primary)]/20 border border-[var(--brand-gold)]/35 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--brand-gold-light)]">
                    <span>{isVideoPlayingNow ? 'Now Playing' : 'Shop Walkthrough'}</span>
                    <span>•</span>
                    <span>{activeVideo.durationLabel}</span>
                    <span>•</span>
                    <span>{isActiveVideoVertical ? 'Vertical Video' : 'Landscape Video'}</span>
                  </div>

                  <h3 className="font-display text-lg sm:text-2xl lg:text-3xl font-bold text-white leading-tight">
                    {activeVideo.title}
                  </h3>

                  <p className="text-sm sm:text-base text-[var(--brand-cream)]/82 leading-relaxed max-w-xl mx-auto md:mx-0">
                    {activeVideo.caption}
                  </p>

                  <div className="pt-1 flex justify-center md:justify-start min-h-[44px]">
                    {isVideoPlayingNow ? (
                      <button
                        type="button"
                        onClick={() => {
                          activeVideoRef.current?.pause();
                          setPlayingVideoId(null);
                        }}
                        className="inline-flex items-center gap-2 min-h-[44px] px-5 py-2 rounded-full bg-white/10 hover:bg-[var(--brand-primary)] border border-white/25 text-sm font-semibold text-white cursor-pointer transition-colors"
                      >
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
                        <span>Playing · Stop Video</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handlePlayVideoInline(activeVideoIndex)}
                        className="vb-btn-primary min-h-[44px] px-5 py-2 text-sm cursor-pointer"
                      >
                        <Play className="w-4 h-4 fill-white" aria-hidden="true" />
                        <span>Play Video Now</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Sideways Swipe Row of Video Cards (Thumbnail Keeps Orientation Shape) */}
            <div
              data-testid="video-swipe-row"
              className="flex overflow-x-auto snap-x snap-mandatory gap-2.5 sm:gap-3.5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {videos.map((vid, idx) => {
                const isSelected = idx === activeVideoIndex;
                const isThisPlaying = playingVideoId === vid.id;
                const isVertical = vid.orientation === 'vertical';

                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => handlePlayVideoInline(idx)}
                    data-testid={`gallery-video-card-${vid.id}`}
                    aria-label={`Play video: ${vid.title}`}
                    className={`group shrink-0 snap-start rounded-2xl overflow-hidden bg-[#100D0E] text-left cursor-pointer border transition-all duration-200 ${
                      isVertical ? 'w-[126px] sm:w-[146px]' : 'w-[220px] sm:w-[260px]'
                    } ${
                      isSelected
                        ? 'border-[var(--brand-gold-light)] shadow-[0_0_16px_-6px_rgba(200,16,46,0.8)]'
                        : 'border-white/15 hover:border-[var(--brand-gold)]/70'
                    }`}
                  >
                    <div
                      className={`relative w-full overflow-hidden bg-black ${
                        isVertical ? 'aspect-[9/16]' : 'aspect-video'
                      }`}
                    >
                      <img
                        src={vid.posterSrc}
                        alt={vid.title}
                        width={vid.width}
                        height={vid.height}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                      />
                      <div
                        aria-hidden="true"
                        className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/15 to-black/25"
                      />
                      <span className="absolute top-2 left-2 px-1.5 py-0.5 rounded-full bg-black/70 font-mono text-[10px] font-semibold text-white">
                        {vid.durationLabel}
                      </span>
                      {isThisPlaying && (
                        <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-emerald-500 text-black text-[9px] font-bold uppercase tracking-wider">
                          Playing
                        </span>
                      )}
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-11 h-11 rounded-full bg-[var(--brand-primary)]/92 group-hover:bg-[var(--brand-primary)] text-white border border-white/60 inline-flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                          <Play className="w-4 h-4 fill-white translate-x-0.5" aria-hidden="true" />
                        </span>
                      </span>
                      <div className="absolute inset-x-0 bottom-0 p-2">
                        <p className="text-xs font-semibold text-white line-clamp-2 leading-tight">
                          {vid.title}
                        </p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Compact Bottom Craft Pillars Strip (Tablet & Desktop, Keeps Mobile <= 2 Screens) */}
        <div className="hidden sm:grid sm:grid-cols-3 gap-3 pt-1">
          {highlights.map((item) => {
            const Icon = HIGHLIGHT_ICONS[item.icon];
            return (
              <div
                key={item.id}
                className="vb-dark-glass-card rounded-2xl p-3.5 flex items-start gap-3"
              >
                <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[var(--brand-primary)]/50 border border-[var(--brand-gold)]/35 text-[var(--brand-gold-light)] shrink-0">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-white leading-snug">{item.title}</h3>
                  <p className="mt-0.5 text-xs text-[var(--brand-cream)]/78 leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div aria-hidden="true" className="vb-gold-hairline" />

      {/* Full-Screen Uncropped Photo Lightbox */}
      <AboutLightboxModal
        photos={highlightPhotos}
        activeIndex={lightboxIndex}
        onChangeIndex={setLightboxIndex}
        onClose={() => setLightboxIndex(null)}
      />
    </section>
  );
}
