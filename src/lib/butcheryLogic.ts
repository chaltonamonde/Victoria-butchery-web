import type {
  CartItem,
  CheckoutFormInput,
  ClientOrderInquiryInput,
  ClientOrderValidationErrors,
  ClientType,
  DailySalesSummary,
  ExportDeliveryCalculatorInput,
  ExportDeliveryEstimate,
  ExportDeliveryZoneConfig,
  ExportDeliveryZoneId,
  ExportFrequency,
  ExportInquiryInput,
  ExportInquiryValidationErrors,
  ExportPackagingType,
  ExportStorageState,
  MeatCategory,
  Order,
  OrderItem,
  OrderStatus,
  Product,
  ValidationErrors,
} from '../types';

export const BUSINESS_INFO = {
  name: 'Victoria Butcheries Limited',
  shortName: 'Victoria Butcheries',
  tagline: 'Quality Meat, Freshness and Excellence You Can Trust',
  email: 'victoriabutcherieslimited@gmail.com',
  primaryPhoneDisplay: '0719 888 245',
  secondaryPhoneDisplay: '0115 593 115',
  primaryPhoneRaw: '0719888245',
  secondaryPhoneRaw: '0115593115',
  primaryWhatsApp: '254719888245',
  secondaryWhatsApp: '254115593115',
} as const;

export const MEAT_CATEGORIES: MeatCategory[] = ['Beef', 'Goat', 'Chicken'];

export const PRESET_WEIGHTS_KG = [0.5, 1, 2, 5] as const;

export const DELIVERY_ZONES = [
  'Nairobi & Metropolitan',
  'Kiambu, Thika & Central Kenya',
  'Nakuru, Naivasha & Rift Valley',
  'Mombasa, Kilifi & Coast',
  'Kisumu & Western Kenya',
  'Eldoret & North Rift',
  'Machakos, Kitengela & Eastern',
  'Nyeri, Nanyuki & Mt. Kenya',
  'Other Town in Kenya (Confirm on Call)',
] as const;

export const DELIVERY_SLOTS = [
  'ASAP (Confirmed on Call)',
  'Morning (8:00 AM – 11:00 AM)',
  'Afternoon (12:00 PM – 4:00 PM)',
  'Evening (4:00 PM – 7:00 PM)',
] as const;

export const ORDER_STATUS_WORKFLOW: OrderStatus[] = [
  'New',
  'Called',
  'Confirmed',
  'Delivered',
  'Cancelled',
];

export const ORDER_STATUS_META: Record<
  OrderStatus,
  {
    label: string;
    textClass: string;
    bgClass: string;
    borderClass: string;
    dotClass: string;
  }
> = {
  New: {
    label: 'New',
    textClass: 'text-[#1D4ED8] dark:text-[#93C5FD]',
    bgClass: 'bg-[#EFF6FF] dark:bg-[#1E3A8A]/35',
    borderClass: 'border-[#BFDBFE] dark:border-[#3B82F6]/45',
    dotClass: 'bg-[#2563EB] dark:bg-[#60A5FA]',
  },
  Called: {
    label: 'Called',
    textClass: 'text-[#B45309] dark:text-[#FCD34D]',
    bgClass: 'bg-[#FFFBEB] dark:bg-[#78350F]/35',
    borderClass: 'border-[#FDE68A] dark:border-[#F59E0B]/45',
    dotClass: 'bg-[#D97706] dark:bg-[#FBBF24]',
  },
  Confirmed: {
    label: 'Confirmed',
    textClass: 'text-[#6D28D9] dark:text-[#C4B5FD]',
    bgClass: 'bg-[#F5F3FF] dark:bg-[#4C1D95]/35',
    borderClass: 'border-[#DDD6FE] dark:border-[#8B5CF6]/45',
    dotClass: 'bg-[#7C3AED] dark:bg-[#A78BFA]',
  },
  Delivered: {
    label: 'Delivered',
    textClass: 'text-[#15803D] dark:text-[#86EFAC]',
    bgClass: 'bg-[#F0FDF4] dark:bg-[#14532D]/35',
    borderClass: 'border-[#BBF7D0] dark:border-[#22C55E]/45',
    dotClass: 'bg-[#16A34A] dark:bg-[#4ADE80]',
  },
  Cancelled: {
    label: 'Cancelled',
    textClass: 'text-[#525252] dark:text-[#D4D4D8]',
    bgClass: 'bg-[#F5F5F4] dark:bg-[#27272A]',
    borderClass: 'border-[#E7E5E4] dark:border-[#3F3F46]',
    dotClass: 'bg-[#737373] dark:bg-[#A1A1AA]',
  },
};

