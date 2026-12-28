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
import { resolveDisplayProducts } from './data/fallbackCatalog';
import { calculateCartTotals, formatKg, getVisibleProducts } from './lib/butcheryLogic';
import { useButcheryStore } from './store/useButcheryStore';
import type { AppRoute, CheckoutFormInput, ClientType, Order, Product } from './types';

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
    placeOrder,
    submitClientInquiryOrder,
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

  const visibleProducts = useMemo(() => getVisibleProducts(products), [products]);
  const displayProducts = useMemo(
    () => resolveDisplayProducts(visibleProducts, products.length),
    [visibleProducts, products.length]
  );
  const cartTotals = useMemo(() => calculateCartTotals(cart), [cart]);

  const openOrderPanel = useCallback((product: Product, initialCut?: string) => {
    setOrderPanelSelection({ product, initialCut });
  }, []);

  const handleAddMoreCutsFromCart = useCallback(() => {
    setCartOpen(false);
    if (displayProducts.length > 0) {
      setOrderPanelSelection({ product: displayProducts[0] });
    }
  }, [displayProducts]);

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
      showToast(`Added ${formatKg(weightKg)} of ${cut} to your cart.`);
    },
    [addToCart, showToast]
  );

  const handleCheckoutSubmit = useCallback(
    async (form: CheckoutFormInput) => {
      const createdOrder = await placeOrder(form);
      setCartOpen(false);
      setActiveSlipOrder(createdOrder);
      showToast(`Order ${createdOrder.orderNumber} logged. Your Digital Order Slip is ready.`);
    },
    [placeOrder, showToast]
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
            allProducts={displayProducts}
            initialCut={orderPanelSelection?.initialCut}
            cart={cart}
            onClose={() => setOrderPanelSelection(null)}
            onAddToCart={handleAddToCart}
            onUpdateCartWeight={updateCartItemWeight}
            onRemoveCartItem={removeFromCart}
            onProceedToCheckout={() => setCartOpen(true)}
          />

          <CartCheckoutDrawer
            isOpen={cartOpen}
            cart={cart}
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
            allProducts={displayProducts}
            initialCut={orderPanelSelection?.initialCut}
            cart={cart}
            onClose={() => setOrderPanelSelection(null)}
            onAddToCart={handleAddToCart}
            onUpdateCartWeight={updateCartItemWeight}
            onRemoveCartItem={removeFromCart}
            onProceedToCheckout={() => setCartOpen(true)}
          />

          <CartCheckoutDrawer
            isOpen={cartOpen}
            cart={cart}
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
              products={displayProducts}
              loading={productsLoading}
              error={productsError}
              cartCount={cart.length}
              cartTotalKg={cartTotals.totalWeightKg}
              onOpenOrderPanel={openOrderPanel}
              onOpenCart={() => setCartOpen(true)}
              onNavigate={navigate}
            />
            <FaqSection />
          </main>

          <Footer onNavigate={navigate} />

          <MobileStorefrontBottomBar onOrderNow={() => displayProducts[0] && openOrderPanel(displayProducts[0])} />

          <BackToTopButton />

          <LiveChatWidget />

          <OrderCategoryPanel
            product={orderPanelSelection?.product ?? null}
            allProducts={displayProducts}
            initialCut={orderPanelSelection?.initialCut}
            cart={cart}
            onClose={() => setOrderPanelSelection(null)}
            onAddToCart={handleAddToCart}
            onUpdateCartWeight={updateCartItemWeight}
            onRemoveCartItem={removeFromCart}
            onProceedToCheckout={() => setCartOpen(true)}
          />

          <ClientOrderPanel
            clientType={clientOrderType}
            products={displayProducts}
            cartCount={cart.length}
            onClose={() => setClientOrderType(null)}
            onOpenCart={() => setCartOpen(true)}
            onOpenCatalogBuilder={() => displayProducts[0] && openOrderPanel(displayProducts[0])}
            onSubmitInquiryOrder={submitClientInquiryOrder}
            onNotify={showToast}
          />

          <CartCheckoutDrawer
            isOpen={cartOpen}
            cart={cart}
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
            products={displayProducts}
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
          allProducts={displayProducts}
          initialCut={orderPanelSelection?.initialCut}
          cart={cart}
          onClose={() => setOrderPanelSelection(null)}
          onAddToCart={handleAddToCart}
          onUpdateCartWeight={updateCartItemWeight}
          onRemoveCartItem={removeFromCart}
          onProceedToCheckout={() => setCartOpen(true)}
        />

        <ClientOrderPanel
          clientType={clientOrderType}
          products={displayProducts}
          cartCount={cart.length}
          onClose={() => setClientOrderType(null)}
          onOpenCart={() => setCartOpen(true)}
          onOpenCatalogBuilder={() => displayProducts[0] && openOrderPanel(displayProducts[0])}
          onSubmitInquiryOrder={submitClientInquiryOrder}
          onNotify={showToast}
        />

        <CartCheckoutDrawer
          isOpen={cartOpen}
          cart={cart}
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
