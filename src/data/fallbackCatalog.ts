import { SITE_IMAGES } from '../lib/images';
import type { MeatCategory, Product } from '../types';

export const CATEGORY_EDITORIAL_META: Record<
  MeatCategory,
  {
    badge: string;
    subtitle: string;
  }
> = {
  Beef: {
    badge: 'Signature Selection',
    subtitle: 'Prime steaks, slow-braise ribs, stew cubes & fine mince',
  },
  Goat: {
    badge: 'Choma & Karanga',
    subtitle: 'Hand-trimmed ribs, leg roasts & tender bone-in stew cuts',
  },
  Chicken: {
    badge: 'Farm & Kienyeji',
    subtitle: 'Cleanly dressed whole birds, breast fillets & portioned cuts',
  },
  Pork: {
    badge: 'Prime Butcher Cuts',
    subtitle: 'Evenly portioned chops, spare ribs & crackling pork belly',
  },
};

export const FALLBACK_CATALOG_PRODUCTS: Product[] = [
  {
    id: 'beef',
    name: 'Prime Beef Cuts',
    category: 'Beef',
    description:
      'Freshly trimmed beef prepared to order for charcoal grilling, pan-searing, rich stews, and lean twice-ground mince.',
    cuts: [
      'T-Bone Steak',
      'Sirloin Steak',
      'Beef Fillet',
      'Beef Short Ribs',
      'Bone-In Stew Cubes',
      'Boneless Beef Cubes',
      'Lean Minced Beef',
      'Osso Buco (Beef Shank)',
    ],
    imageUrl: SITE_IMAGES.categories.beef,
    visible: true,
    sortOrder: 1,
  },
  {
    id: 'goat',
    name: 'Fresh Goat Cuts',
    category: 'Goat',
    description:
      'Tender Kenyan goat cuts neatly trimmed for weekend nyama choma, wet fry, karanga, and slow-simmered family stews.',
    cuts: [
      'Goat Choma Ribs',
      'Goat Leg (Whole / Portioned)',
      'Bone-In Goat Stew',
      'Goat Shoulder Chops',
      'Boneless Goat Cubes',
      'Goat Mince',
    ],
    imageUrl: SITE_IMAGES.categories.goat,
    visible: true,
    sortOrder: 2,
  },
  {
    id: 'chicken',
    name: 'Farm & Kienyeji Chicken',
    category: 'Chicken',
    description:
      'Cleanly dressed kienyeji and broiler chicken available whole, cut into kitchen portions, or trimmed into boneless fillets.',
    cuts: [
      'Whole Kienyeji Chicken',
      'Whole Dressed Broiler',
      'Chicken Breast Fillet',
      'Chicken Drumsticks',
      'Chicken Thighs',
      'Chicken Wings',
    ],
    imageUrl: SITE_IMAGES.categories.chicken,
    visible: true,
    sortOrder: 3,
  },
  {
    id: 'pork',
    name: 'Artisanal Pork Cuts',
    category: 'Pork',
    description:
      'Well-trimmed pork cuts portioned evenly for crispy pan chops, slow-roasted belly, barbecue ribs, and charcoal choma.',
    cuts: [
      'Center-Cut Pork Chops',
      'Pork Spare Ribs',
      'Pork Belly Strips',
      'Pork Tenderloin Fillet',
      'Pork Shoulder Roast',
      'Boneless Pork Cubes',
    ],
    imageUrl: SITE_IMAGES.categories.pork,
    visible: true,
    sortOrder: 4,
  },
];

/**
 * Returns live visible Firestore products when populated, seamlessly falling back
 * to the curated Victoria Butcheries catalog when Firestore has no product docs yet.
 */
export function resolveDisplayProducts(
  visibleProducts: Product[],
  rawProductsCount: number
): Product[] {
  if (visibleProducts.length > 0) {
    return visibleProducts;
  }
  // If admin explicitly hid every existing product in Firestore, respect empty visibility
  if (rawProductsCount > 0) {
    return [];
  }
  return FALLBACK_CATALOG_PRODUCTS;
}

