import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyOrderStatusTransition,
  calculateCartTotals,
  calculateExportDeliveryEstimate,
  calculateOrderTotalWeightKg,
  canOrderWeight,
  formatExportInquiryText,
  generatePublicOrderNumber,
  getDefaultCutForCategory,
  getProductsForCategory,
  MEAT_CATEGORIES,
  normalizeKenyanPhone,
  validateCheckoutForm,
  validateExportInquiry,
} from './butcheryLogic';
import type { CartItem, Order, Product } from '../types';

const products: Product[] = [
  {
    id: 'beef',
    name: 'Beef',
    category: 'Beef',
    description: 'Fresh beef',
    cuts: ['Steak', 'Stew'],
    imageUrl: '',
    visible: true,
    sortOrder: 1,
  },
  {
    id: 'hidden-goat',
    name: 'Goat',
    category: 'Goat',
    description: 'Fresh goat',
    cuts: [],
    imageUrl: '',
    visible: false,
    sortOrder: 2,
  },
];

const sampleOrder: Order = {
  id: 'order-1',
  orderNumber: 'VBL-2026-1',
  sequence: 1,
  orderYear: 2026,
  source: 'cart',
  clientType: 'Household',
  createdAt: '2026-12-11T08:00:00.000Z',
  updatedAt: '2026-12-11T08:00:00.000Z',
  customerName: 'Amina Wanjiku',
  customerPhone: '0712345678',
  customerPhoneNormalized: '254712345678',
  county: 'Nairobi',
  area: 'Westlands',
  deliveryZone: 'Nairobi & Metropolitan',
  deliveryAddress: 'Westlands',
  deliveryInstructions: '',
  deliveryDate: '2026-12-11',
  deliverySlot: 'ASAP (Confirmed on Call)',
  channel: 'whatsapp',
  items: [
    {
      productId: 'beef',
      productName: 'Steak',
      category: 'Beef',
      weightKg: 2.5,
      prepNotes: '',
    },
  ],
  orderNotes: '',
  internalNotes: '',
  updatedByUid: 'public',
  updatedByName: 'Customer',
  status: 'New',
};

test('order numbers use the transaction sequence and reject invalid sequence values', () => {
  assert.equal(generatePublicOrderNumber(7, new Date('2026-12-11T10:00:00Z')), 'VBL-2026-7');
  assert.equal(generatePublicOrderNumber(1, new Date('2027-01-01T00:30:00+03:00')), 'VBL-2026-1');
  assert.throws(() => generatePublicOrderNumber(0, new Date('2026-12-11T10:00:00Z')));
});

test('weight validation and totals accept only positive, bounded kilogram quantities', () => {
  assert.equal(canOrderWeight(0.25).allowed, true);
  assert.equal(canOrderWeight(0).allowed, false);
  assert.equal(canOrderWeight(10001).allowed, false);
  const cartItems: CartItem[] = [
    { id: 'one', productId: 'beef', productName: 'Steak', category: 'Beef', weightKg: 2.25, prepNotes: '' },
    { id: 'two', productId: 'beef', productName: 'Stew', category: 'Beef', weightKg: 1.5, prepNotes: '' },
  ];
  assert.deepEqual(calculateCartTotals(cartItems), {
    totalWeightKg: 3.75,
  });
  assert.equal(calculateOrderTotalWeightKg(sampleOrder.items), 2.5);
});

test('public product helpers exclude hidden products and select a category with available cuts', () => {
  assert.deepEqual(getProductsForCategory(products, 'Beef'), [products[0]]);
  assert.deepEqual(getProductsForCategory(products, 'Goat'), []);
  assert.equal(getDefaultCutForCategory(products, 'Beef'), products[0]);
});

test('order status transitions keep order details and set delivery time only when delivered', () => {
  const called = applyOrderStatusTransition(sampleOrder, 'Called');
  assert.equal(called.status, 'Called');
  assert.equal(called.id, sampleOrder.id);
  assert.equal(called.deliveredAt, null);

  const delivered = applyOrderStatusTransition(sampleOrder, 'Delivered');
  assert.equal(delivered.status, 'Delivered');
  assert.ok(delivered.deliveredAt);
});

