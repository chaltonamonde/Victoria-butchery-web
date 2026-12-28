import {
  GALLERY_PHOTOS,
  GALLERY_VIDEOS,
  type GalleryPhotoItem,
  type GalleryVideoItem,
} from './galleryMedia';

export type AboutHighlightIcon = 'cuts' | 'hygiene' | 'delivery';

export type AboutGalleryPhoto = GalleryPhotoItem;

export interface AboutHighlightItem {
  id: string;
  icon: AboutHighlightIcon;
  title: string;
  description: string;
}

export interface AboutSectionContent {
  eyebrow: string;
  heading: string;
  intro: string;
  highlights: AboutHighlightItem[];
  gallery: GalleryPhotoItem[];
  videos: GalleryVideoItem[];
}

export const ABOUT_SECTION_CONTENT: AboutSectionContent = {
  eyebrow: 'Our Craft & Media Gallery',
  heading: 'Inside Victoria Butcheries Limited',
  intro:
    'Built around strict cold-chain hygiene and honest weight precision, Victoria Butcheries Limited prepares fresh beef, goat, and chicken to order. Browse real photos and walkthrough videos of our chilled display counters, uniformed cutting team, fresh meat cuts, and dedicated dispatch fleet.',
  highlights: [
    {
      id: 'fresh-cuts',
      icon: 'cuts',
      title: 'Bespoke butcher cuts',
      description:
        'Hand-trimmed and portioned from 0.25 kg upward to match your exact stew, choma, roast, or mince notes.',
    },
    {
      id: 'clean-preparation',
      icon: 'hygiene',
      title: 'Cold-chain hygiene',
      description:
        'Enclosed white-tiled preparation room, stainless steel worktables, and chilled glass display cabinets.',
    },
    {
      id: 'reliable-delivery',
      icon: 'delivery',
      title: 'Coordinated fleet dispatch',
      description:
        'Phone-confirmed orders packed cleanly and delivered reliably to homes, hotel kitchens, and retail counters.',
    },
  ],
  gallery: GALLERY_PHOTOS,
  videos: GALLERY_VIDEOS,
};
