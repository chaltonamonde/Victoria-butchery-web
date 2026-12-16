import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  applyOrderStatusTransition,
  generatePublicOrderNumber,
  normalizeKenyanPhone,
  normalizeOrderStatus,
  roundWeightKg,
} from '../lib/butcheryLogic';
import {
  auth,
  db,
  getApprovedAdminProfile,
  handleFirestoreError,
  OperationType,
} from '../lib/firebase';
import type { ApprovedAdminProfile } from '../lib/firebase';
import type {
  CartItem,
  CheckoutFormInput,
  ClientOrderInquiryInput,
  CustomerRecord,
  ClientType,
  MeatCategory,
  Order,
  OrderItem,
  OrderInternalNotes,
  OrderSource,
  OrderStatus,
  Product,
} from '../types';

const STORAGE_KEYS = {
  cart: 'vbl.cart.v2',
} as const;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeStorage<T>(key: string, value: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore quota errors in private browsing
  }
}

function timestampToIso(value: unknown): string | null {
  if (!value) return null;
  if (value instanceof Timestamp) return value.toDate().toISOString();
  if (
    typeof value === 'object' &&
    'toDate' in value &&
    typeof (value as { toDate?: unknown }).toDate === 'function'
  ) {
    return (value as { toDate: () => Date }).toDate().toISOString();
  }
  if (typeof value === 'string' && value.length >= 10) return value;
  return null;
}

function mapProductDoc(id: string, d: Record<string, unknown>): Product {
  const rawCategory = d.category;
  const category: MeatCategory =
    rawCategory === 'Goat' || rawCategory === 'Chicken' || rawCategory === 'Pork'
      ? rawCategory
      : 'Beef';
  return {
    id,
    name: String(d.name ?? ''),
    category,
    description: String(d.description ?? ''),
    cuts: Array.isArray(d.cuts)
      ? d.cuts.filter((cut): cut is string => typeof cut === 'string').slice(0, 40)
      : [],
    imageUrl: String(d.imageUrl ?? ''),
    visible: d.visible === true,
    sortOrder: typeof d.sortOrder === 'number' ? d.sortOrder : 999,
  };
}

function mapOrderDoc(id: string, d: Record<string, unknown>): Order {
  const rawPhone = String(d.customerPhone ?? '');
  const normalizedPhone =
    typeof d.customerPhoneNormalized === 'string' && d.customerPhoneNormalized.length >= 12
      ? d.customerPhoneNormalized
      : normalizeKenyanPhone(rawPhone);
  const rawClientType = String(d.clientType ?? 'Household');
  const clientType: ClientType =
    rawClientType === 'Hotel' || rawClientType === 'Supermarket'
      ? rawClientType
      : 'Household';
  const source: OrderSource = d.source === 'inquiry' ? 'inquiry' : 'cart';
  const numberParts = String(d.orderNumber ?? '').split('-');
  const parsedSequence = Number(numberParts[numberParts.length - 1]);
  const parsedYear = Number(numberParts[1]);

  return {
    id,
    orderNumber: String(d.orderNumber ?? id),
    sequence: Number(d.sequence ?? parsedSequence) || 0,
    orderYear: Number(d.orderYear ?? parsedYear) || new Date().getUTCFullYear(),
    source,
    clientType,
    createdAt: timestampToIso(d.createdAt) ?? new Date().toISOString(),
    updatedAt: timestampToIso(d.updatedAt) ?? new Date().toISOString(),
    deliveredAt: timestampToIso(d.deliveredAt),
    customerName: String(d.customerName ?? ''),
    customerPhone: rawPhone,
    customerPhoneNormalized: normalizedPhone,
    county: String(d.county ?? ''),
    area: String(d.area ?? d.deliveryAddress ?? ''),
    deliveryZone: String(d.deliveryZone ?? ''),
    deliveryAddress: String(d.deliveryAddress ?? ''),
    deliveryInstructions: String(d.deliveryInstructions ?? ''),
    deliveryDate: String(d.deliveryDate ?? ''),
    deliverySlot: (d.deliverySlot as Order['deliverySlot']) ?? 'ASAP (Confirmed on Call)',
    channel: (d.channel as Order['channel']) ?? 'whatsapp',
    items: Array.isArray(d.items)
      ? d.items.map((item, index) => {
        const value = item as Record<string, unknown>;
        const rawMeat = value.meat ?? value.category;
        const category: MeatCategory =
          rawMeat === 'Goat' || rawMeat === 'Chicken' || rawMeat === 'Pork'
            ? rawMeat
            : 'Beef';
        return {
          productId: String(value.productId ?? `${id}-${index}`),
          productName: String(value.cut ?? value.productName ?? ''),
          category,
          weightKg: Number(value.kg ?? value.weightKg ?? 0),
          prepNotes: String(value.prepNotes ?? ''),
        };
      })
      : [],
    orderNotes: String(d.notes ?? d.orderNotes ?? ''),
    internalNotes: String(d.internalNotes ?? ''),
    updatedByUid: String(d.updatedByUid ?? 'public'),
    updatedByName: String(d.updatedByName ?? 'Customer'),
    status: normalizeOrderStatus(d.status),
  };
}

