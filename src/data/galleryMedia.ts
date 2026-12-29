export type GalleryPhotoCategory = 'products' | 'shop';
export type CatalogueFilterTab = 'all' | 'products' | 'shop';
export type AboutSectionTab = 'photos' | 'videos';
export type VideoOrientation = 'vertical' | 'landscape';
export type GalleryVideoCategory = 'Counters' | 'Fresh Cuts' | 'Prep & Hygiene';

export const GALLERY_VIDEO_CATEGORIES: readonly GalleryVideoCategory[] = [
  'Counters',
  'Fresh Cuts',
  'Prep & Hygiene',
];

export const WALKTHROUGH_SHELF_LIMIT = 4;

export interface GalleryPhotoItem {
  id: string;
  src: string;
  category: GalleryPhotoCategory;
  caption: string;
  alt: string;
  width: number;
  height: number;
  /** Tailwind object-position class for smart thumbnail cropping */
  objectPositionClass: string;
  /** Marks up to 5 photos shown in the Home page 5-highlight collage */
  featuredHighlight?: boolean;
}

export interface GalleryVideoItem {
  id: string;
  mp4Src: string;
  posterSrc: string;
  title: string;
  caption: string;
  durationLabel: string;
  category: GalleryVideoCategory;
  orientation: VideoOrientation;
  width: number;
  height: number;
  /** Pin this walkthrough first on the homepage shelf with a subtle Featured tag */
  featured?: boolean;
}

/**
 * HOW TO ADD NEW PHOTOS OR VIDEOS LATER:
 * 1. Drop compressed photos into `public/new-media/photos/products/` or `public/new-media/photos/shop/`,
 *    or compressed MP4 + poster JPG into `public/new-media/videos/` and `public/new-media/posters/`.
 * 2. Append one item to `GALLERY_PHOTOS` or `GALLERY_VIDEOS` below.
 *    Set `featuredHighlight: true` on the 5 photos you want featured in the Home collage (first one is the large tile).
 */
export const GALLERY_PHOTOS: GalleryPhotoItem[] = [
  // Highlight #1 (Large Home Collage Slot) + Products
  {
    id: 'chilled-counter-steaks-ribs',
    src: '/new-media/photos/products/chilled-counter-steaks-ribs.jpg',
    category: 'products',
    caption: 'Fresh Steaks, Ribs & Liver',
    alt: 'Fresh beef steaks, bone-in ribs, and liver neatly arranged on chilled counter trays',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_62%]',
    featuredHighlight: true,
  },
  // Highlight #2
  {
    id: 'counter-chicken-mince-liver',
    src: '/new-media/photos/products/counter-chicken-mince-liver.jpg',
    category: 'products',
    caption: 'Whole Chicken, Mince & Liver',
    alt: 'Fresh wrapped whole chickens, twice-ground lean minced beef, liver, and steaks in the chilled counter',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_58%]',
    featuredHighlight: true,
  },
  // Highlight #3
  {
    id: 'butchers-preparing-cuts',
    src: '/new-media/photos/shop/butchers-preparing-cuts.jpg',
    category: 'shop',
    caption: 'Uniformed Butcher Team',
    alt: 'Victoria Butcheries staff in branded coats cutting fresh orders inside the tiled prep room',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_34%]',
    featuredHighlight: true,
  },
  // Highlight #4
  {
    id: 'hanging-goat-meat-carcasses',
    src: '/new-media/photos/products/hanging-goat-meat-carcasses.jpg',
    category: 'products',
    caption: 'Fresh Hanging Carcasses',
    alt: 'Fresh dressed goat and beef carcasses hanging inside the stainless refrigerated compartment',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_42%]',
    featuredHighlight: true,
  },
  // Highlight #5
  {
    id: 'cold-chain-delivery-truck',
    src: '/new-media/photos/shop/cold-chain-delivery-truck.jpg',
    category: 'shop',
    caption: 'Compartment Delivery Truck',
    alt: 'Victoria Butcheries Limited white Mercedes compartment meat delivery truck ready for dispatch',
    width: 1200,
    height: 900,
    objectPositionClass: 'object-center',
    featuredHighlight: true,
  },

  // Remaining Products & Shop Photos (shown in Full Catalogue)
  {
    id: 'beef-shanks-marrow-prep',
    src: '/new-media/photos/products/beef-shanks-marrow-prep.jpg',
    category: 'products',
    caption: 'Sliced Beef Shanks & Marrow',
    alt: 'Freshly sliced marrow bones and bone-in beef shanks arranged on the prep counter',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[45%_58%]',
  },
  {
    id: 'inspected-halved-beef-carcasses',
    src: '/new-media/photos/products/inspected-halved-beef-carcasses.jpg',
    category: 'products',
    caption: 'Vet-Inspected Prime Quarters',
    alt: 'Fresh vet-stamped halved beef carcasses inside the chilled meat compartment',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_38%]',
  },
  {
    id: 'deep-freezer-packed-cuts',
    src: '/new-media/photos/products/deep-freezer-packed-cuts.jpg',
    category: 'products',
    caption: 'Cold-Storage Portioned Packs',
    alt: 'Cleanly packed chilled meat portions stored in our white-tiled cold storage room',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_55%]',
  },
  {
    id: 'butchery-building-exterior',
    src: '/new-media/photos/shop/butchery-building-exterior.jpg',
    category: 'shop',
    caption: 'Victoria Butcheries Building',
    alt: 'Victoria Butcheries Limited premises featuring the official outdoor signage and courtyard',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[42%_38%]',
  },
  {
    id: 'storefront-street-entrance',
    src: '/new-media/photos/shop/storefront-street-entrance.jpg',
    category: 'shop',
    caption: 'Main Street Storefront',
    alt: 'Street-level shopfront entrance and red-trimmed meat display window of Victoria Butcheries Limited',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_45%]',
  },
  {
    id: 'chilled-display-counters',
    src: '/new-media/photos/shop/chilled-display-counters.jpg',
    category: 'shop',
    caption: 'Chilled Display Counters',
    alt: 'Wide view of our glass chilled meat display counters and cut reference boards',
    width: 1200,
    height: 900,
    objectPositionClass: 'object-center',
  },
  {
    id: 'tiled-cutting-room',
    src: '/new-media/photos/shop/tiled-cutting-room.jpg',
    category: 'shop',
    caption: 'White-Tiled Preparation Room',
    alt: 'Enclosed white-tiled preparation room seen through glass doors with hanging rail and stainless steel table',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_38%]',
  },
  {
    id: 'weighing-service-desk',
    src: '/new-media/photos/shop/weighing-service-desk.jpg',
    category: 'shop',
    caption: 'Weighing & Service Desk',
    alt: 'Customer service counter and refrigerated meat cabinet equipped with digital precision scales',
    width: 1200,
    height: 900,
    objectPositionClass: 'object-center',
  },
];

