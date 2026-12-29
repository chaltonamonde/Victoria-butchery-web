export type MeatCategory = 'Beef' | 'Goat' | 'Chicken';

export type WebsiteCategory =
  | 'Beef cuts'
  | 'Offal and soup'
  | 'Goat and mutton'
  | 'Poultry'
  | 'Fish';

export type OrderStatus =
  | 'New'
  | 'Called'
  | 'Confirmed'
  | 'Delivered'
  | 'Cancelled';

export type OrderSource = 'cart' | 'inquiry';

export type AdminSection =
  | 'dashboard'
  | 'orders'
  | 'messages'
  | 'customers'
  | 'products';

export type DispatchChannel = 'whatsapp' | 'email';

export type DeliveryTimeSlot =
  | 'ASAP (Confirmed on Call)'
  | 'Morning (8:00 AM – 11:00 AM)'
  | 'Afternoon (12:00 PM – 4:00 PM)'
  | 'Evening (4:00 PM – 7:00 PM)';

export interface Product {
  id: string;
  name: string;
  category: MeatCategory;
  websiteCategory?: WebsiteCategory;
  description: string;
  cuts: string[];
  imageUrl: string;
  visible: boolean;
  sortOrder?: number;
}

export interface CartItem {
  id: string;
  productId: string;
  productName: string;
  category: MeatCategory;
  displayCategory?: WebsiteCategory;
  weightKg: number;
  prepNotes: string;
}

export interface OrderItem {
  productId: string;
  productName: string;
  category: MeatCategory;
  displayCategory?: WebsiteCategory;
  weightKg: number;
  prepNotes: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  sequence: number;
  orderYear: number;
  source: OrderSource;
  clientType: ClientType;
  createdAt: string; // ISO string
  updatedAt: string;
  deliveredAt?: string | null;
  customerName: string;
  customerPhone: string;
  customerPhoneNormalized: string;
  county: string;
  area: string;
  deliveryZone: string;
  deliveryAddress: string;
  deliveryInstructions: string;
  deliveryDate: string;
  deliverySlot: DeliveryTimeSlot;
  channel: DispatchChannel;
  items: OrderItem[];
  orderNotes: string;
  internalNotes: string;
  updatedByUid: string;
  updatedByName: string;
  status: OrderStatus;
}

export interface OrderInternalNotes {
  text: string;
  updatedByUid: string;
  updatedByName: string;
  updatedAtMs: number;
}

export interface CheckoutFormInput {
  clientType: ClientType;
  customerName: string;
  customerPhone: string;
  county: string;
  deliveryZone: string;
  deliveryAddress: string;
  deliveryInstructions: string;
  orderNotes: string;
  deliveryDate: string;
  deliverySlot: DeliveryTimeSlot;
  channel: DispatchChannel;
}

export interface ValidationErrors {
  customerName?: string;
  customerPhone?: string;
  county?: string;
  deliveryZone?: string;
  deliveryAddress?: string;
  orderNotes?: string;
  deliveryDate?: string;
}

export interface DailySalesSummary {
  totalOrdersToday: number;
  activeOrdersToday: number;
  totalKgSold: number;
  kgByCategory: Record<MeatCategory, number>;
}

export interface CustomerRecord {
  phoneNormalized: string;
  customerName: string;
  customerPhone: string;
  clientType: ClientType;
  orderCount: number;
  lastOrderAt: string;
  updatedAt: string;
}

export type ClientType = 'Household' | 'Hotel' | 'Supermarket';

export interface ClientOrderInquiryInput {
  clientType: ClientType;
  contactName: string;
  phone: string;
  county: string;
  deliveryZone: string;
  locationDetails: string;
  categories: MeatCategory[];
  displayCategories?: WebsiteCategory[];
  items?: OrderItem[];
  orderNotes: string;
  channel: DispatchChannel;
}

export interface ClientOrderValidationErrors {
  contactName?: string;
  phone?: string;
  county?: string;
  deliveryZone?: string;
  locationDetails?: string;
  categories?: string;
  orderNotes?: string;
}

