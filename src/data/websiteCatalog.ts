import type { MeatCategory, Product, WebsiteCategory } from '../types';

export interface WebsiteProductItem {
  id: string;
  name: string;
  category: WebsiteCategory;
  /** Internal legacy MeatCategory key kept strictly so shared Order types never break */
  dbCategory: MeatCategory;
  description: string;
  /** Verified real photo path under public/, or null to render the BrandedCutPlaceholder */
  photoSrc: string | null;
  objectPositionClass: string;
  featuredOnHome?: boolean;
}

export interface WebsiteCategoryGroup {
  id: string;
  category: WebsiteCategory;
  dbCategory: MeatCategory;
  subtitle: string;
  coverPhoto: string | null;
  coverPositionClass: string;
  items: WebsiteProductItem[];
}

export const WEBSITE_CATEGORIES: WebsiteCategory[] = [
  'Beef cuts',
  'Offal and soup',
  'Goat and mutton',
  'Poultry',
  'Fish',
];

export const WEBSITE_PRODUCTS: WebsiteProductItem[] = [
  // 1. Beef cuts (8)
  {
    id: 'beef-on-bone',
    name: 'Beef on Bone',
    category: 'Beef cuts',
    dbCategory: 'Beef',
    description: 'Richly marbled bone-in beef cuts ideal for hearty stews and slow braises.',
    photoSrc: '/new-media/photos/products/inspected-halved-beef-carcasses.jpg',
    objectPositionClass: 'object-[50%_38%]',
    featuredOnHome: true,
  },
  {
    id: 'topside',
    name: 'Topside',
    category: 'Beef cuts',
    dbCategory: 'Beef',
    description: 'Lean, tender boneless leg cut suited for roasting, slicing, and stews.',
    photoSrc: '/new-media/photos/products/chilled-counter-steaks-ribs.jpg',
    objectPositionClass: 'object-[64%_46%]',
  },
  {
    id: 'rump-steak',
    name: 'Rump Steak',
    category: 'Beef cuts',
    dbCategory: 'Beef',
    description: 'Deeply flavourful, cleanly trimmed hindquarter steak sliced to order.',
    photoSrc: '/new-media/photos/products/chilled-counter-steaks-ribs.jpg',
    objectPositionClass: 'object-[56%_58%]',
  },
  {
    id: 'beef-fillet',
    name: 'Beef Fillet',
    category: 'Beef cuts',
    dbCategory: 'Beef',
    description: 'Prized, buttery-tender boneless primal cut trimmed cleanly for grilling.',
    photoSrc: null,
    objectPositionClass: 'object-center',
  },
  {
    id: 'rib-eye',
    name: 'Rib Eye',
    category: 'Beef cuts',
    dbCategory: 'Beef',
    description: 'Juicy, well-marbled rib cut ideal for pan-searing and open-flame choma.',
    photoSrc: null,
    objectPositionClass: 'object-center',
  },
  {
    id: 't-bone',
    name: 'T-Bone',
    category: 'Beef cuts',
    dbCategory: 'Beef',
    description: 'Classic bone-in steak pairing tender fillet with rich strip loin.',
    photoSrc: '/new-media/posters/fresh-steaks-ribs-tray.jpg',
    objectPositionClass: 'object-[50%_55%]',
    featuredOnHome: true,
  },
  {
    id: 'osso-buco',
    name: 'Osso Buco',
    category: 'Beef cuts',
    dbCategory: 'Beef',
    description: 'Thick cross-cut beef shanks packed with marrow for rich pot braising.',
    photoSrc: '/new-media/photos/products/beef-shanks-marrow-prep.jpg',
    objectPositionClass: 'object-[35%_52%]',
  },
  {
    id: 'minced-beef',
    name: 'Minced Beef',
    category: 'Beef cuts',
    dbCategory: 'Beef',
    description: 'Freshly ground lean beef prepared daily for sauces, pies, and burgers.',
    photoSrc: '/new-media/photos/products/counter-chicken-mince-liver.jpg',
    objectPositionClass: 'object-[42%_28%]',
    featuredOnHome: true,
  },

  // 2. Offal and soup (5)
  {
    id: 'liver',
    name: 'Liver',
    category: 'Offal and soup',
    dbCategory: 'Beef',
    description: 'Fresh, tender beef liver cleaned and portioned cleanly for quick frying.',
    photoSrc: '/new-media/photos/products/chilled-counter-steaks-ribs.jpg',
    objectPositionClass: 'object-[18%_45%]',
    featuredOnHome: true,
  },
  {
    id: 'kidney',
    name: 'Kidney',
    category: 'Offal and soup',
    dbCategory: 'Beef',
    description: 'Freshly prepared kidneys trimmed and portioned cleanly to specification.',
    photoSrc: null,
    objectPositionClass: 'object-center',
  },
  {
    id: 'matumbo',
    name: 'Matumbo',
    category: 'Offal and soup',
    dbCategory: 'Beef',
    description: 'Thoroughly washed, tender tripe cut fresh for traditional Kenyan stews.',
    photoSrc: null,
    objectPositionClass: 'object-center',
  },
  {
    id: 'oxtail',
    name: 'Oxtail',
    category: 'Offal and soup',
    dbCategory: 'Beef',
    description: 'Jointed, richly marbled tail cuts suited for slow-simmered gravies.',
    photoSrc: null,
    objectPositionClass: 'object-center',
    featuredOnHome: true,
  },
  {
    id: 'soup-bones',
    name: 'Soup Bones',
    category: 'Offal and soup',
    dbCategory: 'Beef',
    description: 'Marrow-rich beef bones cleanly sawn for nourishing homemade broths.',
    photoSrc: '/new-media/photos/products/beef-shanks-marrow-prep.jpg',
    objectPositionClass: 'object-[68%_65%]',
  },

  // 3. Goat and mutton (1)
  {
    id: 'mutton-goat-meat',
    name: 'Mutton / Goat Meat',
    category: 'Goat and mutton',
    dbCategory: 'Goat',
    description: 'Freshly dressed local goat and tender mutton cut for choma and wet fry.',
    photoSrc: '/new-media/photos/products/hanging-goat-meat-carcasses.jpg',
    objectPositionClass: 'object-[50%_42%]',
    featuredOnHome: true,
  },

  // 4. Poultry (1)
  {
    id: 'capon',
    name: 'Capon',
    category: 'Poultry',
    dbCategory: 'Chicken',
    description: 'Plump, cleanly dressed whole capon suited for roasting or family pot dishes.',
    photoSrc: '/new-media/photos/products/counter-chicken-mince-liver.jpg',
    objectPositionClass: 'object-[24%_75%]',
    featuredOnHome: true,
  },

  // 5. Fish (2)
  {
    id: 'fish-fillet',
    name: 'Fish Fillet',
    category: 'Fish',
    dbCategory: 'Chicken',
    description: 'Boneless, cleanly trimmed white fish fillets ready for pan or oven cooking.',
    photoSrc: null,
    objectPositionClass: 'object-center',
  },
  {
    id: 'whole-tilapia',
    name: 'Whole Tilapia',
    category: 'Fish',
    dbCategory: 'Chicken',
    description: 'Fresh whole tilapia scaled, cleaned, and prepared to your kitchen notes.',
    photoSrc: null,
    objectPositionClass: 'object-center',
    featuredOnHome: true,
  },
];

