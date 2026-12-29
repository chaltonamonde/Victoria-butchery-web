import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Expand,
  Images,
  Phone,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  GALLERY_PHOTOS,
  GALLERY_VIDEO_CATEGORIES,
  GALLERY_VIDEOS,
  WALKTHROUGH_SHELF_LIMIT,
  getFeaturedHighlights,
  getOrderedGalleryVideos,
  type GalleryVideoCategory,
} from '../data/galleryMedia';
import { BUSINESS_INFO } from '../lib/butcheryLogic';
import { SITE_IMAGES } from '../lib/images';
import { BrandEmblem } from './BrandEmblem';
import {
  mapPhotosToViewerItems,
  mapVideosToViewerItems,
  MediaViewerPortal,
} from './MediaViewerPortal';

interface OurCraftSectionProps {
  onOpenCatalogue: () => void;
  onOrderNow: () => void;
}

export function OurCraftSection({
  onOpenCatalogue,
  onOrderNow,
}: OurCraftSectionProps) {
  const [viewerMode, setViewerMode] = useState<'photos' | 'videos' | null>(null);
  const [viewerIndex, setViewerIndex] = useState<number | null>(null);
  const [activeVideoCategory, setActiveVideoCategory] = useState<'All' | GalleryVideoCategory>('All');

  const highlightPhotos = useMemo(() => getFeaturedHighlights(5), []);
  const leadPhoto = highlightPhotos[0];
  const secondaryPhotos = highlightPhotos.slice(1, 5);

  const orderedVideos = useMemo(() => getOrderedGalleryVideos(GALLERY_VIDEOS), []);
  const showVideoCategoryFilters = orderedVideos.length > WALKTHROUGH_SHELF_LIMIT;

  const filteredVideos = useMemo(() => {
    if (!showVideoCategoryFilters || activeVideoCategory === 'All') {
      return orderedVideos;
    }
    return orderedVideos.filter((video) => video.category === activeVideoCategory);
  }, [orderedVideos, showVideoCategoryFilters, activeVideoCategory]);

  const shelfVideos = useMemo(
    () => filteredVideos.slice(0, WALKTHROUGH_SHELF_LIMIT),
    [filteredVideos]
  );

  const photoViewerItems = useMemo(
    () => mapPhotosToViewerItems(highlightPhotos),
    [highlightPhotos]
  );
  const videoViewerItems = useMemo(
    () => mapVideosToViewerItems(filteredVideos),
    [filteredVideos]
  );

  const openPhotoViewer = (idx: number) => {
    setViewerMode('photos');
    setViewerIndex(idx);
  };

  const openVideoViewer = (idx: number) => {
    setViewerMode('videos');
    setViewerIndex(idx);
  };

  const closeViewer = () => {
    setViewerIndex(null);
    setViewerMode(null);
  };

  const activeViewerItems =
    viewerMode === 'videos' ? videoViewerItems : photoViewerItems;

  return (
    <section
      id="about"
      aria-labelledby="our-craft-heading"
      className="scroll-mt-16 md:scroll-mt-20 relative bg-[#121316] text-white"
    >
      <div aria-hidden="true" className="vb-gold-hairline" />

      <div className="w-full site-container py-10 sm:py-16 lg:py-20 space-y-12 sm:space-y-16">
        {/* 1. Short Editorial Hero */}
        <div className="relative overflow-hidden rounded-3xl border border-white/15 shadow-[0_28px_70px_-24px_rgba(0,0,0,0.9)]">
          <div className="relative h-[220px] sm:h-[300px] lg:h-[340px] w-full overflow-hidden">
            <img
              src={SITE_IMAGES.countersWide}
              alt="Victoria Butcheries Limited chilled display counters and pristine prep space"
              decoding="async"
              className="w-full h-full object-cover object-center animate-ken-burns motion-reduce:animate-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#121316] via-[#121316]/62 to-[#121316]/25"
            />
          </div>

          <div className="absolute inset-0 flex flex-col justify-between p-5 sm:p-8 lg:p-10">
            <div className="flex items-center gap-3">
              <BrandEmblem variant="compact" lazy shimmer />
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/55 backdrop-blur-md border border-[#C8102E]/60 text-[10.5px] font-bold uppercase tracking-[0.2em] text-[#FF8597]">
                <Sparkles className="w-3 h-3 text-[#FF8597]" aria-hidden="true" />
                <span>Our Craft</span>
              </span>
            </div>

            <div className="max-w-2xl">
              <h2
                id="our-craft-heading"
                className="font-display text-2xl sm:text-4xl lg:text-[2.85rem] font-bold text-white tracking-tight leading-[1.1]"
              >
                Honest Cuts. Cold-Chain Discipline.
              </h2>
            </div>
          </div>
        </div>

        {/* 2. Highlights — Clean Two-Block 5-Photo Bento (Zero Overlap on Any Screen) */}
        <div className="space-y-5 sm:space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2.5">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF8597]">
                Highlights
              </p>
              <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Fresh From Our Counters &amp; Prep Room
              </h3>
            </div>
            <p className="text-sm text-white/70 inline-flex items-center gap-1.5">
              <Images className="w-4 h-4 text-[#FF8597]" aria-hidden="true" />
              <span>Tap any frame to inspect full screen</span>
            </p>
          </div>

          <div
            data-testid="craft-highlights-collage"
            className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-4"
          >
            {/* Large Lead Card */}
            {leadPhoto && (
              <div className="md:col-span-6 min-w-0">
                <button
                  type="button"
                  onClick={() => openPhotoViewer(0)}
                  data-testid={`craft-highlight-${leadPhoto.id}`}
                  aria-label={`Open full screen: ${leadPhoto.caption}`}
                  className="group relative block w-full aspect-[16/10] md:aspect-auto md:h-[436px] lg:h-[468px] overflow-hidden rounded-2xl border border-white/15 hover:border-[#C8102E] bg-[#181A20] text-left cursor-pointer transition-all duration-300 hover:shadow-[0_20px_44px_-18px_rgba(200,16,46,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <img
                    src={leadPhoto.src}
                    alt={leadPhoto.alt}
                    width={leadPhoto.width}
                    height={leadPhoto.height}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover ${leadPhoto.objectPositionClass} transition-transform duration-500 ease-out group-hover:scale-[1.04] motion-reduce:transform-none`}
                  />

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent"
                  />

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-xs border border-white/15 text-[10px] font-bold uppercase tracking-wider text-white">
                      {leadPhoto.category === 'products' ? 'Product' : 'Our Shop'}
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full bg-[#C8102E] text-[10px] font-bold uppercase tracking-wider text-white">
                      Featured
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex items-end justify-between gap-2">
                    <p className="text-base sm:text-xl font-bold text-white truncate">
                      {leadPhoto.caption}
                    </p>
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-full bg-black/60 border border-white/30 text-white inline-flex items-center justify-center shrink-0 group-hover:bg-[#C8102E] transition-colors"
                    >
                      <Expand className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              </div>
            )}

            {/* 4 Small Cards in Clean 2x2 Subgrid */}
            <div className="md:col-span-6 grid grid-cols-2 gap-3 sm:gap-4 min-w-0">
              {secondaryPhotos.map((photo, offset) => {
                const idx = offset + 1;
                return (
                  <button
                    key={photo.id}
                    type="button"
                    onClick={() => openPhotoViewer(idx)}
                    data-testid={`craft-highlight-${photo.id}`}
                    aria-label={`Open full screen: ${photo.caption}`}
                    className="group relative block w-full aspect-[4/3] md:aspect-auto md:h-[210px] lg:h-[226px] overflow-hidden rounded-2xl border border-white/15 hover:border-[#C8102E] bg-[#181A20] text-left cursor-pointer transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_16px_36px_-16px_rgba(200,16,46,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    <img
                      src={photo.src}
                      alt={photo.alt}
                      width={photo.width}
                      height={photo.height}
                      loading="lazy"
                      decoding="async"
                      className={`w-full h-full object-cover ${photo.objectPositionClass} transition-transform duration-500 ease-out group-hover:scale-[1.05] motion-reduce:transform-none`}
                    />

                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent"
                    />

                    <div className="absolute top-2.5 left-2.5">
                      <span className="px-2 py-0.5 rounded-full bg-black/65 backdrop-blur-xs border border-white/15 text-[10px] font-bold uppercase tracking-wider text-white">
                        {photo.category === 'products' ? 'Product' : 'Our Shop'}
                      </span>
                    </div>

                    <div className="absolute inset-x-0 bottom-0 p-2.5 sm:p-3.5 flex items-end justify-between gap-2">
                      <p className="text-xs sm:text-sm font-semibold text-white truncate">
                        {photo.caption}
                      </p>
                      <span
                        aria-hidden="true"
                        className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-black/60 border border-white/30 text-white inline-flex items-center justify-center shrink-0 group-hover:bg-[#C8102E] transition-colors"
                      >
                        <Expand className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex justify-center pt-1">
            <button
              type="button"
              onClick={onOpenCatalogue}
              data-testid="craft-view-catalogue-btn"
              className="vb-btn-primary w-full sm:w-auto min-h-[48px] px-7 py-3 text-sm cursor-pointer shadow-lg"
            >
              <Images className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>View full catalogue ({GALLERY_PHOTOS.length} photos)</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* 3. Shop Walkthroughs — Single-Row Reels Shelf (Compact, Native 9:16, Zero Blurred Sidebars) */}
        {orderedVideos.length > 0 && (
          <div
            data-testid="shop-walkthroughs-section"
            className="space-y-4 sm:space-y-5 pt-6 border-t border-white/10"
          >
            <div className="flex items-end justify-between gap-3">
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF8597]">
                  Shop Walkthroughs
                </p>
                <h3 className="mt-1 font-display text-xl sm:text-2xl lg:text-[1.75rem] font-bold text-white tracking-tight leading-tight">
                  Inside Our Chilled Counters &amp; Prep
                </h3>
              </div>

              <button
                type="button"
                onClick={() => openVideoViewer(0)}
                data-testid="craft-watch-all-videos"
                className="shrink-0 min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-full bg-white/[0.06] hover:bg-[#C8102E] border border-white/15 hover:border-[#C8102E] text-xs sm:text-[13px] font-semibold text-white/90 hover:text-white inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <span>
                  Watch all{' '}
                  <span className="font-mono tabular-nums text-white/75">
                    ({filteredVideos.length})
                  </span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              </button>
            </div>

            {/* Compact category pills auto-activate once library grows beyond 4 videos */}
            {showVideoCategoryFilters && (
              <div
                role="tablist"
                aria-label="Filter shop walkthrough videos by category"
                className="flex overflow-x-auto gap-2 pb-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
              >
                {(['All', ...GALLERY_VIDEO_CATEGORIES] as const).map((cat) => {
                  const isActive = activeVideoCategory === cat;
                  const count =
                    cat === 'All'
                      ? orderedVideos.length
                      : orderedVideos.filter((v) => v.category === cat).length;
                  if (cat !== 'All' && count === 0) return null;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveVideoCategory(cat)}
                      className={`min-h-[36px] px-3.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                        isActive
                          ? 'bg-[#C8102E] text-white border-[#C8102E]'
                          : 'bg-white/[0.05] text-white/75 border-white/12 hover:text-white hover:border-white/30'
                      }`}
                    >
                      {cat} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Single-Row Reels Shelf: Swipeable ~2.2-up on Phone, Balanced 4-Column Row on Desktop */}
            <div
              data-testid="craft-video-swipe-row"
              className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 -mx-1 px-1 md:mx-0 md:px-0 md:pb-0 md:grid md:grid-cols-4 md:gap-4 lg:gap-5 md:overflow-visible [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {shelfVideos.map((vid, idx) => (
                <button
                  key={vid.id}
                  type="button"
                  onClick={() => openVideoViewer(idx)}
                  data-testid={`craft-video-thumb-${vid.id}`}
                  aria-label={`Play walkthrough video: ${vid.title} (${vid.durationLabel})`}
                  className="group relative w-[43vw] min-w-[152px] max-w-[180px] md:w-full md:min-w-0 md:max-w-none shrink-0 snap-start aspect-[9/16] rounded-2xl overflow-hidden bg-[#181A20] border border-white/12 hover:border-[#C8102E]/75 text-left cursor-pointer shadow-[0_14px_34px_-18px_rgba(0,0,0,0.9)] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-[0_20px_44px_-18px_rgba(200,16,46,0.45)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white motion-reduce:transform-none"
                >
                  <img
                    src={vid.posterSrc}
                    alt={vid.title}
                    width={vid.width}
                    height={vid.height}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transform-none"
                  />

                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/88 via-black/18 to-black/25"
                  />

                  {/* Top Meta Row: Featured Dot Tag (clip #1 only) + Quiet Duration Pill */}
                  <div className="pointer-events-none absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-2">
                    {vid.featured ? (
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-[10px] font-semibold tracking-wide text-white">
                        <span
                          aria-hidden="true"
                          className="w-1.5 h-1.5 rounded-full bg-[#C8102E]"
                        />
                        <span>Featured</span>
                      </span>
                    ) : (
                      <span />
                    )}

                    <span className="px-2 py-0.5 rounded-full bg-black/55 backdrop-blur-md border border-white/12 font-mono tabular-nums text-[10px] font-medium text-white/95">
                      {vid.durationLabel}
                    </span>
                  </div>

                  {/* Minimalist Frosted Glass Play Badge (Warms to Crimson on Hover) */}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center"
                  >
                    <span className="w-12 h-12 sm:w-[52px] sm:h-[52px] rounded-full bg-black/42 backdrop-blur-md border border-white/35 text-white inline-flex items-center justify-center shadow-[0_10px_28px_rgba(0,0,0,0.45)] transition-all duration-300 group-hover:bg-[#C8102E] group-hover:border-[#C8102E] group-hover:scale-105 motion-reduce:transform-none">
                      <Play className="w-4 h-4 sm:w-5 sm:h-5 fill-white translate-x-0.5" />
                    </span>
                  </span>

                  {/* Crisp Title Over Soft Bottom Vignette */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 p-3 sm:p-4">
                    <p className="text-[13px] sm:text-[15px] font-semibold text-white leading-snug line-clamp-2 drop-shadow-[0_1px_2px_rgba(0,0,0,0.65)]">
                      {vid.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 4. Closing Call to Action */}
        <div className="rounded-3xl bg-gradient-to-br from-[#1B1D23] to-[#121316] border border-[#C8102E]/45 p-6 sm:p-10 text-center space-y-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF8597]">
            Freshly Cut To Your Order
          </p>
          <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Ready to Order Fresh Beef, Goat &amp; Chicken?
          </h3>
          <p className="text-sm sm:text-base text-white/80 max-w-xl mx-auto">
            Select exact weights online or speak directly with our butcher desk for custom kitchen preparation.
          </p>
          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={onOrderNow}
              className="vb-btn-primary w-full sm:w-auto min-h-[48px] px-7 py-3 text-sm cursor-pointer shadow-lg"
            >
              <span>Order Fresh Meat</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </button>
            <a
              href={`tel:+${BUSINESS_INFO.primaryPhoneRaw}`}
              className="w-full sm:w-auto min-h-[48px] px-6 py-3 rounded-full bg-white text-[#111827] hover:bg-[#C8102E] hover:text-white border border-white text-sm font-bold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Contact Us · {BUSINESS_INFO.primaryPhoneDisplay}</span>
            </a>
          </div>
        </div>
      </div>

      <div aria-hidden="true" className="vb-gold-hairline" />

      {/* Direct Body-Portaled Fullscreen Media Viewer */}
      <MediaViewerPortal
        items={activeViewerItems}
        activeIndex={viewerIndex}
        onChangeIndex={setViewerIndex}
        onClose={closeViewer}
      />
    </section>
  );
}
