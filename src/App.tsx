import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard';
import { BackToTopButton } from './components/BackToTopButton';
import { BrandedLoader } from './components/BrandedLoader';
import { CartCheckoutDrawer } from './components/CartCheckoutDrawer';
import { CataloguePage } from './components/CataloguePage';
import { ClientOrderPanel } from './components/ClientOrderPanel';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ExportsPage } from './components/ExportsPage';
import { ExportsTeaserBanner } from './components/ExportsTeaserBanner';
import { FaqSection } from './components/FaqSection';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { LiveChatWidget } from './components/LiveChatWidget';
import { MobileStorefrontBottomBar } from './components/MobileStorefrontBottomBar';
import { OrderCategoryPanel } from './components/OrderCategoryPanel';
import { OrderSlipModal } from './components/OrderSlipModal';
import { OurCraftSection } from './components/OurCraftSection';
import { ProductsPage } from './components/ProductsPage';
import { ProductsTeaser } from './components/ProductsTeaser';
import { ScrollProgressBar } from './components/ScrollProgressBar';
import { TickerStrip } from './components/TickerStrip';
import { Toast } from './components/Toast';
import { WhoWeServeAndProcess } from './components/WhoWeServeAndProcess';
import {
  findWebsiteCategoryForCut,
  getWebsiteInquiryCatalogGroups,
} from './data/websiteCatalog';
import {
  calculateCartTotals,
  formatKg,
  generateWebsiteEnquiryReference,
  normalizeKenyanPhone,
  roundWeightKg,
} from './lib/butcheryLogic';
import { useButcheryStore } from './store/useButcheryStore';
import type {
  AppRoute,
  CheckoutFormInput,
  ClientOrderInquiryInput,
  ClientType,
  Order,
  OrderItem,
  Product,
  WebsiteCategory,
} from './types';

function getRouteFromPath(): AppRoute {
  const path = window.location.pathname;
  if (path.startsWith('/admin')) return 'admin';
  if (path.startsWith('/products')) return 'products';
  if (path.startsWith('/catalogue')) return 'catalogue';
  if (path.startsWith('/exports')) return 'exports';
  return 'store';
}

