import { useMemo, useState } from 'react';
import {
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
import type { GalleryFilterTab } from '../data/galleryMedia';
import { AboutLightboxModal } from './AboutLightboxModal';
import { BrandEmblem } from './BrandEmblem';
import { ScrollReveal } from './ScrollReveal';
import { VideoLightboxModal } from './VideoLightboxModal';

const HIGHLIGHT_ICONS: Record<AboutHighlightIcon, typeof UtensilsCrossed> = {
  cuts: UtensilsCrossed,
  hygiene: ShieldCheck,
  delivery: Truck,
};

const MOBILE_INITIAL_PHOTO_LIMIT = 6;

export function AboutSection() {
  const { eyebrow, heading, intro, highlights, gallery, videos } = ABOUT_SECTION_CONTENT;

  const [activeTab, setActiveTab] = useState<GalleryFilterTab>('all');
  const [showAllMobilePhotos, setShowAllMobilePhotos] = useState(false);
  const [storyExpanded, setStoryExpanded] = useState(false);
  const [activePillarIndex, setActivePillarIndex] = useState(0);
  const [featuredVideoIndex, setFeaturedVideoIndex] = useState(0);
  const [photoLightboxIndex, setPhotoLightboxIndex] = useState<number | null>(null);
  const [videoLightboxIndex, setVideoLightboxIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const productCount = useMemo(
    () => gallery.filter((p) => p.category === 'products').length,
    [gallery]
  );
  const shopCount = useMemo(
    () => gallery.filter((p) => p.category === 'shop').length,
    [gallery]
  );

  const filteredPhotos = useMemo(() => {
    if (activeTab === 'products') return gallery.filter((p) => p.category === 'products');
    if (activeTab === 'shop') return gallery.filter((p) => p.category === 'shop');
    if (activeTab === 'videos') return [];
    return gallery;
  }, [activeTab, gallery]);

  const showPhotoGrid = activeTab !== 'videos' && filteredPhotos.length > 0;
  const showVideoSection = activeTab === 'all' || activeTab === 'videos';

  const featuredVideo = videos[featuredVideoIndex] ?? videos[0];
  const isFeaturedVertical = featuredVideo?.orientation === 'vertical';

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const filterTabs: { id: GalleryFilterTab; label: string; count: number }[] = [
    { id: 'all', label: 'All Media', count: gallery.length + videos.length },
    { id: 'products', label: 'Products', count: productCount },
    { id: 'shop', label: 'Our Shop', count: shopCount },
    { id: 'videos', label: 'Videos', count: videos.length },
  ];

  const activePillar = highlights[activePillarIndex] ?? highlights[0];
  const ActivePillarIcon = activePillar ? HIGHLIGHT_ICONS[activePillar.icon] : UtensilsCrossed;

  const handleTabChange = (tab: GalleryFilterTab) => {
    setActiveTab(tab);
    setShowAllMobilePhotos(false);
  };

  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="scroll-mt-16 md:scroll-mt-20 relative overflow-x-clip vb-dark-stage text-[var(--brand-cream)]"
    >
      <div aria-hidden="true" className="vb-gold-hairline" />

      <div className="relative z-10 w-full site-container py-8 sm:py-12 lg:py-16 space-y-6 sm:space-y-9">
        {/* Top Story & Craft Pillars */}
        <ScrollReveal>
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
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

                <div className="mt-2.5 flex items-end justify-between gap-2 sm:block">
                  <p
                    className={`text-sm sm:text-base text-[var(--brand-cream)]/84 leading-relaxed ${
                      storyExpanded ? '' : 'line-clamp-2 sm:line-clamp-none'
                    }`}
                  >
                    {intro}
                  </p>
                  <button
                    type="button"
                    onClick={() => setStoryExpanded((prev) => !prev)}
                    aria-expanded={storyExpanded}
                    className="sm:hidden min-h-[44px] px-2.5 text-xs font-bold text-[var(--brand-gold-light)] inline-flex items-center gap-1 shrink-0 cursor-pointer"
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
            </div>

            {/* Mobile Interactive 3-Pillar Bar (saves scroll on phones) */}
            {activePillar && (
              <div className="sm:hidden space-y-2">
                <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Our craft standards">
                  {highlights.map((item, idx) => {
                    const Icon = HIGHLIGHT_ICONS[item.icon];
                    const isActive = idx === activePillarIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActivePillarIndex(idx)}
                        className={`min-h-[44px] px-2 rounded-xl border text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                          isActive
                            ? 'bg-[var(--brand-primary)]/30 border-[var(--brand-gold-light)] text-white'
                            : 'bg-white/[0.04] border-white/15 text-[var(--brand-cream)]/75'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0 text-[var(--brand-gold-light)]" aria-hidden="true" />
                        <span className="truncate">{item.title.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
                <div className="vb-dark-glass-card rounded-xl p-3 flex items-start gap-2.5">
                  <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg bg-[var(--brand-primary)]/50 border border-[var(--brand-gold)]/40 text-[var(--brand-gold-light)] shrink-0">
                    <ActivePillarIcon className="w-4 h-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-white leading-snug">{activePillar.title}</h3>
                    <p className="text-sm text-[var(--brand-cream)]/80 leading-snug">{activePillar.description}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Tablet & Desktop Compact 3-Column Craft Grid */}
            <div className="hidden sm:grid sm:grid-cols-3 gap-3.5 lg:gap-4">
              {highlights.map((item) => {
                const Icon = HIGHLIGHT_ICONS[item.icon];
                return (
                  <div
                    key={item.id}
                    className="vb-dark-glass-card rounded-2xl p-4 flex items-start gap-3 hover:border-[var(--brand-gold)]/55 transition-colors duration-200"
                  >
                    <span className="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-[var(--brand-primary)]/55 border border-[var(--brand-gold)]/35 text-[var(--brand-gold-light)] shrink-0">
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-sm lg:text-base font-bold text-white leading-snug">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs lg:text-[13px] text-[var(--brand-cream)]/78 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Unified Filter Tabs */}
        <div
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 border-t border-white/10"
          data-testid="gallery-filter-header"
        >
          <div className="flex items-center gap-2">
            <Images className="w-4 h-4 text-[var(--brand-gold-light)]" aria-hidden="true" />
            <h3 className="font-display text-lg sm:text-xl font-bold text-white">
              Real Photos &amp; Shop Walkthroughs
            </h3>
          </div>

          <div
            role="tablist"
            aria-label="Filter gallery by category"
            className="flex overflow-x-auto gap-1.5 pb-1 sm:pb-0 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {filterTabs.map((tab) => {
              const isSelected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => handleTabChange(tab.id)}
                  data-testid={`gallery-tab-${tab.id}`}
                  className={`min-h-[44px] sm:min-h-[38px] px-3.5 py-2 sm:py-1.5 rounded-full text-sm sm:text-xs font-semibold whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-[var(--brand-primary)] text-white border-[var(--brand-primary)] shadow-sm'
                      : 'bg-white/[0.06] text-[var(--brand-cream)]/85 border-white/15 hover:border-[var(--brand-gold-light)] hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.5 rounded-full font-mono text-[10px] ${
                      isSelected ? 'bg-black/25 text-white' : 'bg-white/10 text-white/75'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tight 2 / 3 / 4 Column Responsive Photo Grid */}
        {showPhotoGrid && (
          <div className="space-y-3.5" data-testid="gallery-photo-grid-wrapper">
            <div
              data-testid="about-gallery-grid"
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3.5"
            >
              {filteredPhotos.map((photo, idx) => {
                const hasFailed = Boolean(failedImages[photo.id]);
                const hideOnCollapsedMobile =
                  !showAllMobilePhotos && idx >= MOBILE_INITIAL_PHOTO_LIMIT;

                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => setPhotoLightboxIndex(idx)}
                    data-testid={`about-gallery-item-${photo.id}`}
                    aria-label={`Open full screen: ${photo.caption}`}
                    className={`${
                      hideOnCollapsedMobile ? 'hidden md:block' : 'block'
                    } group relative aspect-[4/3] w-full overflow-hidden rounded-xl sm:rounded-2xl border border-white/15 hover:border-[var(--brand-gold-light)] bg-[#100D0E] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-gold-light)] transition-all duration-300`}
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
                        loading="lazy"
                        decoding="async"
                        onError={() => markImageFailed(photo.id)}
                        className={`w-full h-full object-cover ${photo.objectPositionClass} transition-transform duration-500 ease-out group-hover:scale-[1.06] motion-reduce:transition-none motion-reduce:transform-none`}
                      />
                    )}

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent opacity-90 group-hover:opacity-100 transition-opacity duration-200"
                    />

                    <div className="absolute top-2 left-2">
                      <span className="px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-xs border border-white/20 text-[10px] font-bold uppercase tracking-wider text-white/95">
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

            {filteredPhotos.length > MOBILE_INITIAL_PHOTO_LIMIT && (
              <div className="md:hidden text-center pt-1">
                <button
                  type="button"
                  onClick={() => setShowAllMobilePhotos((prev) => !prev)}
                  className="min-h-[44px] px-5 rounded-full bg-white/[0.08] hover:bg-[var(--brand-primary)] border border-white/20 text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer transition-colors"
                >
                  <span>
                    {showAllMobilePhotos
                      ? 'Show fewer photos'
                      : `Show all ${filteredPhotos.length} photos`}
                  </span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform duration-200 ${
                      showAllMobilePhotos ? 'rotate-180' : ''
                    }`}
                    aria-hidden="true"
                  />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Premium Video Section: Featured Player + Horizontal Swipe Row */}
        {showVideoSection && featuredVideo && (
          <div className="space-y-4 pt-2" data-testid="gallery-video-section">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Film className="w-4 h-4 text-[var(--brand-gold-light)]" aria-hidden="true" />
                <h4 className="font-display text-lg sm:text-xl font-bold text-white">
                  Butchery &amp; Counter Videos
                </h4>
              </div>
              <span className="text-xs sm:text-sm text-[var(--brand-cream)]/75">
                Tap any clip to watch
              </span>
            </div>

            {/* Large Featured Video Card (Adapts Cleanly for Both Vertical & Landscape Videos) */}
            <div
              data-testid="featured-video-card"
              className="vb-dark-glass-card rounded-2xl sm:rounded-3xl overflow-hidden border border-[var(--brand-gold)]/45 p-3 sm:p-5 lg:p-6"
            >
              <div
                className={`grid gap-4 sm:gap-6 items-center ${
                  isFeaturedVertical ? 'grid-cols-1 md:grid-cols-12' : 'grid-cols-1'
                }`}
              >
                {/* Featured Poster Stage (No Autoplay with Sound) */}
                <button
                  type="button"
                  onClick={() => setVideoLightboxIndex(featuredVideoIndex)}
                  aria-label={`Play featured video in full screen: ${featuredVideo.title}`}
                  className={`group relative overflow-hidden rounded-2xl bg-[#0D0A0B] border border-white/15 hover:border-[var(--brand-gold-light)] cursor-pointer transition-colors ${
                    isFeaturedVertical
                      ? 'md:col-span-5 aspect-[9/16] max-h-[340px] sm:max-h-[400px] w-full max-w-[240px] sm:max-w-[260px] mx-auto'
                      : 'aspect-video max-h-[400px] w-full'
                  }`}
                >
                  <img
                    src={featuredVideo.posterSrc}
                    alt={`Video preview: ${featuredVideo.title}`}
                    width={featuredVideo.width}
                    height={featuredVideo.height}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-black/30"
                  />

                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-black/65 border border-[var(--brand-gold)]/45 text-[10px] font-bold uppercase tracking-wider text-[var(--brand-gold-light)]">
                      Featured Clip
                    </span>
                    <span className="px-2 py-0.5 rounded-full bg-black/65 font-mono text-[11px] font-semibold text-white">
                      {featuredVideo.durationLabel}
                    </span>
                  </div>

                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="w-16 h-16 rounded-full bg-[var(--brand-primary)]/95 group-hover:bg-[var(--brand-primary)] text-white border border-white/60 shadow-2xl inline-flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                      <Play className="w-7 h-7 fill-white translate-x-0.5" aria-hidden="true" />
                    </span>
                  </span>
                </button>

                {/* Featured Video Details */}
                <div
                  className={`${
                    isFeaturedVertical ? 'md:col-span-7' : ''
                  } space-y-3 text-center md:text-left`}
                >
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--brand-primary)]/20 border border-[var(--brand-gold)]/35 text-[11px] font-bold uppercase tracking-[0.18em] text-[var(--brand-gold-light)]">
                    <span>Victoria Butcheries Reels</span>
                    <span>•</span>
                    <span>{isFeaturedVertical ? '9:16 Vertical' : '16:9 Widescreen'}</span>
                  </div>

                  <h5 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-tight">
                    {featuredVideo.title}
                  </h5>

                  <p className="text-sm sm:text-base text-[var(--brand-cream)]/82 leading-relaxed max-w-xl mx-auto md:mx-0">
                    {featuredVideo.caption}
                  </p>

                  <div className="pt-1 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
                    <button
                      type="button"
                      onClick={() => setVideoLightboxIndex(featuredVideoIndex)}
                      data-testid="featured-video-play-btn"
                      className="vb-btn-primary min-h-[46px] px-6 py-2.5 text-sm cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-white" aria-hidden="true" />
                      <span>Watch Full Screen</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Swipeable Row of Video Cards */}
            <div
              data-testid="video-swipe-row"
              className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {videos.map((vid, idx) => {
                const isSelected = idx === featuredVideoIndex;
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => {
                      setFeaturedVideoIndex(idx);
                      setVideoLightboxIndex(idx);
                    }}
                    data-testid={`gallery-video-card-${vid.id}`}
                    aria-label={`Play video: ${vid.title}`}
                    className={`group w-[156px] sm:w-[196px] shrink-0 snap-start rounded-2xl overflow-hidden bg-[#100D0E] text-left cursor-pointer border transition-all duration-200 ${
                      isSelected
                        ? 'border-[var(--brand-gold-light)] shadow-[0_0_18px_-6px_rgba(200,16,46,0.75)]'
                        : 'border-white/15 hover:border-[var(--brand-gold)]/70'
                    }`}
                  >
                    <div className="relative aspect-[4/5] w-full overflow-hidden bg-black">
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
                        className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/25"
                      />
                      <span className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-black/70 font-mono text-[10px] font-semibold text-white">
                        {vid.durationLabel}
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-11 h-11 rounded-full bg-[var(--brand-primary)]/90 group-hover:bg-[var(--brand-primary)] text-white border border-white/55 inline-flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                          <Play className="w-4 h-4 fill-white translate-x-0.5" aria-hidden="true" />
                        </span>
                      </span>
                      <div className="absolute inset-x-0 bottom-0 p-2.5">
                        <p className="text-xs sm:text-sm font-semibold text-white line-clamp-2 leading-snug">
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
      </div>

      <div aria-hidden="true" className="vb-gold-hairline" />

      {/* Full-Screen Uncropped Photo Lightbox */}
      <AboutLightboxModal
        photos={filteredPhotos}
        activeIndex={photoLightboxIndex}
        onChangeIndex={setPhotoLightboxIndex}
        onClose={() => setPhotoLightboxIndex(null)}
      />

      {/* Full-Screen Orientation-Aware Video Modal */}
      <VideoLightboxModal
        videos={videos}
        activeIndex={videoLightboxIndex}
        onChangeIndex={(nextIdx) => {
          setFeaturedVideoIndex(nextIdx);
          setVideoLightboxIndex(nextIdx);
        }}
        onClose={() => setVideoLightboxIndex(null)}
      />
    </section>
  );
}