const CATEGORY_META: Record<
  WebsiteCategory,
  {
    id: string;
    dbCategory: MeatCategory;
    subtitle: string;
    coverPhoto: string | null;
    coverPositionClass: string;
  }
> = {
  'Beef cuts': {
    id: 'beef-cuts',
    dbCategory: 'Beef',
    subtitle: 'Bone-in and boneless prime beef steaks, stews, shanks, and lean mince',
    coverPhoto: '/new-media/photos/products/chilled-counter-steaks-ribs.jpg',
    coverPositionClass: 'object-[50%_62%]',
  },
  'Offal and soup': {
    id: 'offal-and-soup',
    dbCategory: 'Beef',
    subtitle: 'Freshly cleaned offal cuts and marrow-rich bones for slow-simmered broths',
    coverPhoto: '/new-media/photos/products/beef-shanks-marrow-prep.jpg',
    coverPositionClass: 'object-[45%_58%]',
  },
  'Goat and mutton': {
    id: 'goat-and-mutton',
    dbCategory: 'Goat',
    subtitle: 'Fresh local goat and tender mutton portioned to your kitchen specification',
    coverPhoto: '/new-media/photos/products/hanging-goat-meat-carcasses.jpg',
    coverPositionClass: 'object-[50%_42%]',
  },
  Poultry: {
    id: 'poultry',
    dbCategory: 'Chicken',
    subtitle: 'Cleanly dressed whole capon poultry prepared chilled for your kitchen',
    coverPhoto: '/new-media/photos/products/counter-chicken-mince-liver.jpg',
    coverPositionClass: 'object-[24%_75%]',
  },
  Fish: {
    id: 'fish',
    dbCategory: 'Chicken',
    subtitle: 'Fresh boneless fish fillets and cleaned whole tilapia cut to order',
    coverPhoto: null,
    coverPositionClass: 'object-center',
  },
};

export const WEBSITE_CATEGORY_GROUPS: WebsiteCategoryGroup[] = WEBSITE_CATEGORIES.map(
  (category, idx) => {
    const meta = CATEGORY_META[category];
    const items = WEBSITE_PRODUCTS.filter((p) => p.category === category);
    void idx;
    return {
      id: meta.id,
      category,
      dbCategory: meta.dbCategory,
      subtitle: meta.subtitle,
      coverPhoto: meta.coverPhoto,
      coverPositionClass: meta.coverPositionClass,
      items,
    };
  }
);

export function getHomeHighlightProducts(): WebsiteProductItem[] {
  return WEBSITE_PRODUCTS.filter((p) => p.featuredOnHome);
}

/**
 * Adapts the 5 website category groups into `Product[]` for the slide-out
 * weight & butcher-notes Order Enquiry builder without touching `/admin` or Firestore.
 */
export function getWebsiteInquiryCatalogGroups(): Product[] {
  return WEBSITE_CATEGORY_GROUPS.map((group, idx) => ({
    id: group.id,
    name: group.category,
    category: group.dbCategory,
    websiteCategory: group.category,
    description: group.subtitle,
    cuts: group.items.map((item) => item.name),
    imageUrl: group.coverPhoto ?? '',
    visible: true,
    sortOrder: idx + 1,
  }));
}

export function findWebsiteCategoryForCut(cutName: string): WebsiteCategory | undefined {
  const normalized = cutName.trim().toLowerCase();
  const match = WEBSITE_PRODUCTS.find((p) => p.name.toLowerCase() === normalized);
  return match?.category;
}