test('checkout validation accepts supported Kenyan numbers and rejects incomplete forms', () => {
  assert.equal(normalizeKenyanPhone('0712 345 678'), '254712345678');
  const errors = validateCheckoutForm({
    clientType: 'Household',
    customerName: '',
    customerPhone: '12345',
    county: '',
    deliveryZone: '',
    deliveryAddress: '',
    deliveryInstructions: '',
    orderNotes: '',
    deliveryDate: '',
    deliverySlot: 'ASAP (Confirmed on Call)',
    channel: 'whatsapp',
  });
  assert.ok(errors.customerName);
  assert.ok(errors.customerPhone);
  assert.ok(errors.county);
  assert.ok(errors.deliveryAddress);
  assert.ok(errors.deliveryDate);
});

test('export inquiry validation accepts international phone numbers and formats overseas specs', () => {
  const validInput = {
    companyName: 'Al Noor Hospitality Group',
    contactName: 'Tariq Mansoor',
    email: 'procurement@alnoor-group.ae',
    internationalPhone: '+971 50 412 8890',
    destinationCountry: 'United Arab Emirates',
    destinationCityOrPort: 'Dubai (DXB)',
    categories: ['Goat', 'Beef'] as ('Goat' | 'Beef')[],
    packagingType: 'Whole / Half Carcasses' as const,
    storageState: 'Chilled (0°C to 4°C Air Freight)' as const,
    estimatedVolume: '1,500 kg / week',
    frequency: 'Weekly Air Schedule' as const,
    specificationNotes: 'Halal slaughter certificate and chilled air-cargo packaging required.',
    channel: 'whatsapp' as const,
  };
  assert.deepEqual(validateExportInquiry(validInput), {});
  const formatted = formatExportInquiryText(validInput, 'VBL-EXP-20261227-1234');
  assert.match(formatted, /VBL-EXP-20261227-1234/);
  assert.match(formatted, /United Arab Emirates/);
  assert.match(formatted, /Goat, Beef/);

  const invalidErrors = validateExportInquiry({
    ...validInput,
    email: 'bad-email',
    internationalPhone: '123',
    destinationCountry: '',
    categories: [],
  });
  assert.ok(invalidErrors.email);
  assert.ok(invalidErrors.internationalPhone);
  assert.ok(invalidErrors.destinationCountry);
  assert.ok(invalidErrors.categories);
});

test('catalog strictly supports only Beef, Goat, and Chicken', () => {
  assert.deepEqual(MEAT_CATEGORIES, ['Beef', 'Goat', 'Chicken']);
  assert.equal(MEAT_CATEGORIES.length, 3);
});

test('automatic export & online delivery calculator computes freight, cold-chain, packaging, and volume tiers', () => {
  const gccEstimate = calculateExportDeliveryEstimate({
    zoneId: 'middle-east-gcc',
    weightKg: 500,
    storageState: 'Chilled (0°C to 4°C Air Freight)',
    packagingType: 'Whole / Half Carcasses',
    includeOnlineDoorDispatch: true,
  });

  assert.equal(gccEstimate.chargeableWeightKg, 500);
  assert.equal(gccEstimate.volumeDiscountPercent, 6);
  assert.ok(gccEstimate.volumeDiscountKes > 0);
  assert.ok(gccEstimate.coldChainSurchargeKes > 0);
  assert.equal(gccEstimate.packagingFeeKes, 500 * 35);
  assert.equal(gccEstimate.onlineDispatchFeeKes, 9500);
  assert.equal(
    gccEstimate.totalExtraChargesKes,
    gccEstimate.netFreightKes +
      gccEstimate.coldChainSurchargeKes +
      gccEstimate.packagingFeeKes +
      gccEstimate.documentationAndHandlingKes +
      gccEstimate.onlineDispatchFeeKes
  );
  assert.ok(gccEstimate.totalExtraChargesUsd > 0);

  // Enforce minimum chargeable weight when requested weight is below corridor minimum
  const smallParcelEstimate = calculateExportDeliveryEstimate({
    zoneId: 'kenya-online',
    weightKg: 2,
    storageState: 'Blast Frozen (-18°C)',
    packagingType: 'Portioned Retail / Hospitality Cuts',
    includeOnlineDoorDispatch: false,
  });
  assert.equal(smallParcelEstimate.requestedWeightKg, 2);
  assert.equal(smallParcelEstimate.chargeableWeightKg, 5);
  assert.equal(smallParcelEstimate.coldChainSurchargeKes, 0);
  assert.equal(smallParcelEstimate.onlineDispatchFeeKes, 0);
});