export type AppRoute = 'store' | 'products' | 'catalogue' | 'exports' | 'admin';

export type ExportStorageState =
  | 'Chilled (0°C to 4°C Air Freight)'
  | 'Blast Frozen (-18°C)'
  | 'Both Chilled & Frozen';

export type ExportPackagingType =
  | 'Whole / Half Carcasses'
  | 'Vacuum-Packed Primal Cuts'
  | 'Portioned Retail / Hospitality Cuts'
  | 'Custom Buyer Specification';

export type ExportFrequency =
  | 'Trial / One-Off Consignment'
  | 'Weekly Air Schedule'
  | 'Bi-Weekly'
  | 'Monthly Contract';

export type ExportDeliveryZoneId =
  | 'kenya-online'
  | 'east-central-africa'
  | 'middle-east-gcc'
  | 'europe-uk'
  | 'asia-global';

export interface ExportDeliveryZoneConfig {
  id: ExportDeliveryZoneId;
  label: string;
  regionExamples: string;
  defaultCountry: string;
  defaultCityOrPort: string;
  transitLabel: string;
  baseHandlingKes: number;
  ratePerKgKes: number;
  minChargeableKg: number;
  onlineDispatchDoorFeeKes: number;
}

export interface ExportDeliveryCalculatorInput {
  zoneId: ExportDeliveryZoneId;
  weightKg: number;
  storageState: ExportStorageState;
  packagingType: ExportPackagingType;
  includeOnlineDoorDispatch: boolean;
}

export interface ExportDeliveryEstimate {
  zone: ExportDeliveryZoneConfig;
  requestedWeightKg: number;
  chargeableWeightKg: number;
  baseFreightKes: number;
  volumeDiscountPercent: number;
  volumeDiscountKes: number;
  netFreightKes: number;
  coldChainSurchargeKes: number;
  packagingFeeKes: number;
  documentationAndHandlingKes: number;
  onlineDispatchFeeKes: number;
  totalExtraChargesKes: number;
  totalExtraChargesUsd: number;
  effectivePerKgKes: number;
}

export interface ExportInquiryInput {
  companyName: string;
  contactName: string;
  email: string;
  internationalPhone: string;
  destinationCountry: string;
  destinationCityOrPort: string;
  categories: (MeatCategory | WebsiteCategory)[];
  packagingType: ExportPackagingType;
  storageState: ExportStorageState;
  estimatedVolume: string;
  frequency: ExportFrequency;
  specificationNotes: string;
  deliveryEstimateSummary?: string;
  channel: DispatchChannel;
}

export interface ExportInquiryValidationErrors {
  companyName?: string;
  contactName?: string;
  email?: string;
  internationalPhone?: string;
  destinationCountry?: string;
  destinationCityOrPort?: string;
  categories?: string;
  estimatedVolume?: string;
  specificationNotes?: string;
}

export type ChatStatus = 'open' | 'resolved';
export type ChatSenderRole = 'customer' | 'admin';
export type ChatMessageDeliveryStatus = 'sending' | 'sent' | 'failed';

export interface ChatConversation {
  id: string;
  customerUid: string;
  customerName: string;
  customerPhone: string;
  status: ChatStatus;
  lastMessageText: string;
  lastMessageSender: ChatSenderRole | 'system';
  lastMessageAtMs: number;
  lastCustomerMessageAtMs: number;
  unreadByAdmin: number;
  unreadByCustomer: number;
  createdAtMs: number;
  updatedAtMs: number;
}

export interface ChatMessage {
  id: string;
  chatId: string;
  senderUid: string;
  senderRole: ChatSenderRole;
  senderName: string;
  text: string;
  createdAtMs: number;
  deliveryStatus: ChatMessageDeliveryStatus;
  errorMessage?: string;
}

export interface ChatStartFormInput {
  customerName: string;
  customerPhone: string;
}

export interface ChatStartValidationErrors {
  customerName?: string;
  customerPhone?: string;
}