/**
 * Safely maps both current and legacy order status strings into the canonical 5-state workflow.
 */
export function normalizeOrderStatus(raw: unknown): OrderStatus {
  const value = String(raw ?? '').trim();
  switch (value) {
    case 'New':
    case 'Pending':
      return 'New';
    case 'Called':
      return 'Called';
    case 'Confirmed':
    case 'Confirmed & Cutting':
    case 'Out for Delivery':
      return 'Confirmed';
    case 'Delivered':
    case 'Completed':
      return 'Delivered';
    case 'Cancelled':
      return 'Cancelled';
    default:
      return 'New';
  }
}

/**
 * Normalizes any valid Kenyan phone input (07..., 01..., +254..., 254...) to canonical 254XXXXXXXXX digits.
 */
export function normalizeKenyanPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('254') && digits.length >= 12) {
    return digits.slice(0, 12);
  }
  if (digits.startsWith('0') && digits.length >= 10) {
    return `254${digits.slice(1, 10)}`;
  }
  if ((digits.startsWith('7') || digits.startsWith('1')) && digits.length >= 9) {
    return `254${digits.slice(0, 9)}`;
  }
  return digits;
}

export function roundWeightKg(weight: number): number {
  if (!Number.isFinite(weight) || weight < 0) return 0;
  return Math.round(weight * 100) / 100;
}

export function formatKg(weightKg: number): string {
  const safe = roundWeightKg(weightKg);
  return `${safe % 1 === 0 ? safe.toFixed(1) : safe.toFixed(2).replace(/0$/, '')} kg`;
}

export function getVisibleProducts(products: Product[]): Product[] {
  return [...products]
    .filter((product) => product.visible)
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
}

export function canOrderWeight(requestedWeightKg: number): { allowed: boolean; reason?: string } {
  if (!Number.isFinite(requestedWeightKg) || requestedWeightKg <= 0) {
    return { allowed: false, reason: 'Enter a valid weight above 0 kg.' };
  }
  if (requestedWeightKg < 0.25) {
    return { allowed: false, reason: 'Minimum order weight is 0.25 kg.' };
  }
  if (requestedWeightKg > 10000) {
    return { allowed: false, reason: 'Maximum order weight is 10,000 kg per cut.' };
  }
  return { allowed: true };
}

export function calculateCartTotals(items: CartItem[]): {
  totalWeightKg: number;
} {
  const totalWeightKg = roundWeightKg(
    items.reduce((sum, item) => sum + item.weightKg, 0)
  );
  return { totalWeightKg };
}

export function calculateOrderTotalWeightKg(items: Pick<OrderItem, 'weightKg'>[]): number {
  return roundWeightKg(items.reduce((sum, item) => sum + item.weightKg, 0));
}

export function generatePublicOrderNumber(sequence: number, now: Date = new Date()): string {
  if (!Number.isSafeInteger(sequence) || sequence < 1) {
    throw new Error('Order sequence must be a positive safe integer.');
  }
  return `VBL-${now.getUTCFullYear()}-${sequence}`;
}

