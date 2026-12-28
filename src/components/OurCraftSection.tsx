import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Expand,
  Film,
  Images,
  Phone,
  Play,
  Sparkles,
} from 'lucide-react';
import {
  GALLERY_PHOTOS,
  GALLERY_VIDEOS,
  getFeaturedHighlights,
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
  const [featuredVideoIndex, setFeaturedVideoIndex] = useState(0);

  const highlightPhotos = useMemo(() => getFeaturedHighlights(5), []);
  const featuredVideo = GALLERY_VIDEOS[featuredVideoIndex] ?? GALLERY_VIDEOS[0];

  const photoViewerItems = useMemo(
    () => mapPhotosToViewerItems(highlightPhotos),
    [highlightPhotos]
  );
  const videoViewerItems = useMemo(
    () => mapVideosToViewerItems(GALLERY_VIDEOS),
    []
  );

  const openPhotoViewer = (idx: number) => {
    setViewerMode('photos');
    setViewerIndex(idx);
  };

  const openVideoViewer = (idx: number) => {
    setFeaturedVideoIndex(idx);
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
          <div className="relative h-[230px] sm:h-[310px] lg:h-[350px] w-full overflow-hidden">
            <img
              src={SITE_IMAGES.countersWide}
              alt="Victoria Butcheries Limited chilled display counters and pristine prep space"
              decoding="async"
              className="w-full h-full object-cover object-center animate-ken-burns motion-reduce:animate-none"
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-t from-[#121316] via-[#121316]/65 to-[#121316]/25"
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

        {/* 2. Highlights — 5-Photo Creative Collage (1 Large, 4 Small) + Catalogue CTA */}
        <div className="space-y-5 sm:space-y-7">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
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
            className="grid grid-cols-2 sm:grid-cols-4 sm:grid-rows-2 gap-3 sm:gap-4"
          >
            {highlightPhotos.map((photo, idx) => {
              const isLead = idx === 0;
              const slotClass = isLead
                ? 'col-span-2 aspect-[16/10] sm:aspect-auto sm:col-span-2 sm:row-span-2 sm:h-full sm:min-h-[320px] lg:min-h-[380px]'
                : 'col-span-1 aspect-[4/3] sm:h-full';

              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => openPhotoViewer(idx)}
                  data-testid={`craft-highlight-${photo.id}`}
                  aria-label={`Open full screen: ${photo.caption}`}
                  className={`group relative overflow-hidden rounded-2xl border border-white/15 hover:border-[#C8102E] bg-[#181A20] text-left cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${slotClass}`}
                >
                  <img
                    src={photo.src}
                    alt={photo.alt}
                    width={photo.width}
                    height={photo.height}
                    loading="lazy"
                    decoding="async"
                    className={`w-full h-full object-cover ${photo.objectPositionClass} transition-transform duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none`}
                  />

                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/15 to-transparent"
                  />

                  <div className="absolute top-3 left-3 flex items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-black/65 backdrop-blur-xs border border-white/15 text-[10px] font-bold uppercase tracking-wider text-white">
                      {photo.category === 'products' ? 'Product' : 'Our Shop'}
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-3 sm:p-4 flex items-end justify-between gap-2">
                    <p
                      className={`${
                        isLead ? 'text-base sm:text-xl font-bold' : 'text-xs sm:text-sm font-semibold'
                      } text-white truncate`}
                    >
                      {photo.caption}
                    </p>
                    <span
                      aria-hidden="true"
                      className="w-8 h-8 rounded-full bg-black/60 border border-white/30 text-white inline-flex items-center justify-center shrink-0 group-hover:bg-[#C8102E] transition-colors"
                    >
                      <Expand className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </button>
              );
            })}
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

        {/* 3. Shop Walkthroughs — One Featured Video + Swipeable Row of Thumbnails */}
        {featuredVideo && (
          <div className="space-y-5 sm:space-y-6 pt-2 border-t border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pt-4">
              <div>
                <p className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#FF8597]">
                  Shop Walkthroughs
                </p>
                <h3 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
                  Inside Our Chilled Counters &amp; Prep
                </h3>
              </div>
              <p className="text-sm text-white/70 inline-flex items-center gap-1.5">
                <Film className="w-4 h-4 text-[#FF8597]" aria-hidden="true" />
                <span>Tap any clip to play full screen with sound</span>
              </p>
            </div>

            {/* Featured Video Card */}
            <div className="rounded-3xl bg-[#181A20] border border-white/15 p-4 sm:p-6 shadow-xl">
              <div
                className={`grid gap-5 sm:gap-8 items-center ${
                  featuredVideo.orientation === 'vertical'
                    ? 'grid-cols-1 md:grid-cols-12'
                    : 'grid-cols-1'
                }`}
              >
                <div
                  className={
                    featuredVideo.orientation === 'vertical'
                      ? 'md:col-span-5 flex justify-center'
                      : 'flex justify-center'
                  }
                >
                  <button
                    type="button"
                    onClick={() => openVideoViewer(featuredVideoIndex)}
                    data-testid="craft-featured-video-play"
                    aria-label={`Play walkthrough video: ${featuredVideo.title}`}
                    className={`group relative overflow-hidden rounded-2xl border border-white/20 hover:border-[#C8102E] bg-black cursor-pointer transition-colors ${
                      featuredVideo.orientation === 'vertical'
                        ? 'aspect-[9/16] h-[340px] sm:h-[400px] w-auto max-w-full'
                        : 'aspect-video w-full max-w-3xl max-h-[380px]'
                    }`}
                  >
                    <img
                      src={featuredVideo.posterSrc}
                      alt={featuredVideo.title}
                      width={featuredVideo.width}
                      height={featuredVideo.height}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105 motion-reduce:transform-none"
                    />
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-black/30"
                    />
                    <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-full bg-black/70 border border-white/20 text-[10px] font-bold uppercase tracking-wider text-[#FF8597]">
                      Featured
                    </span>
                    <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-black/70 font-mono text-[11px] font-semibold text-white">
                      {featuredVideo.durationLabel}
                    </span>
                    <span className="absolute inset-0 flex items-center justify-center">
                      <span className="w-16 h-16 rounded-full bg-[#C8102E] group-hover:bg-[#9E0B22] text-white border border-white/60 shadow-2xl inline-flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                        <Play className="w-7 h-7 fill-white translate-x-0.5" aria-hidden="true" />
                      </span>
                    </span>
                  </button>
                </div>

                <div
                  className={`${
                    featuredVideo.orientation === 'vertical' ? 'md:col-span-7' : ''
                  } space-y-3 text-center md:text-left`}
                >
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#FF8597]">
                    {featuredVideo.orientation === 'vertical' ? 'Vertical Walkthrough' : 'Widescreen Tour'} · {featuredVideo.durationLabel}
                  </p>
                  <h4 className="font-display text-xl sm:text-2xl lg:text-3xl font-bold text-white leading-tight">
                    {featuredVideo.title}
                  </h4>
                  <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-xl mx-auto md:mx-0">
                    {featuredVideo.caption}
                  </p>
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => openVideoViewer(featuredVideoIndex)}
                      className="vb-btn-primary min-h-[46px] px-6 py-2.5 text-sm cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-white" aria-hidden="true" />
                      <span>Watch Video Full Screen</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Swipeable Row of Video Thumbnails */}
            <div
              data-testid="craft-video-swipe-row"
              className="flex overflow-x-auto snap-x snap-mandatory gap-3 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {GALLERY_VIDEOS.map((vid, idx) => {
                const isSelected = idx === featuredVideoIndex;
                const isVertical = vid.orientation === 'vertical';
                return (
                  <button
                    key={vid.id}
                    type="button"
                    onClick={() => openVideoViewer(idx)}
                    data-testid={`craft-video-thumb-${vid.id}`}
                    aria-label={`Play video: ${vid.title}`}
                    className={`group shrink-0 snap-start rounded-2xl overflow-hidden bg-[#181A20] text-left cursor-pointer border transition-colors ${
                      isVertical ? 'w-[132px] sm:w-[152px]' : 'w-[220px] sm:w-[250px]'
                    } ${
                      isSelected
                        ? 'border-[#C8102E] ring-1 ring-[#C8102E]'
                        : 'border-white/15 hover:border-white/40'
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
                      <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded-full bg-black/70 font-mono text-[10px] font-semibold text-white">
                        {vid.durationLabel}
                      </span>
                      <span className="absolute inset-0 flex items-center justify-center">
                        <span className="w-11 h-11 rounded-full bg-[#C8102E]/95 group-hover:bg-[#C8102E] text-white border border-white/60 inline-flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                          <Play className="w-4 h-4 fill-white translate-x-0.5" aria-hidden="true" />
                        </span>
                      </span>
                      <div className="absolute inset-x-0 bottom-0 p-2.5">
                        <p className="text-xs font-semibold text-white line-clamp-2 leading-snug">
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
