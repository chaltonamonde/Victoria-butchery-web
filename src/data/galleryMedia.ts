export type GalleryPhotoCategory = 'products' | 'shop';
export type GalleryFilterTab = 'all' | 'products' | 'shop' | 'videos';
export type VideoOrientation = 'vertical' | 'landscape';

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
}

export interface GalleryVideoItem {
  id: string;
  mp4Src: string;
  posterSrc: string;
  title: string;
  caption: string;
  durationLabel: string;
  orientation: VideoOrientation;
  width: number;
  height: number;
}

/**
 * HOW TO ADD NEW PHOTOS OR VIDEOS LATER:
 * 1. Drop compressed photos into `public/new-media/photos/products/` or `public/new-media/photos/shop/`,
 *    or compressed MP4 + poster JPG into `public/new-media/videos/` and `public/new-media/posters/`.
 * 2. Append one item to `GALLERY_PHOTOS` or `GALLERY_VIDEOS` below.
 */
export const GALLERY_PHOTOS: GalleryPhotoItem[] = [
  // Products & Fresh Cuts
  {
    id: 'chilled-counter-steaks-ribs',
    src: '/new-media/photos/products/chilled-counter-steaks-ribs.jpg',
    category: 'products',
    caption: 'Fresh Steaks, Ribs & Liver',
    alt: 'Fresh beef steaks, bone-in ribs, and liver neatly arranged on chilled counter trays',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_62%]',
  },
  {
    id: 'counter-chicken-mince-liver',
    src: '/new-media/photos/products/counter-chicken-mince-liver.jpg',
    category: 'products',
    caption: 'Whole Chicken, Mince & Liver',
    alt: 'Fresh wrapped whole chickens, twice-ground lean minced beef, liver, and steaks in the chilled counter',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_58%]',
  },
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
    id: 'hanging-goat-meat-carcasses',
    src: '/new-media/photos/products/hanging-goat-meat-carcasses.jpg',
    category: 'products',
    caption: 'Fresh Hanging Carcasses',
    alt: 'Fresh dressed goat and beef carcasses hanging inside the stainless refrigerated compartment',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_42%]',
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

  // Our Shop, Team & Fleet
  {
    id: 'butchers-preparing-cuts',
    src: '/new-media/photos/shop/butchers-preparing-cuts.jpg',
    category: 'shop',
    caption: 'Uniformed Butcher Team',
    alt: 'Victoria Butcheries staff in branded coats cutting fresh orders inside the tiled prep room',
    width: 900,
    height: 1200,
    objectPositionClass: 'object-[50%_34%]',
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
  {
    id: 'cold-chain-delivery-truck',
    src: '/new-media/photos/shop/cold-chain-delivery-truck.jpg',
    category: 'shop',
    caption: 'Compartment Delivery Truck',
    alt: 'Victoria Butcheries Limited white Mercedes compartment meat delivery truck ready for dispatch',
    width: 1200,
    height: 900,
    objectPositionClass: 'object-center',
  },
];

export const GALLERY_VIDEOS: GalleryVideoItem[] = [
  {
    id: 'display-counter-showcase',
    mp4Src: '/new-media/videos/display-counter-showcase.mp4',
    posterSrc: '/new-media/posters/display-counter-showcase.jpg',
    title: 'Inside Our Chilled Display Counter',
    caption: 'Walkthrough of freshly prepared mince, whole dressed chicken, liver, and prime beef trays.',
    durationLabel: '0:21',
    orientation: 'vertical',
    width: 478,
    height: 850,
  },
  {
    id: 'fresh-steaks-ribs-tray',
    mp4Src: '/new-media/videos/fresh-steaks-ribs-tray.mp4',
    posterSrc: '/new-media/posters/fresh-steaks-ribs-tray.jpg',
    title: 'T-Bone Steaks & Bone-In Cuts',
    caption: 'Close-up inspection of freshly trimmed beef steaks and bone-in cuts ready for custom orders.',
    durationLabel: '0:12',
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
    orientation: 'vertical',
    width: 478,
    height: 850,
  },
];