function mapCustomerDoc(id: string, d: Record<string, unknown>): CustomerRecord {
  const clientType =
    d.clientType === 'Hotel' || d.clientType === 'Supermarket'
      ? d.clientType
      : 'Household';
  return {
    phoneNormalized: String(d.phoneNormalized ?? id),
    customerName: String(d.customerName ?? ''),
    customerPhone: String(d.customerPhone ?? ''),
    clientType,
    orderCount: Math.max(0, Number(d.orderCount ?? 0)),
    lastOrderAt: timestampToIso(d.lastOrderAt) ?? new Date().toISOString(),
    updatedAt: timestampToIso(d.updatedAt) ?? new Date().toISOString(),
  };
}

export function useButcheryStore() {
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<CustomerRecord[]>([]);
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );

  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [adminProfile, setAdminProfile] = useState<ApprovedAdminProfile | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isFirebaseAdmin, setIsFirebaseAdmin] = useState(false);
  const [adminCheckLoading, setAdminCheckLoading] = useState(true);
  const [cloudConnected, setCloudConnected] = useState(false);

  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [customersLoading, setCustomersLoading] = useState(false);
  const [customersError, setCustomersError] = useState<string | null>(null);
  useEffect(() => {
    writeStorage(STORAGE_KEYS.cart, cart);
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.removeItem('vbl.inventory.v2');
      localStorage.removeItem('vbl.cart.v1');
    } catch {
      // Private browsing may disable localStorage.
    }
  }, []);

  // Listen to Firebase Auth readiness and verify approved non-anonymous admin status
  useEffect(() => {
    let active = true;
    const unsub = onAuthStateChanged(auth, async (user) => {
      if (!active) return;
      setFirebaseUser(user);

      if (!user || user.isAnonymous) {
        setAdminProfile(null);
        setIsFirebaseAdmin(false);
        setAuthReady(true);
        setAdminCheckLoading(false);
        return;
      }
      setAdminCheckLoading(true);
      try {
        const profile = await getApprovedAdminProfile(user);
        if (!active) return;
        setAdminProfile(profile);
        setIsFirebaseAdmin(Boolean(profile));
      } catch (error) {
        console.error('Could not verify the Firebase admin approval document.', error);
        if (!active) return;
        setAdminProfile(null);
        setIsFirebaseAdmin(false);
      } finally {
        if (active) {
          setAuthReady(true);
          setAdminCheckLoading(false);
        }
      }
    });
    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Subscribe to Firestore products (all products for approved admins, visible-only for public shoppers)
  useEffect(() => {
    if (!authReady) return;
    setProductsLoading(true);
    setProductsError(null);
    const path = 'products';
    const q = isFirebaseAdmin
      ? query(collection(db, path), limit(80))
      : query(collection(db, path), where('visible', '==', true), limit(60));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setCloudConnected(true);
        setProductsLoading(false);
        const remoteProducts: Product[] = snapshot.docs
          .map((snap) => mapProductDoc(snap.id, snap.data() as Record<string, unknown>))
          .sort((a, b) => (a.sortOrder ?? 999) - (b.sortOrder ?? 999));
        setProducts(remoteProducts);
      },
      (error) => {
        setProductsLoading(false);
        setProducts([]);
        setProductsError('Could not load live products from Firebase.');
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          setCloudConnected(false);
        }
      }
    );
    return unsubscribe;
  }, [authReady, isFirebaseAdmin]);

  useEffect(() => {
    if (!authReady || !isFirebaseAdmin) {
      setCustomers([]);
      setCustomersLoading(false);
      setCustomersError(null);
      return;
    }
    setCustomersLoading(true);
    setCustomersError(null);
    const unsubscribe = onSnapshot(
      query(collection(db, 'customers'), orderBy('updatedAt', 'desc'), limit(200)),
      (snapshot) => {
        const remoteCustomers = snapshot.docs.map((snap) =>
          mapCustomerDoc(snap.id, snap.data() as Record<string, unknown>)
        );
        setCustomers(remoteCustomers);
        setCustomersLoading(false);
      },
      (error) => {
        console.error('Could not load the approved-admin customer directory.', error);
        setCustomers([]);
        setCustomersLoading(false);
        setCustomersError('Could not load live customer records from Firebase.');
      }
    );
    return unsubscribe;
  }, [authReady, isFirebaseAdmin]);

  // Subscribe to Firestore orders ONLY when authenticated as an approved non-anonymous Admin
  useEffect(() => {
    if (!authReady || !isFirebaseAdmin) {
      setOrders([]);
      setOrdersLoading(false);
      setOrdersError(null);
      return;
    }
    setOrdersLoading(true);
    setOrdersError(null);
    const path = 'orders';
    const q = collection(db, path);
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        setOrdersLoading(false);
        const remoteOrders: Order[] = snapshot.docs
          .map((snap) => mapOrderDoc(snap.id, snap.data() as Record<string, unknown>))
          .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
        setOrders(remoteOrders);
      },
      (error) => {
        setOrdersLoading(false);
        setOrders([]);
        try {
          handleFirestoreError(error, OperationType.LIST, path);
        } catch {
          setOrdersError('Could not load live orders from Firebase.');
        }
      }
    );
    return unsubscribe;
  }, [authReady, isFirebaseAdmin]);

  const persistNewOrder = useCallback(
    async (
      draft: Omit<
        Order,
        | 'id'
        | 'orderNumber'
        | 'sequence'
        | 'orderYear'
        | 'createdAt'
        | 'updatedAt'
        | 'deliveredAt'
        | 'internalNotes'
        | 'updatedByUid'
        | 'updatedByName'
        | 'status'
      >
    ): Promise<Order> => {
      if (!/^254[17]\d{8}$/.test(draft.customerPhoneNormalized)) {
        throw new Error('Enter a valid Kenyan phone number before placing this order.');
      }

      const now = new Date();
      const orderYear = now.getUTCFullYear();
      const orderRef = doc(collection(db, 'orders'));
      const counterRef = doc(db, 'counters', `orders-${orderYear}`);
      const customerRef = doc(db, 'customers', draft.customerPhoneNormalized);

      try {
        return await runTransaction(db, async (transaction) => {
          const counterSnapshot = await transaction.get(counterRef);
          const previousSequence = counterSnapshot.exists()
            ? Number(counterSnapshot.data().lastSequence)
            : 0;
          if (!Number.isSafeInteger(previousSequence) || previousSequence < 0) {
            throw new Error('The yearly order counter is invalid. Contact an administrator.');
          }

          const sequence = previousSequence + 1;
          const orderNumber = generatePublicOrderNumber(sequence, now);
          const createdOrder: Order = {
            ...draft,
            id: orderRef.id,
            sequence,
            orderYear,
            orderNumber,
            createdAt: now.toISOString(),
            updatedAt: now.toISOString(),
            deliveredAt: null,
            internalNotes: '',
            updatedByUid: 'public',
            updatedByName: 'Customer',
            status: 'New',
          };

          transaction.set(orderRef, {
            id: orderRef.id,
            sequence,
            orderYear,
            orderNumber,
            source: draft.source,
            clientType: draft.clientType,
            customerName: draft.customerName,
            customerPhone: draft.customerPhone,
            customerPhoneNormalized: draft.customerPhoneNormalized,
            county: draft.county,
            area: draft.area,
            deliveryZone: draft.deliveryZone,
            deliveryAddress: draft.deliveryAddress,
            deliveryInstructions: draft.deliveryInstructions,
            deliveryDate: draft.deliveryDate,
            deliverySlot: draft.deliverySlot,
            channel: draft.channel,
            items: draft.items.map((item) => ({
              meat: item.category,
              cut: item.productName,
              kg: roundWeightKg(item.weightKg),
              prepNotes: item.prepNotes.trim().slice(0, 160),
            })),
            notes: draft.orderNotes,
            updatedByUid: 'public',
            updatedByName: 'Customer',
            status: 'New',
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          transaction.set(counterRef, {
            orderYear,
            lastSequence: sequence,
            lastOrderId: orderRef.id,
            lastOrderNumber: orderNumber,
            updatedAt: serverTimestamp(),
          });
          transaction.set(
            customerRef,
            {
              phoneNormalized: draft.customerPhoneNormalized,
              customerName: draft.customerName,
              customerPhone: draft.customerPhone,
              clientType: draft.clientType,
              orderCount: increment(1),
              lastOrderAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
              lastOrderId: orderRef.id,
            },
            { merge: true }
          );
          return createdOrder;
        });
      } catch (error) {
        handleFirestoreError(error, OperationType.CREATE, `orders/${orderRef.id}`);
      }
    },
    []
  );

  // Cart operations
  const addToCart = useCallback(
    (product: Product, cut: string, weightKg: number, prepNotes: string) => {
      const cleanWeight = roundWeightKg(weightKg);
      const cleanNotes = prepNotes.trim().slice(0, 160);
      setCart((prev) => {
        const existingIndex = prev.findIndex(
          (item) =>
            item.productId === product.id &&
            item.productName === cut &&
            item.prepNotes.toLowerCase() === cleanNotes.toLowerCase()
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            weightKg: roundWeightKg(updated[existingIndex].weightKg + cleanWeight),
          };
          return updated;
        }
        return [
          ...prev,
          {
            id: `${product.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            productId: product.id,
            productName: cut,
            category: product.category,
            weightKg: cleanWeight,
            prepNotes: cleanNotes,
          },
        ];
      });
    },
    []
  );

  const updateCartItemWeight = useCallback((cartItemId: string, weightKg: number) => {
    const cleanWeight = roundWeightKg(weightKg);
    if (cleanWeight <= 0) {
      setCart((prev) => prev.filter((item) => item.id !== cartItemId));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.id === cartItemId ? { ...item, weightKg: cleanWeight } : item
      )
    );
  }, []);

  const updateCartItemPrepNotes = useCallback((cartItemId: string, prepNotes: string) => {
    const cleanNotes = prepNotes.slice(0, 160);
    setCart((prev) =>
      prev.map((item) =>
        item.id === cartItemId ? { ...item, prepNotes: cleanNotes } : item
      )
    );
  }, []);

  const removeFromCart = useCallback((cartItemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== cartItemId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const placeOrder = useCallback(
    async (form: CheckoutFormInput): Promise<Order> => {
      const phoneNormalized = normalizeKenyanPhone(form.customerPhone);
      const orderItems: OrderItem[] = cart.slice(0, 25).map((item) => ({
        productId: item.productId,
        productName: item.productName.trim().slice(0, 100),
        category: item.category,
        weightKg: roundWeightKg(item.weightKg),
        prepNotes: item.prepNotes.trim().slice(0, 160),
      }));
      const order = await persistNewOrder({
        source: 'cart',
        clientType: form.clientType,
        customerName: form.customerName.trim().slice(0, 100),
        customerPhone: form.customerPhone.trim().slice(0, 24),
        customerPhoneNormalized: phoneNormalized,
        county: form.county.trim().slice(0, 80),
        area: form.deliveryAddress.trim().slice(0, 200),
        deliveryZone: form.deliveryZone.trim().slice(0, 100),
        deliveryAddress: form.deliveryAddress.trim().slice(0, 200),
        deliveryInstructions: form.deliveryInstructions.trim().slice(0, 240),
        deliveryDate: form.deliveryDate.trim().slice(0, 32),
        deliverySlot: form.deliverySlot,
        channel: form.channel,
        items: orderItems,
        orderNotes: form.orderNotes.trim().slice(0, 500),
      });
      setCart([]);
      return order;
    },
    [cart, persistNewOrder]
  );

  // Save the commercial inquiry as an order so approved admins see it live.
  const submitClientInquiryOrder = useCallback(
    async (input: ClientOrderInquiryInput): Promise<Order> => {
      const now = new Date();
      const phoneNormalized = normalizeKenyanPhone(input.phone);
      const structuredItems: OrderItem[] =
        Array.isArray(input.items) && input.items.length > 0
          ? input.items
              .filter(
                (item) =>
                  item.productName.trim().length >= 2 && roundWeightKg(item.weightKg) > 0
              )
              .slice(0, 25)
              .map((item, idx) => ({
                productId: item.productId || `custom-${item.category.toLowerCase()}-${idx}`,
                productName: item.productName.trim().slice(0, 100),
                category: item.category,
                weightKg: roundWeightKg(item.weightKg),
                prepNotes: item.prepNotes.trim().slice(0, 160),
              }))
          : input.categories.map((category) => ({
              productId: `category-${category.toLowerCase()}`,
              productName: `${category} selection`,
              category,
              weightKg: 1,
              prepNotes: 'Exact weight to confirm on call',
            }));
      return persistNewOrder({
        source: 'inquiry',
        clientType: input.clientType,
        customerName: input.contactName.trim().slice(0, 100),
        customerPhone: input.phone.trim().slice(0, 24),
        customerPhoneNormalized: phoneNormalized,
        county: input.county.trim().slice(0, 80),
        area: input.locationDetails.trim().slice(0, 200),
        deliveryZone: input.deliveryZone.trim().slice(0, 100),
        deliveryAddress: input.locationDetails.trim().slice(0, 200),
        deliveryInstructions: '',
        deliveryDate: now.toISOString().slice(0, 10),
        deliverySlot: 'ASAP (Confirmed on Call)',
        channel: input.channel,
        items: structuredItems,
        orderNotes: input.orderNotes.trim().slice(0, 500),
      });
    },
    [persistNewOrder]
  );

  // Admin: update order status
  const updateOrderStatus = useCallback(
    async (orderId: string, nextStatus: OrderStatus): Promise<'deducted' | 'restored' | 'none'> => {
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder || !isFirebaseAdmin) return 'none';

      if (!firebaseUser?.uid) throw new Error('An approved admin session is required.');
      const updatedOrder = applyOrderStatusTransition(targetOrder, nextStatus);
      const updatedByName = adminProfile?.name ?? 'Administrator';

      // Optimistic update
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? {
              ...o,
              status: updatedOrder.status,
              deliveredAt: nextStatus === 'Delivered' ? new Date().toISOString() : o.deliveredAt,
              updatedAt: new Date().toISOString(),
              updatedByUid: firebaseUser.uid,
              updatedByName,
            }
            : o
        )
      );

      try {
        await updateDoc(doc(db, 'orders', orderId), {
          status: updatedOrder.status,
          deliveredAt: nextStatus === 'Delivered' ? serverTimestamp() : null,
          updatedAt: serverTimestamp(),
          updatedByUid: firebaseUser.uid,
          updatedByName,
        });
      } catch (error) {
        setOrders((prev) =>
          prev.map((order) =>
            order.id === orderId
              ? {
                ...order,
                status: targetOrder.status,
                deliveredAt: targetOrder.deliveredAt ?? null,
                updatedAt: targetOrder.updatedAt,
                updatedByUid: targetOrder.updatedByUid,
                updatedByName: targetOrder.updatedByName,
              }
              : order
          )
        );
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }

      return 'none';
    },
    [adminProfile?.name, firebaseUser, isFirebaseAdmin, orders]
  );

  // Admin: update delivery address, instructions, items or clientType on an order
  const updateOrderDetails = useCallback(
    async (
      orderId: string,
      patch: {
        deliveryAddress?: string;
        deliveryZone?: string;
        deliveryInstructions?: string;
        items?: OrderItem[];
        clientType?: ClientType;
      }
    ): Promise<void> => {
      if (!isFirebaseAdmin) return;
      const targetOrder = orders.find((o) => o.id === orderId);
      if (!targetOrder) return;
      if (!firebaseUser?.uid) throw new Error('An approved admin session is required.');
      const updatedByName = adminProfile?.name ?? 'Administrator';
      const updatedAt = new Date().toISOString();

      // Optimistic update
      setOrders((prev) =>
        prev.map((o) => {
          if (o.id !== orderId) return o;
          return {
            ...o,
            ...(typeof patch.deliveryAddress === 'string'
              ? { deliveryAddress: patch.deliveryAddress, area: patch.deliveryAddress }
              : {}),
            ...(typeof patch.deliveryZone === 'string' ? { deliveryZone: patch.deliveryZone } : {}),
            ...(typeof patch.deliveryInstructions === 'string' ? { deliveryInstructions: patch.deliveryInstructions } : {}),
            ...(Array.isArray(patch.items) ? { items: patch.items } : {}),
            ...(patch.clientType ? { clientType: patch.clientType } : {}),
            updatedAt,
            updatedByUid: firebaseUser.uid,
            updatedByName,
          };
        })
      );

      const updatePayload: Record<string, unknown> = {
        updatedAt: serverTimestamp(),
        updatedByUid: firebaseUser.uid,
        updatedByName,
      };
      if (typeof patch.deliveryAddress === 'string') {
        updatePayload.deliveryAddress = patch.deliveryAddress;
        updatePayload.area = patch.deliveryAddress;
      }
      if (typeof patch.deliveryZone === 'string') updatePayload.deliveryZone = patch.deliveryZone;
      if (typeof patch.deliveryInstructions === 'string') updatePayload.deliveryInstructions = patch.deliveryInstructions;
      if (Array.isArray(patch.items)) {
        updatePayload.items = patch.items.map((item) => ({
          meat: item.category,
          cut: item.productName.trim().slice(0, 100),
          kg: roundWeightKg(item.weightKg),
          prepNotes: item.prepNotes.trim().slice(0, 160),
        }));
      }
      if (patch.clientType) updatePayload.clientType = patch.clientType;

      try {
        await updateDoc(doc(db, 'orders', orderId), updatePayload);
      } catch (error) {
        setOrders((prev) =>
          prev.map((order) => {
            if (order.id !== orderId) return order;
            return {
              ...order,
              ...(typeof patch.deliveryAddress === 'string'
                ? { deliveryAddress: targetOrder.deliveryAddress, area: targetOrder.area }
                : {}),
              ...(typeof patch.deliveryZone === 'string'
                ? { deliveryZone: targetOrder.deliveryZone }
                : {}),
              ...(typeof patch.deliveryInstructions === 'string'
                ? { deliveryInstructions: targetOrder.deliveryInstructions }
                : {}),
              ...(Array.isArray(patch.items) ? { items: targetOrder.items } : {}),
              ...(patch.clientType ? { clientType: targetOrder.clientType } : {}),
              updatedAt: targetOrder.updatedAt,
              updatedByUid: targetOrder.updatedByUid,
              updatedByName: targetOrder.updatedByName,
            };
          })
        );
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [adminProfile?.name, firebaseUser, isFirebaseAdmin, orders]
  );

  // Internal notes live on the admin-only order document.
  const loadOrderInternalNotes = useCallback(
    async (orderId: string): Promise<OrderInternalNotes | null> => {
      if (!isFirebaseAdmin) return null;
      const order = orders.find((entry) => entry.id === orderId);
      if (!order) return null;
      return {
        text: order.internalNotes,
        updatedByUid: order.updatedByUid,
        updatedByName: order.updatedByName,
        updatedAtMs: Date.parse(order.updatedAt) || Date.now(),
      };
    },
    [isFirebaseAdmin, orders]
  );

  // Admin: save strictly private internal staff notes for an order.
  const saveOrderInternalNotes = useCallback(
    async (orderId: string, text: string): Promise<void> => {
      if (!isFirebaseAdmin) return;
      const cleanText = text.trim().slice(0, 2000);
      if (!firebaseUser?.uid) {
        throw new Error('An approved admin session is required to save internal notes.');
      }
      const targetOrder = orders.find((entry) => entry.id === orderId);
      if (!targetOrder) throw new Error('The order is no longer available.');
      const updatedByName = adminProfile?.name ?? 'Administrator';
      const updatedAt = new Date().toISOString();
      setOrders((previous) =>
        previous.map((order) =>
          order.id === orderId
            ? {
              ...order,
              internalNotes: cleanText,
              updatedAt,
              updatedByUid: firebaseUser.uid,
              updatedByName,
            }
            : order
        )
      );

      try {
        await updateDoc(doc(db, 'orders', orderId), {
          internalNotes: cleanText,
          updatedAt: serverTimestamp(),
          updatedByUid: firebaseUser.uid,
          updatedByName,
        });
      } catch (error) {
        setOrders((previous) =>
          previous.map((order) => (order.id === orderId ? targetOrder : order))
        );
        handleFirestoreError(error, OperationType.UPDATE, `orders/${orderId}`);
      }
    },
    [adminProfile?.name, firebaseUser, isFirebaseAdmin, orders]
  );

  const saveProduct = useCallback(async (product: Product): Promise<void> => {
    if (!isFirebaseAdmin) return;
    try {
      await setDoc(doc(db, 'products', product.id), {
        id: product.id,
        name: product.name.trim().slice(0, 80),
        category: product.category,
        description: product.description.trim().slice(0, 280),
        cuts: product.cuts.map((cut) => cut.trim().slice(0, 80)).filter(Boolean),
        imageUrl: product.imageUrl.trim().slice(0, 2048),
        visible: product.visible,
        sortOrder: product.sortOrder ?? 999,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'products');
    }
  }, [isFirebaseAdmin]);

  const deleteProduct = useCallback(async (productId: string): Promise<void> => {
    if (!isFirebaseAdmin) return;
    try {
      await deleteDoc(doc(db, 'products', productId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `products/${productId}`);
    }
  }, [isFirebaseAdmin]);

  return {
    products,
    orders,
    customers,
    cart,
    firebaseUser,
    adminProfile,
    authReady,
    isFirebaseAdmin,
    adminCheckLoading,
    cloudConnected,
    ordersLoading,
    ordersError,
    productsLoading,
    productsError,
    customersLoading,
    customersError,
    addToCart,
    updateCartItemWeight,
    updateCartItemPrepNotes,
    removeFromCart,
    clearCart,
    placeOrder,
    submitClientInquiryOrder,
    updateOrderStatus,
    updateOrderDetails,
    loadOrderInternalNotes,
    saveOrderInternalNotes,
    saveProduct,
    deleteProduct,
  };
}