export function validateCheckoutForm(form: CheckoutFormInput): ValidationErrors {
  const errors: ValidationErrors = {};
  if (!form.customerName.trim() || form.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name or business name.';
  }
  const cleanedPhone = form.customerPhone.replace(/[\s\-()]/g, '');
  if (!/^(?:\+?254|0)[17]\d{8}$/.test(cleanedPhone)) {
    errors.customerPhone = 'Enter a valid Kenyan phone number (e.g. 0712 345 678 or 0115 593 115).';
  }
  if (form.county.trim().length < 2 || form.county.trim().length > 80) {
    errors.county = 'Enter your county (2–80 characters).';
  }
  if (!form.deliveryZone.trim()) {
    errors.deliveryZone = 'Select a delivery region.';
  }
  if (!form.deliveryAddress.trim() || form.deliveryAddress.trim().length < 4) {
    errors.deliveryAddress = 'Enter your town, estate, building, or landmark.';
  }
  if (!form.deliveryDate.trim()) {
    errors.deliveryDate = 'Choose a delivery date.';
  }
  if (form.orderNotes.trim().length > 500) {
    errors.orderNotes = 'Order notes must be 500 characters or fewer.';
  }
  return errors;
}

export function applyOrderStatusTransition(order: Order, nextStatus: OrderStatus): Order {
  if (order.status === nextStatus) {
    return order;
  }

  const deliveredAt =
    nextStatus === 'Delivered'
      ? order.deliveredAt ?? new Date().toISOString()
      : null;

  return { ...order, status: nextStatus, deliveredAt };
}

export function calculateDailySalesSummary(orders: Order[], referenceDate: Date = new Date()): DailySalesSummary {
  const todayIso = referenceDate.toISOString().slice(0, 10);
  const kgByCategory: Record<MeatCategory, number> = {
    Beef: 0,
    Goat: 0,
    Chicken: 0,
  };

  let totalOrdersToday = 0;
  let activeOrdersToday = 0;
  let totalKgSold = 0;

  for (const order of orders) {
    const orderDay = order.createdAt.slice(0, 10);
    if (orderDay !== todayIso) continue;
    totalOrdersToday += 1;
    if (order.status === 'Cancelled') continue;
    activeOrdersToday += 1;
    for (const item of order.items) {
      totalKgSold = roundWeightKg(totalKgSold + item.weightKg);
      kgByCategory[item.category] = roundWeightKg(kgByCategory[item.category] + item.weightKg);
    }
  }

  return {
    totalOrdersToday,
    activeOrdersToday,
    totalKgSold,
    kgByCategory,
  };
}

export function formatOrderSlipText(order: Order): string {
  const totalWeightKg = calculateOrderTotalWeightKg(order.items);
  const lines: string[] = [
    `*${BUSINESS_INFO.name.toUpperCase()}*`,
    BUSINESS_INFO.tagline,
    `--------------------------------`,
    `Order ID: ${order.orderNumber}`,
    `Client Type: ${order.clientType}`,
    `Date: ${new Date(order.createdAt).toLocaleString('en-KE', {
      dateStyle: 'medium',
      timeStyle: 'short',
    })}`,
    `Status: ${order.status}`,
    ``,
    `*CUSTOMER DETAILS*`,
    `Name: ${order.customerName}`,
    `Phone: ${order.customerPhone}`,
    `County: ${order.county}`,
    `Location: ${order.deliveryZone} — ${order.area}`,
  ];

  if (order.deliveryInstructions.trim()) {
    lines.push(`Drop-off Note: ${order.deliveryInstructions.trim()}`);
  }

  lines.push(
    `Delivery Slot: ${order.deliveryDate} (${order.deliverySlot})`,
    ``,
    `*ORDER ITEMS*`
  );

  for (const item of order.items) {
    const categoryLabel = item.displayCategory ?? item.category;
    lines.push(`• ${item.productName} (${categoryLabel}) — ${formatKg(item.weightKg)}`);
    if (item.prepNotes.trim()) {
      lines.push(`   Prep: ${item.prepNotes.trim()}`);
    }
  }

  if (order.orderNotes.trim()) {
    lines.push(``, `Notes: ${order.orderNotes.trim()}`);
  }

  lines.push(
    ``,
    totalWeightKg > 0
      ? `*TOTAL ENQUIRY WEIGHT: ${formatKg(totalWeightKg)}*`
      : `*QUANTITY: To be confirmed on call*`,
    `--------------------------------`,
    `Our team will call to confirm cut availability, preparation, and delivery details.`,
    `Dispatch Contacts: ${BUSINESS_INFO.primaryPhoneDisplay} / ${BUSINESS_INFO.secondaryPhoneDisplay}`,
    `Email: ${BUSINESS_INFO.email}`
  );

  return lines.join('\n');
}