/** Returns up to 5 featured highlight photos (first is the large feature). */
export function getFeaturedHighlights(limit = 5): GalleryPhotoItem[] {
  const flagged = GALLERY_PHOTOS.filter((item) => item.featuredHighlight);
  if (flagged.length >= limit) return flagged.slice(0, limit);
  const rest = GALLERY_PHOTOS.filter((item) => !item.featuredHighlight);
  return [...flagged, ...rest].slice(0, limit);
}

/**
 * HOW TO ADD NEW WALKTHROUGH VIDEOS LATER:
 * 1. Drop your compressed MP4 into `public/new-media/videos/` and matching JPG poster into `public/new-media/posters/`.
 * 2. Append one object to `GALLERY_VIDEOS` below with `category`, `orientation`, and optional `featured: true`.
 *    - Up to 4 videos appear on the homepage Reels Shelf; extra videos automatically flow into the full-screen
 *      swipe viewer ("Watch all") and unlock compact category filter pills once there are 5+ videos.
 */
export const GALLERY_VIDEOS: GalleryVideoItem[] = [
  {
    id: 'display-counter-showcase',
    mp4Src: '/new-media/videos/display-counter-showcase.mp4',
    posterSrc: '/new-media/posters/display-counter-showcase.jpg',
    title: 'Inside Our Chilled Display Counter',
    caption: 'Walkthrough of freshly prepared mince, whole dressed chicken, liver, and prime beef trays.',
    durationLabel: '0:21',
    category: 'Counters',
    orientation: 'vertical',
    width: 478,
    height: 850,
    featured: true,
  },
  {
    id: 'fresh-steaks-ribs-tray',
    mp4Src: '/new-media/videos/fresh-steaks-ribs-tray.mp4',
    posterSrc: '/new-media/posters/fresh-steaks-ribs-tray.jpg',
    title: 'T-Bone Steaks & Bone-In Cuts',
    caption: 'Close-up inspection of freshly trimmed beef steaks and bone-in cuts ready for custom orders.',
    durationLabel: '0:12',
    category: 'Fresh Cuts',
    orientation: 'vertical',
    width: 478,
    height: 850,
  },
  {
    id: 'cold-storage-prep-team',
    mp4Src: '/new-media/videos/cold-storage-prep-team.mp4',
    posterSrc: '/new-media/posters/cold-storage-prep-team.jpg',
    title: 'Prep Room & Cold Storage Handling',
    caption: 'Our uniformed team packaging and storing fresh orders in the white-tiled cold storage room.',
    durationLabel: '0:19',
    category: 'Prep & Hygiene',
    orientation: 'vertical',
    width: 478,
    height: 850,
  },
  {
    id: 'tiled-cutting-room-tour',
    mp4Src: '/new-media/videos/tiled-cutting-room-tour.mp4',
    posterSrc: '/new-media/posters/tiled-cutting-room-tour.jpg',
    title: 'Cutting Room & Weighing Desk Tour',
    caption: 'Step inside our enclosed cutting station, hanging rail, and stainless steel prep tables.',
    durationLabel: '0:25',
    category: 'Prep & Hygiene',
    orientation: 'vertical',
    width: 478,
    height: 850,
  },
];

/** Orders walkthrough videos with featured clip(s) pinned first, preserving relative order. */
export function getOrderedGalleryVideos(
  videos: readonly GalleryVideoItem[] = GALLERY_VIDEOS
): GalleryVideoItem[] {
  const featured = videos.filter((video) => video.featured);
  const rest = videos.filter((video) => !video.featured);
  return [...featured, ...rest];
}

/** Returns up to `limit` walkthrough videos for the homepage shelf (optionally filtered by category). */
export function getShelfWalkthroughVideos(
  videos: readonly GalleryVideoItem[] = GALLERY_VIDEOS,
  limit = WALKTHROUGH_SHELF_LIMIT,
  category: 'All' | GalleryVideoCategory = 'All'
): GalleryVideoItem[] {
  const ordered = getOrderedGalleryVideos(videos);
  const filtered =
    category === 'All'
      ? ordered
      : ordered.filter((video) => video.category === category);
  return filtered.slice(0, limit);
}
