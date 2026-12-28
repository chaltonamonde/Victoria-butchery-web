import heroCounterTrays from '../assets/real-images/chilled_counter_trays.jpg';
import buildingExterior from '../assets/real-images/butchery_building_banner.jpg';
import beefCutsTrays from '../assets/real-images/chilled_counter_trays.jpg';
import hangingGoatCarcasses from '../assets/real-images/hanging_goat_meat_carcasses.jpg';
import counterChickenMince from '../assets/real-images/counter_chicken_mince_liver.jpg';
import storefrontEntrance from '../assets/real-images/storefront_entrance.jpg';
import butchersStaffPrep from '../assets/real-images/butchers_staff_prep.jpg';
import chilledDisplayCounters from '../assets/real-images/chilled_display_counters.jpg';
import deliveryTruckFleet from '../assets/real-images/cold_chain_delivery_truck.jpg';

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
    alt: 'Fresh dressed goat and prime carcasses hanging cleanly inside the refrigerated Victoria Butcheries rack',
    objectPositionClass: 'object-[50%_42%]',
  },
  chicken: {
    alt: 'Fresh wrapped whole chickens alongside lean minced beef and liver inside the Victoria Butcheries chilled counter',
    objectPositionClass: 'object-[24%_74%]',
  },
};

export const SITE_IMAGES = {
  hero: heroCounterTrays,
  countersWide: chilledDisplayCounters,
  fleetTruck: deliveryTruckFleet,
  building: buildingExterior,
  categories: {
    beef: beefCutsTrays,
    goat: hangingGoatCarcasses,
    chicken: counterChickenMince,
  } as Record<ImageKey, string>,
  serve: {
    households: storefrontEntrance,
    hotels: butchersStaffPrep,
    supermarkets: chilledDisplayCounters,
  },
} as const;

/**
 * Ensures any legacy /assets/ AI image strings saved inside Firestore product docs
 * automatically fall back to our verified local real photos.
 */
export function resolveSafeImageUrl(
  savedUrl: string | undefined,
  fallbackUrl: string
): string {
  const trimmed = (savedUrl ?? '').trim();
  if (!trimmed) return fallbackUrl;
  if (
    trimmed.includes('assets/images/') ||
    trimmed.includes('hero_butchery_showcase') ||
    trimmed.includes('category_beef_cuts') ||
    trimmed.includes('category_goat_meat') ||
    trimmed.includes('category_fresh_chicken') ||
    trimmed.includes('serve_')
  ) {
    return fallbackUrl;
  }
  return trimmed;
}