export function generateWebsiteEnquiryReference(now: Date = new Date()): string {
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, '');
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  return `VBL-ENQ-${datePart}-${randomSuffix}`;
}

export function buildWhatsAppOrderUrl(order: Order, whatsappNumber: string = BUSINESS_INFO.primaryWhatsApp): string {
  const text = formatOrderSlipText(order);
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function buildEmailOrderUrl(order: Order): string {
  const totalWeightKg = calculateOrderTotalWeightKg(order.items);
  const weightSuffix = totalWeightKg > 0 ? ` (${formatKg(totalWeightKg)})` : '';
  const subject = `Order Enquiry ${order.orderNumber} — ${order.customerName}${weightSuffix}`;
  const body = formatOrderSlipText(order).replace(/\*/g, '');
  return `mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function buildWhatsAppInquiryUrl(
  message: string = `Hello ${BUSINESS_INFO.name}, I would like to place a fresh meat order.`,
  whatsappNumber: string = BUSINESS_INFO.primaryWhatsApp
): string {
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export function buildBulkOrderWhatsAppUrl(
  whatsappNumber: string = BUSINESS_INFO.primaryWhatsApp
): string {
  const message = `Hello ${BUSINESS_INFO.name}, I would like to inquire about a bulk meat order for a hotel or supermarket.`;
  return buildWhatsAppInquiryUrl(message, whatsappNumber);
}

export function getProductsForCategory(
  products: Product[],
  category: MeatCategory,
  includeHidden: boolean = false
): Product[] {
  return products
    .filter(
      (product) =>
        product.category === category && (includeHidden || product.visible)
    )
    .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
}

export function getDefaultCutForCategory(
  products: Product[],
  category: MeatCategory
): Product | null {
  const categoryProducts = getProductsForCategory(products, category);
  return categoryProducts.find((product) => product.cuts.length > 0) ?? null;
}

export const CLIENT_TYPES: ClientType[] = ['Household', 'Hotel', 'Supermarket'];

export const MAX_ORDER_LINE_ITEMS = 25;

export function validateClientOrderInquiry(
  input: ClientOrderInquiryInput
): ClientOrderValidationErrors {
  const errors: ClientOrderValidationErrors = {};
  if (!input.contactName.trim() || input.contactName.trim().length < 2) {
    errors.contactName = 'Please enter your name or business name.';
  }
  const cleanedPhone = input.phone.replace(/[\s\-()]/g, '');
  if (!/^(?:\+?254|0)[17]\d{8}$/.test(cleanedPhone)) {
    errors.phone = 'Enter a valid Kenyan phone number (e.g. 0712 345 678 or 0115 593 115).';
  }
  if (input.county.trim().length < 2 || input.county.trim().length > 80) {
    errors.county = 'Enter your county (2–80 characters).';
  }
  if (!input.deliveryZone.trim()) {
    errors.deliveryZone = 'Select a region in Kenya.';
  }
  if (!input.locationDetails.trim() || input.locationDetails.trim().length < 3) {
    errors.locationDetails = 'Enter your town, estate, or business location.';
  }
  const hasStructuredItems = Array.isArray(input.items) && input.items.length > 0;
  if (
    (!hasStructuredItems && (!input.orderNotes.trim() || input.orderNotes.trim().length < 5)) ||
    input.orderNotes.trim().length > 500
  ) {
    errors.orderNotes = hasStructuredItems
      ? 'Additional notes must be 500 characters or fewer.'
      : 'Add at least one cut above or share the cuts and quantities you need (5-500 characters).';
  }
  if (!hasStructuredItems && !input.categories.length) {
    errors.categories = 'Select at least one meat category or add specific cuts.';
  }
  return errors;
}

export function formatClientOrderInquiryText(input: ClientOrderInquiryInput): string {
  const hasStructuredItems = Array.isArray(input.items) && input.items.length > 0;
  const derivedCategories = hasStructuredItems
    ? Array.from(new Set(input.items!.map((item) => item.displayCategory ?? item.category)))
    : input.displayCategories ?? input.categories;
  const categoriesLabel =
    derivedCategories.length > 0 ? derivedCategories.join(', ') : 'To be confirmed on call';

  const lines: string[] = [
    `*${BUSINESS_INFO.name.toUpperCase()}*`,
    BUSINESS_INFO.tagline,
    `Client Type: ${input.clientType}`,
    `--------------------------------`,
    `Name / Business: ${input.contactName.trim()}`,
    `Phone: ${input.phone.trim()}`,
    `County: ${input.county.trim()}`,
    `Region: ${input.deliveryZone}`,
    `Location: ${input.locationDetails.trim()}`,
    `Selection: ${categoriesLabel}`,
  ];

  if (hasStructuredItems) {
    const totalKg = calculateOrderTotalWeightKg(input.items!);
    lines.push(``, `*ENQUIRY ITEMS (${formatKg(totalKg)} total)*`);
    for (const item of input.items!) {
      const catLabel = item.displayCategory ?? item.category;
      lines.push(`• ${item.productName} (${catLabel}) — ${formatKg(item.weightKg)}`);
      if (item.prepNotes.trim()) {
        lines.push(`   Prep: ${item.prepNotes.trim()}`);
      }
    }
  }

  if (input.orderNotes.trim()) {
    lines.push(``, `Additional Notes:`, input.orderNotes.trim());
  }

  lines.push(
    `--------------------------------`,
    `Dispatch Contacts: ${BUSINESS_INFO.primaryPhoneDisplay} / ${BUSINESS_INFO.secondaryPhoneDisplay}`,
    `Email: ${BUSINESS_INFO.email}`
  );

  return lines.join('\n');
}

export function buildClientOrderWhatsAppUrl(
  input: ClientOrderInquiryInput,
  whatsappNumber: string = BUSINESS_INFO.primaryWhatsApp
): string {
  const text = formatClientOrderInquiryText(input);
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function buildClientOrderEmailUrl(input: ClientOrderInquiryInput): string {
  const subject = `${input.clientType} Order Inquiry — ${input.contactName.trim()}`;
  const body = formatClientOrderInquiryText(input).replace(/\*/g, '');
  return `mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export const EXPORT_STORAGE_STATES: ExportStorageState[] = [
  'Chilled (0°C to 4°C Air Freight)',
  'Blast Frozen (-18°C)',
  'Both Chilled & Frozen',
];

export const EXPORT_PACKAGING_TYPES: ExportPackagingType[] = [
  'Whole / Half Carcasses',
  'Vacuum-Packed Primal Cuts',
  'Portioned Retail / Hospitality Cuts',
  'Custom Buyer Specification',
];

export const EXPORT_FREQUENCIES: ExportFrequency[] = [
  'Trial / One-Off Consignment',
  'Weekly Air Schedule',
  'Bi-Weekly',
  'Monthly Contract',
];

export const INDICATIVE_KES_PER_USD = 129;

export const EXPORT_DELIVERY_ZONES: ExportDeliveryZoneConfig[] = [
  {
    id: 'middle-east-gcc',
    label: 'Middle East & GCC Air Cargo',
    regionExamples: 'UAE (DXB/AUH) · Qatar (DOH) · Saudi Arabia · Oman · Kuwait · Bahrain',
    defaultCountry: 'United Arab Emirates',
    defaultCityOrPort: 'Dubai International Airport (DXB)',
    transitLabel: 'Direct NBO chilled / frozen air-cargo flight',
    baseHandlingKes: 28000,
    ratePerKgKes: 460,
    minChargeableKg: 100,
    onlineDispatchDoorFeeKes: 9500,
  },
  {
    id: 'east-central-africa',
    label: 'East & Central Africa Cross-Border',
    regionExamples: 'Uganda · Rwanda · DRC (Goma/Kinshasa) · South Sudan (Juba) · Tanzania',
    defaultCountry: 'Uganda',
    defaultCityOrPort: 'Kampala / Entebbe',
    transitLabel: '24–72 hrs refrigerated truck or regional air freight',
    baseHandlingKes: 14500,
    ratePerKgKes: 240,
    minChargeableKg: 50,
    onlineDispatchDoorFeeKes: 6500,
  },
  {
    id: 'europe-uk',
    label: 'Europe & United Kingdom Air Cargo',
    regionExamples: 'United Kingdom (LHR) · EU Airports · Specialty Wholesale Hubs',
    defaultCountry: 'United Kingdom',
    defaultCityOrPort: 'London Heathrow (LHR)',
    transitLabel: 'Scheduled NBO international cold-chain air cargo',
    baseHandlingKes: 38000,
    ratePerKgKes: 640,
    minChargeableKg: 100,
    onlineDispatchDoorFeeKes: 11500,
  },
  {
    id: 'asia-global',
    label: 'Asia & Global International Air Cargo',
    regionExamples: 'Asia-Pacific · North America · Other International Ports',
    defaultCountry: 'Singapore',
    defaultCityOrPort: 'Changi Airfreight Centre (SIN)',
    transitLabel: 'Long-haul temperature-logged international air freight',
    baseHandlingKes: 44000,
    ratePerKgKes: 760,
    minChargeableKg: 100,
    onlineDispatchDoorFeeKes: 12500,
  },
  {
    id: 'kenya-online',
    label: 'Kenya Online & Upcountry Express Delivery',
    regionExamples: 'Nairobi Metro · Mombasa · Kisumu · Nakuru · Eldoret · Nanyuki',
    defaultCountry: 'Kenya',
    defaultCityOrPort: 'Nairobi / Nationwide Express',
    transitLabel: 'Same-day Nairobi or next-day insulated upcountry dispatch',
    baseHandlingKes: 650,
    ratePerKgKes: 45,
    minChargeableKg: 5,
    onlineDispatchDoorFeeKes: 450,
  },
];

const PACKAGING_RATES_PER_KG_KES: Record<ExportPackagingType, number> = {
  'Whole / Half Carcasses': 35,
  'Vacuum-Packed Primal Cuts': 65,
  'Portioned Retail / Hospitality Cuts': 85,
  'Custom Buyer Specification': 75,
};

const COLD_CHAIN_SURCHARGE_RATE: Record<ExportStorageState, number> = {
  'Chilled (0°C to 4°C Air Freight)': 0.12,
  'Blast Frozen (-18°C)': 0,
  'Both Chilled & Frozen': 0.15,
};

export function formatKes(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  return `KES ${rounded.toLocaleString('en-KE')}`;
}

export function formatUsd(amount: number): string {
  const rounded = Math.max(0, Math.round(amount));
  return `USD ${rounded.toLocaleString('en-US')}`;
}

export function getExportDeliveryZone(
  zoneId: ExportDeliveryZoneId
): ExportDeliveryZoneConfig {
  return (
    EXPORT_DELIVERY_ZONES.find((zone) => zone.id === zoneId) ??
    EXPORT_DELIVERY_ZONES[0]
  );
}

/**
 * Pure calculator for extra online delivery, cold-chain packaging, export handling, and freight charges.
 * Base meat prices are quoted separately based on daily market/carcass specification.
 */
export function calculateExportDeliveryEstimate(
  input: ExportDeliveryCalculatorInput
): ExportDeliveryEstimate {
  const zone = getExportDeliveryZone(input.zoneId);
  const safeWeight = Number.isFinite(input.weightKg) && input.weightKg > 0
    ? roundWeightKg(Math.min(25000, Math.max(1, input.weightKg)))
    : zone.minChargeableKg;

  const chargeableWeightKg = Math.max(safeWeight, zone.minChargeableKg);
  const baseFreightKes = Math.round(chargeableWeightKg * zone.ratePerKgKes);

  let volumeDiscountPercent = 0;
  if (chargeableWeightKg >= 2500) {
    volumeDiscountPercent = 18;
  } else if (chargeableWeightKg >= 1000) {
    volumeDiscountPercent = 12;
  } else if (chargeableWeightKg >= 250) {
    volumeDiscountPercent = 6;
  }

  const volumeDiscountKes = Math.round((baseFreightKes * volumeDiscountPercent) / 100);
  const netFreightKes = Math.max(0, baseFreightKes - volumeDiscountKes);

  const coldChainRate = COLD_CHAIN_SURCHARGE_RATE[input.storageState] ?? 0;
  const coldChainSurchargeKes = Math.round(netFreightKes * coldChainRate);

  const packagingRate = PACKAGING_RATES_PER_KG_KES[input.packagingType] ?? 65;
  const packagingFeeKes = Math.round(chargeableWeightKg * packagingRate);

  const documentationAndHandlingKes = zone.baseHandlingKes;
  const onlineDispatchFeeKes = input.includeOnlineDoorDispatch
    ? zone.onlineDispatchDoorFeeKes
    : 0;

  const totalExtraChargesKes =
    netFreightKes +
    coldChainSurchargeKes +
    packagingFeeKes +
    documentationAndHandlingKes +
    onlineDispatchFeeKes;

  const totalExtraChargesUsd = Math.max(
    1,
    Math.round(totalExtraChargesKes / INDICATIVE_KES_PER_USD)
  );
  const effectivePerKgKes = Math.round(totalExtraChargesKes / chargeableWeightKg);

  return {
    zone,
    requestedWeightKg: safeWeight,
    chargeableWeightKg,
    baseFreightKes,
    volumeDiscountPercent,
    volumeDiscountKes,
    netFreightKes,
    coldChainSurchargeKes,
    packagingFeeKes,
    documentationAndHandlingKes,
    onlineDispatchFeeKes,
    totalExtraChargesKes,
    totalExtraChargesUsd,
    effectivePerKgKes,
  };
}

export function generateExportInquiryReference(now: Date = new Date()): string {
  const year = now.getUTCFullYear();
  const month = String(now.getUTCMonth() + 1).padStart(2, '0');
  const day = String(now.getUTCDate()).padStart(2, '0');
  const stamp = String(now.getTime()).slice(-4);
  return `VBL-EXP-${year}${month}${day}-${stamp}`;
}

export function validateExportInquiry(
  input: ExportInquiryInput
): ExportInquiryValidationErrors {
  const errors: ExportInquiryValidationErrors = {};

  if (!input.companyName.trim() || input.companyName.trim().length < 2) {
    errors.companyName = 'Enter your company, hotel, store, or buyer name.';
  }
  if (!input.contactName.trim() || input.contactName.trim().length < 2) {
    errors.contactName = 'Enter the primary contact person’s full name.';
  }
  const cleanEmail = input.email.trim();
  if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
    errors.email = 'Enter a valid international business or personal email address.';
  }

  const digitsOnly = input.internationalPhone.replace(/\D/g, '');
  if (digitsOnly.length < 7 || digitsOnly.length > 16) {
    errors.internationalPhone =
      'Enter a valid international phone / WhatsApp number with country code (e.g. +971 50 123 4567).';
  }

  if (!input.destinationCountry.trim() || input.destinationCountry.trim().length < 2) {
    errors.destinationCountry = 'Enter the destination country.';
  }
  if (!input.destinationCityOrPort.trim() || input.destinationCityOrPort.trim().length < 2) {
    errors.destinationCityOrPort = 'Enter the destination city, airport, or port.';
  }
  if (!input.categories.length) {
    errors.categories = 'Select at least one meat line for export.';
  }
  if (!input.estimatedVolume.trim() || input.estimatedVolume.trim().length < 2) {
    errors.estimatedVolume = 'Enter your estimated consignment volume (e.g. 500 kg, 2 Tonnes).';
  }
  if (input.specificationNotes.trim().length > 800) {
    errors.specificationNotes = 'Specification notes must be 800 characters or fewer.';
  }

  return errors;
}

export function formatExportInquiryText(
  input: ExportInquiryInput,
  referenceCode: string
): string {
  const lines: string[] = [
    `*${BUSINESS_INFO.name.toUpperCase()} — INTERNATIONAL EXPORT DESK*`,
    `Export Inquiry Ref: ${referenceCode}`,
    `Program Status: Early Trade Partner Inquiry (Exports Launching Soon)`,
    `--------------------------------`,
    `*BUYER & DESTINATION*`,
    `Company / Buyer: ${input.companyName.trim()}`,
    `Contact Person: ${input.contactName.trim()}`,
    `Phone / WhatsApp: ${input.internationalPhone.trim()}`,
    `Email: ${input.email.trim()}`,
    `Destination Country: ${input.destinationCountry.trim()}`,
    `City / Airport / Port: ${input.destinationCityOrPort.trim()}`,
    ``,
    `*CONSIGNMENT SPECIFICATIONS*`,
    `Meat Lines: ${input.categories.join(', ')}`,
    `Cut & Packaging Format: ${input.packagingType}`,
    `Temperature Regime: ${input.storageState}`,
    `Estimated Volume: ${input.estimatedVolume.trim()}`,
    `Shipment Frequency: ${input.frequency}`,
  ];

  if (input.deliveryEstimateSummary?.trim()) {
    lines.push(
      ``,
      `*ESTIMATED EXTRA ONLINE / EXPORT DELIVERY CHARGES*`,
      input.deliveryEstimateSummary.trim(),
      `(Note: Logistics, cold-chain packaging & export handling estimates exclude product quotes; formal terms confirmed upon enquiry.)`
    );
  }

  if (input.specificationNotes.trim()) {
    lines.push(``, `*CERTIFICATION, HALAL & CUT NOTES*`, input.specificationNotes.trim());
  }

  lines.push(
    `--------------------------------`,
    `Export Desk Contacts: +${BUSINESS_INFO.primaryWhatsApp} / +${BUSINESS_INFO.secondaryWhatsApp}`,
    `Email: ${BUSINESS_INFO.email}`
  );

  return lines.join('\n');
}

export function buildExportWhatsAppUrl(
  input: ExportInquiryInput,
  referenceCode: string,
  whatsappNumber: string = BUSINESS_INFO.primaryWhatsApp
): string {
  const text = formatExportInquiryText(input, referenceCode);
  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function buildExportEmailUrl(
  input: ExportInquiryInput,
  referenceCode: string
): string {
  const subject = `International Meat Export Inquiry [${referenceCode}] — ${input.companyName.trim()} (${input.destinationCountry.trim()})`;
  const body = formatExportInquiryText(input, referenceCode).replace(/\*/g, '');
  return `mailto:${BUSINESS_INFO.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export type TabNavAction = 'next' | 'prev' | 'first' | 'last';

export function getNextTabIndex(
  currentIndex: number,
  totalTabs: number,
  action: TabNavAction
): number {
  if (totalTabs <= 0) return 0;
  const safeCurrent = ((currentIndex % totalTabs) + totalTabs) % totalTabs;
  switch (action) {
    case 'next':
      return (safeCurrent + 1) % totalTabs;
    case 'prev':
      return (safeCurrent - 1 + totalTabs) % totalTabs;
    case 'first':
      return 0;
    case 'last':
      return totalTabs - 1;
  }
}

export function resolveHorizontalSwipe(
  deltaX: number,
  deltaY: number,
  thresholdPx: number = 44
): 'next' | 'prev' | null {
  if (!Number.isFinite(deltaX) || !Number.isFinite(deltaY)) return null;
  const absX = Math.abs(deltaX);
  const absY = Math.abs(deltaY);
  if (absX < thresholdPx) return null;
  // Ignore mostly vertical scroll gestures
  if (absX <= absY * 1.2) return null;
  return deltaX < 0 ? 'next' : 'prev';
}
