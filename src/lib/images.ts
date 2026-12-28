import heroCounterTrays from '../assets/real-images/chilled_counter_trays.jpg';
import buildingExterior from '../assets/real-images/butchery_building_banner.jpg';
import beefCutsTrays from '../assets/real-images/chilled_counter_trays.jpg';
import boneInShanksPrep from '../assets/real-images/beef_shanks_prep.jpg';
import storefrontEntrance from '../assets/real-images/storefront_entrance.jpg';
import butchersStaffPrep from '../assets/real-images/butchers_staff_prep.jpg';

export type ImageKey = 'beef' | 'goat' | 'chicken';

export const CATEGORY_PHOTO_META: Record<
  ImageKey,
  { alt: string; objectPositionClass: string }
> = {
  beef: {
    alt: 'Fresh beef steaks, bone-in ribs, and liver trays displayed inside the Victoria Butcheries chilled counter',
    objectPositionClass: 'object-[50%_62%]',
  },
  goat: {
    alt: 'Freshly sliced bone-in cuts and marrow shanks arranged cleanly on the prep counter at Victoria Butcheries Limited',
    objectPositionClass: 'object-[45%_58%]',
  },
  chicken: {
    alt: 'Victoria Butcheries Limited storefront entrance and chilled meat display counter',
    objectPositionClass: 'object-[50%_45%]',
  },
};

export const SITE_IMAGES = {
  hero: heroCounterTrays,
  building: buildingExterior,
  categories: {
    beef: beefCutsTrays,
    goat: boneInShanksPrep,
    chicken: storefrontEntrance,
  } as Record<ImageKey, string>,
  serve: {
    households: storefrontEntrance,
    hotels: butchersStaffPrep,
    supermarkets: '/assets/aistudio/WhatsApp_Image_2026-12-14_at_12.24.51_PM_25bad9c8.jpeg',
  },
} as const;