export function App() {
  const {
    products,
    orders,
    customers,
    cart,
    firebaseUser,
    adminProfile,
    authReady,
    isFirebaseAdmin,
    adminCheckLoading,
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
    updateOrderStatus,
    updateOrderDetails,
    loadOrderInternalNotes,
    saveOrderInternalNotes,
    saveProduct,
    deleteProduct,
  } = useButcheryStore();

  const [route, setRoute] = useState<AppRoute>(getRouteFromPath);
  const [orderPanelSelection, setOrderPanelSelection] = useState<{
    product: Product;
    initialCut?: string;
  } | null>(null);
  const [clientOrderType, setClientOrderType] = useState<ClientType | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [activeSlipOrder, setActiveSlipOrder] = useState<Order | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const websiteProducts = useMemo(() => getWebsiteInquiryCatalogGroups(), []);
  const enrichedCart = useMemo(
    () =>
      cart.map((item) => {
        const matchedGroup = websiteProducts.find((g) => g.id === item.productId);
        const resolvedCat: WebsiteCategory | undefined =
          item.displayCategory ??
          matchedGroup?.websiteCategory ??
          findWebsiteCategoryForCut(item.productName);
        return { ...item, displayCategory: resolvedCat };
      }),
    [cart, websiteProducts]
  );
  const cartTotals = useMemo(() => calculateCartTotals(enrichedCart), [enrichedCart]);

  const openOrderPanel = useCallback((product: Product, initialCut?: string) => {
    setOrderPanelSelection({ product, initialCut });
  }, []);

  const handleAddMoreCutsFromCart = useCallback(() => {
    setCartOpen(false);
    if (websiteProducts.length > 0) {
      setOrderPanelSelection({ product: websiteProducts[0] });
    }
  }, [websiteProducts]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
    }, 3800);
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(getRouteFromPath());
    window.addEventListener('popstate', onPopState);
    return () => {
      window.removeEventListener('popstate', onPopState);
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const navigate = useCallback((nextRoute: AppRoute, sectionId?: string) => {
    const targetPath =
      nextRoute === 'admin'
        ? '/admin'
        : nextRoute === 'products'
        ? '/products'
        : nextRoute === 'catalogue'
        ? '/catalogue'
        : nextRoute === 'exports'
        ? '/exports'
        : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    setRoute(nextRoute);

    const prefersReduced =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';

    if (nextRoute !== 'store') {
      window.scrollTo({ top: 0, behavior });
      return;
    }

    window.setTimeout(() => {
      if (!sectionId || sectionId === 'top') {
        window.scrollTo({ top: 0, behavior });
      } else {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior, block: 'start' });
      }
    }, 30);
  }, []);

  const handleAddToCart = useCallback(
    (product: Product, cut: string, weightKg: number, prepNotes: string) => {
      addToCart(product, cut, weightKg, prepNotes);
      showToast(`Added ${formatKg(weightKg)} of ${cut} to your enquiry basket.`);
    },
    [addToCart, showToast]
  );

  const handleCheckoutSubmit = useCallback(
    async (form: CheckoutFormInput) => {
      const nowIso = new Date().toISOString();
      const enquiryRef = generateWebsiteEnquiryReference();
      const orderItems: OrderItem[] = enrichedCart.slice(0, 25).map((item) => ({
        productId: item.productId,
        productName: item.productName.trim().slice(0, 100),
        category: item.category,
        displayCategory: item.displayCategory,
        weightKg: roundWeightKg(item.weightKg),
        prepNotes: item.prepNotes.trim().slice(0, 160),
      }));

      const enquiryOrder: Order = {
        id: enquiryRef,
        orderNumber: enquiryRef,
        sequence: 0,
        orderYear: new Date().getUTCFullYear(),
        source: 'inquiry',
        clientType: form.clientType,
        createdAt: nowIso,
        updatedAt: nowIso,
        customerName: form.customerName.trim().slice(0, 100),
        customerPhone: form.customerPhone.trim().slice(0, 24),
        customerPhoneNormalized: normalizeKenyanPhone(form.customerPhone),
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
        internalNotes: '',
        updatedByUid: 'public',
        updatedByName: 'Website Enquiry',
        status: 'New',
      };

      for (const item of cart) {
        removeFromCart(item.id);
      }
      setCartOpen(false);
      setActiveSlipOrder(enquiryOrder);
      showToast(`Order enquiry ${enquiryRef} ready. Send via WhatsApp or Email below.`);
    },
    [cart, enrichedCart, removeFromCart, showToast]
  );

  const handleClientInquirySubmit = useCallback(
    async (input: ClientOrderInquiryInput): Promise<Order> => {
      const nowIso = new Date().toISOString();
      const enquiryRef = generateWebsiteEnquiryReference();
      return {
        id: enquiryRef,
        orderNumber: enquiryRef,
        sequence: 0,
        orderYear: new Date().getUTCFullYear(),
        source: 'inquiry',
        clientType: input.clientType,
        createdAt: nowIso,
        updatedAt: nowIso,
        customerName: input.contactName.trim().slice(0, 100),
        customerPhone: input.phone.trim().slice(0, 24),
        customerPhoneNormalized: normalizeKenyanPhone(input.phone),
        county: input.county.trim().slice(0, 80),
        area: input.locationDetails.trim().slice(0, 200),
        deliveryZone: input.deliveryZone.trim().slice(0, 100),
        deliveryAddress: input.locationDetails.trim().slice(0, 200),
        deliveryInstructions: '',
        deliveryDate: nowIso.slice(0, 10),
        deliverySlot: 'ASAP (Confirmed on Call)',
        channel: input.channel,
        items: input.items ?? [],
        orderNotes: input.orderNotes.trim().slice(0, 500),
        internalNotes: '',
        updatedByUid: 'public',
        updatedByName: 'Website Enquiry',
        status: 'New',
      };
    },
    []
  );

  if (route === 'admin') {
    return (
      <ErrorBoundary>
        <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip transition-colors duration-200">
          <BrandedLoader />
          <ScrollProgressBar />
          <AdminDashboard
            products={products}
            orders={orders}
            customers={customers}
            firebaseUser={firebaseUser}
            adminProfile={adminProfile}
            authReady={authReady}
            isFirebaseAdmin={isFirebaseAdmin}
            adminCheckLoading={adminCheckLoading}
            ordersLoading={ordersLoading}
            ordersError={ordersError}
            productsLoading={productsLoading}
            productsError={productsError}
            customersLoading={customersLoading}
            customersError={customersError}
            onUpdateOrderStatus={updateOrderStatus}
            onUpdateOrderDetails={updateOrderDetails}
            onLoadInternalNotes={loadOrderInternalNotes}
            onSaveInternalNotes={saveOrderInternalNotes}
            onViewOrderSlip={(order) => setActiveSlipOrder(order)}
            onSaveProduct={saveProduct}
            onDeleteProduct={deleteProduct}
            onBackToStore={() => navigate('store', 'top')}
            onNotify={showToast}
          />

          <OrderSlipModal
            order={activeSlipOrder}
            onClose={() => setActiveSlipOrder(null)}
          />

          <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
        </div>
      </ErrorBoundary>
    );
  }

  if (route === 'catalogue') {
    return (
      <ErrorBoundary>
        <div className="min-h-screen flex flex-col pb-16 sm:pb-0 bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip transition-colors duration-200">
          <BrandedLoader />
          <ScrollProgressBar />
          <Header
            currentRoute="catalogue"
            cartCount={cart.length}
            onNavigate={navigate}
            onOpenCart={() => setCartOpen(true)}
          />

          <main className="flex-1 animate-route-enter">
            <CataloguePage onNavigate={navigate} />
          </main>

          <Footer onNavigate={navigate} />

          <MobileStorefrontBottomBar onOrderNow={() => navigate('products')} />

          <BackToTopButton />

          <LiveChatWidget />

          <OrderCategoryPanel
            product={orderPanelSelection?.product ?? null}
            allProducts={websiteProducts}
            initialCut={orderPanelSelection?.initialCut}
            cart={enrichedCart}
            onClose={() => setOrderPanelSelection(null)}
            onAddToCart={handleAddToCart}
            onUpdateCartWeight={updateCartItemWeight}
            onRemoveCartItem={removeFromCart}
            onProceedToCheckout={() => setCartOpen(true)}
          />

          <CartCheckoutDrawer
            isOpen={cartOpen}
            cart={enrichedCart}
            onClose={() => setCartOpen(false)}
            onAddMoreCuts={handleAddMoreCutsFromCart}
            onUpdateWeight={updateCartItemWeight}
            onUpdatePrepNotes={updateCartItemPrepNotes}
            onRemoveItem={removeFromCart}
            onSubmitOrder={handleCheckoutSubmit}
          />

          <OrderSlipModal
            order={activeSlipOrder}
            onClose={() => setActiveSlipOrder(null)}
          />

          <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
        </div>
      </ErrorBoundary>
    );
  }

  if (route === 'exports') {
    return (
      <ErrorBoundary>
      <div className="min-h-screen flex flex-col pb-16 sm:pb-0 bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip transition-colors duration-200">
        <BrandedLoader />
        <ScrollProgressBar />
        <Header
          currentRoute="exports"
          cartCount={cart.length}
          onNavigate={navigate}
          onOpenCart={() => setCartOpen(true)}
        />

        <main className="flex-1 animate-route-enter">
            <ExportsPage onNavigate={navigate} onNotify={showToast} />
          </main>

          <Footer onNavigate={navigate} />

          <MobileStorefrontBottomBar onOrderNow={() => navigate('products')} />

          <BackToTopButton />

          <LiveChatWidget />

          <OrderCategoryPanel
            product={orderPanelSelection?.product ?? null}
            allProducts={websiteProducts}
            initialCut={orderPanelSelection?.initialCut}
            cart={enrichedCart}
            onClose={() => setOrderPanelSelection(null)}
            onAddToCart={handleAddToCart}
            onUpdateCartWeight={updateCartItemWeight}
            onRemoveCartItem={removeFromCart}
            onProceedToCheckout={() => setCartOpen(true)}
          />

          <CartCheckoutDrawer
            isOpen={cartOpen}
            cart={enrichedCart}
            onClose={() => setCartOpen(false)}
            onAddMoreCuts={handleAddMoreCutsFromCart}
            onUpdateWeight={updateCartItemWeight}
            onUpdatePrepNotes={updateCartItemPrepNotes}
            onRemoveItem={removeFromCart}
            onSubmitOrder={handleCheckoutSubmit}
          />

          <OrderSlipModal
            order={activeSlipOrder}
            onClose={() => setActiveSlipOrder(null)}
          />

          <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
        </div>
      </ErrorBoundary>
    );
  }

  if (route === 'products') {
    return (
      <ErrorBoundary>
      <div className="min-h-screen flex flex-col pb-16 sm:pb-0 bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip transition-colors duration-200">
        <BrandedLoader />
        <ScrollProgressBar />
        <Header
          currentRoute="products"
          cartCount={cart.length}
          onNavigate={navigate}
          onOpenCart={() => setCartOpen(true)}
        />

        <main className="flex-1 animate-route-enter">
            <ProductsPage
              products={websiteProducts}
              loading={false}
              error={null}
              cartCount={enrichedCart.length}
              cartTotalKg={cartTotals.totalWeightKg}
              onOpenOrderPanel={openOrderPanel}
              onOpenCart={() => setCartOpen(true)}
              onNavigate={navigate}
            />
            <FaqSection />
          </main>

          <Footer onNavigate={navigate} />

          <MobileStorefrontBottomBar onOrderNow={() => websiteProducts[0] && openOrderPanel(websiteProducts[0])} />

          <BackToTopButton />

          <LiveChatWidget />

          <OrderCategoryPanel
            product={orderPanelSelection?.product ?? null}
            allProducts={websiteProducts}
            initialCut={orderPanelSelection?.initialCut}
            cart={enrichedCart}
            onClose={() => setOrderPanelSelection(null)}
            onAddToCart={handleAddToCart}
            onUpdateCartWeight={updateCartItemWeight}
            onRemoveCartItem={removeFromCart}
            onProceedToCheckout={() => setCartOpen(true)}
          />

          <ClientOrderPanel
            clientType={clientOrderType}
            products={websiteProducts}
            cartCount={enrichedCart.length}
            onClose={() => setClientOrderType(null)}
            onOpenCart={() => setCartOpen(true)}
            onOpenCatalogBuilder={() => websiteProducts[0] && openOrderPanel(websiteProducts[0])}
            onSubmitInquiryOrder={handleClientInquirySubmit}
            onNotify={showToast}
          />

          <CartCheckoutDrawer
            isOpen={cartOpen}
            cart={enrichedCart}
            onClose={() => setCartOpen(false)}
            onAddMoreCuts={handleAddMoreCutsFromCart}
            onUpdateWeight={updateCartItemWeight}
            onUpdatePrepNotes={updateCartItemPrepNotes}
            onRemoveItem={removeFromCart}
            onSubmitOrder={handleCheckoutSubmit}
          />

          <OrderSlipModal
            order={activeSlipOrder}
            onClose={() => setActiveSlipOrder(null)}
          />

          <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
        </div>
      </ErrorBoundary>
    );
  }

  return (
    <ErrorBoundary>
      <div className="min-h-screen flex flex-col pb-16 sm:pb-0 bg-[var(--bg-canvas)] text-[var(--text-primary)] overflow-x-clip transition-colors duration-200">
        <BrandedLoader />
        <ScrollProgressBar />
        <Header
          currentRoute="store"
          cartCount={cart.length}
          onNavigate={navigate}
          onOpenCart={() => setCartOpen(true)}
        />

        <main className="flex-1 animate-route-enter">
          <HeroSection onOrderNow={() => navigate('products')} />
          <TickerStrip />
          <ProductsTeaser
            products={websiteProducts}
            onViewAllProducts={() => navigate('products')}
            onOpenOrderPanel={openOrderPanel}
          />
          <OurCraftSection
            onOpenCatalogue={() => navigate('catalogue')}
            onOrderNow={() => navigate('products')}
          />
          <WhoWeServeAndProcess
            onOrderNow={() => navigate('products')}
            onSelectClientType={(type) => setClientOrderType(type)}
          />
          <ExportsTeaserBanner onOpenExports={() => navigate('exports')} />
          <FaqSection />
        </main>

        <Footer onNavigate={navigate} />

        <MobileStorefrontBottomBar onOrderNow={() => navigate('products')} />

        <BackToTopButton />

        <LiveChatWidget />

        <OrderCategoryPanel
          product={orderPanelSelection?.product ?? null}
          allProducts={websiteProducts}
          initialCut={orderPanelSelection?.initialCut}
          cart={enrichedCart}
          onClose={() => setOrderPanelSelection(null)}
          onAddToCart={handleAddToCart}
          onUpdateCartWeight={updateCartItemWeight}
          onRemoveCartItem={removeFromCart}
          onProceedToCheckout={() => setCartOpen(true)}
        />

        <ClientOrderPanel
          clientType={clientOrderType}
          products={websiteProducts}
          cartCount={enrichedCart.length}
          onClose={() => setClientOrderType(null)}
          onOpenCart={() => setCartOpen(true)}
          onOpenCatalogBuilder={() => websiteProducts[0] && openOrderPanel(websiteProducts[0])}
          onSubmitInquiryOrder={handleClientInquirySubmit}
          onNotify={showToast}
        />

        <CartCheckoutDrawer
          isOpen={cartOpen}
          cart={enrichedCart}
          onClose={() => setCartOpen(false)}
          onAddMoreCuts={handleAddMoreCutsFromCart}
          onUpdateWeight={updateCartItemWeight}
          onUpdatePrepNotes={updateCartItemPrepNotes}
          onRemoveItem={removeFromCart}
          onSubmitOrder={handleCheckoutSubmit}
        />

        <OrderSlipModal
          order={activeSlipOrder}
          onClose={() => setActiveSlipOrder(null)}
        />

        <Toast message={toastMessage} onDismiss={() => setToastMessage(null)} />
      </div>
    </ErrorBoundary>
  );
}

export default App;
