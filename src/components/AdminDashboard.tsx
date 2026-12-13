import { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Clock,
  Eye,
  Loader2,
  MessageCircle,
  MessageSquareText,
  Package,
  Phone,
  PhoneCall,
  Search,
  ShoppingBag,
  X,
} from 'lucide-react';
import type { User } from 'firebase/auth';
import { useAdminChats } from '../hooks/useAdminChats';
import { AdminCustomersPanel } from './AdminCustomersPanel';
import { AdminProductsPanel } from './AdminProductsPanel';
import {
  buildWhatsAppOrderUrl,
  calculateOrderTotalWeightKg,
  formatKg,
  ORDER_STATUS_META,
} from '../lib/butcheryLogic';
import { signOutStaff } from '../lib/firebase';
import type {
  AdminSection,
  ClientType,
  CustomerRecord,
  Order,
  OrderItem,
  OrderInternalNotes,
  OrderStatus,
  Product,
} from '../types';
import type { ApprovedAdminProfile } from '../lib/firebase';
import { AdminLayout } from './AdminLayout';
import { AdminLoginScreen } from './AdminLoginScreen';
import { AdminMessagesPanel } from './AdminMessagesPanel';
import { OrderDetailSlideOut } from './OrderDetailSlideOut';

interface AdminDashboardProps {
  products: Product[];
  orders: Order[];
  customers: CustomerRecord[];
  firebaseUser: User | null;
  adminProfile: ApprovedAdminProfile | null;
  authReady: boolean;
  isFirebaseAdmin: boolean;
  adminCheckLoading: boolean;
  ordersLoading: boolean;
  ordersError: string | null;
  productsLoading: boolean;
  productsError: string | null;
  customersLoading: boolean;
  customersError: string | null;
  onUpdateOrderStatus: (
    orderId: string,
    nextStatus: OrderStatus
  ) => Promise<'deducted' | 'restored' | 'none'>;
  onUpdateOrderDetails?: (
    orderId: string,
    patch: {
      deliveryAddress?: string;
      deliveryZone?: string;
      deliveryInstructions?: string;
      items?: OrderItem[];
      clientType?: ClientType;
    }
  ) => Promise<void>;
  onLoadInternalNotes?: (orderId: string) => Promise<OrderInternalNotes | null>;
  onSaveInternalNotes?: (orderId: string, text: string) => Promise<void>;
  onViewOrderSlip: (order: Order) => void;
  onSaveProduct: (product: Product) => Promise<void>;
  onDeleteProduct: (productId: string) => Promise<void>;
  onBackToStore: () => void;
  onNotify: (message: string) => void;
}

const ORDER_STATUS_BAR_CLASS: Record<OrderStatus, string> = {
  New: 'border-l-[#2563EB]',
  Called: 'border-l-[#D97706]',
  Confirmed: 'border-l-[#7C3AED]',
  Delivered: 'border-l-[#16A34A]',
  Cancelled: 'border-l-[#6B7280]',
};

const ORDER_STATUS_INDICATOR_CLASS: Record<OrderStatus, string> = {
  New: 'bg-[#2563EB]',
  Called: 'bg-[#D97706]',
  Confirmed: 'bg-[#7C3AED]',
  Delivered: 'bg-[#16A34A]',
  Cancelled: 'bg-[#6B7280]',
};

function formatRelativeTime(value: string): string {
  const timestamp = Date.parse(value);
  if (!Number.isFinite(timestamp)) return 'Time unavailable';

  const elapsedMs = Math.max(0, Date.now() - timestamp);
  const minutes = Math.floor(elapsedMs / 60_000);
  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes} min ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} ${days === 1 ? 'day' : 'days'} ago`;

  return new Date(timestamp).toLocaleDateString('en-KE', {
    month: 'short',
    day: 'numeric',
  });
}

export function AdminDashboard({
  products,
  orders,
  customers,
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
  onUpdateOrderStatus,
  onUpdateOrderDetails,
  onLoadInternalNotes,
  onSaveInternalNotes,
  onViewOrderSlip,
  onSaveProduct,
  onDeleteProduct,
  onBackToStore,
  onNotify,
}: AdminDashboardProps) {
  const [activeSection, setActiveSection] = useState<AdminSection>('dashboard');
  const [dashboardStatusFilter, setDashboardStatusFilter] = useState<OrderStatus | 'All'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [markingCalledOrderId, setMarkingCalledOrderId] = useState<string | null>(null);

  const adminChats = useAdminChats({
    isFirebaseAdmin,
    firebaseUser,
    onOpenMessagesTab: () => setActiveSection('messages'),
  });

  // Calculate active selected order directly from live orders so updates reflect instantly
  const selectedOrderForSlideOut = useMemo(() => {
    if (!selectedOrderId) return null;
    return orders.find((o) => o.id === selectedOrderId) ?? null;
  }, [orders, selectedOrderId]);

  // Today ISO date in Kenyan / local format
  const todayIso = useMemo(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }, []);

  // 5 KPI counts calculated in memory (Zero additional Firestore read cost)
  const newOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'New').length,
    [orders]
  );

  const toCallCount = useMemo(
    () => orders.filter((o) => o.status === 'New').length,
    [orders]
  );

  const attentionOrders = useMemo(
    () =>
      orders
        .filter((order) => order.status === 'New' || order.status === 'Called')
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt)),
    [orders]
  );

  const confirmedCount = useMemo(
    () => orders.filter((o) => o.status === 'Confirmed').length,
    [orders]
  );

  const deliveredTodayCount = useMemo(() => {
    return orders.filter((o) => {
      if (o.status !== 'Delivered') return false;
      const day = o.deliveredAt ? o.deliveredAt.slice(0, 10) : o.createdAt.slice(0, 10);
      return day === todayIso;
    }).length;
  }, [orders, todayIso]);

  // Latest Orders list (newest first, filtered by status & search)
  const filteredLatestOrders = useMemo(() => {
    return orders.filter((order) => {
      if (dashboardStatusFilter !== 'All' && order.status !== dashboardStatusFilter) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase().trim();
      return (
        order.orderNumber.toLowerCase().includes(q) ||
        order.customerName.toLowerCase().includes(q) ||
        order.customerPhone.includes(q) ||
        order.county.toLowerCase().includes(q) ||
        order.area.toLowerCase().includes(q) ||
        order.deliveryAddress.toLowerCase().includes(q) ||
        order.deliveryZone.toLowerCase().includes(q)
      );
    });
  }, [orders, dashboardStatusFilter, searchQuery]);

  const handleSignOut = async () => {
    await signOutStaff();
    onNotify('Signed out of Victoria Butcheries Admin.');
  };

  const handleMarkAsCalled = async (order: Order) => {
    setMarkingCalledOrderId(order.id);
    try {
      await onUpdateOrderStatus(order.id, 'Called');
      onNotify(`Order ${order.orderNumber} marked as called.`);
    } catch (error) {
      console.error(`Unable to mark order ${order.orderNumber} as called.`, error);
      onNotify(`Could not update order ${order.orderNumber}. Please try again.`);
    } finally {
      setMarkingCalledOrderId(null);
    }
  };

  const handleKpiCardClick = (target: 'new' | 'to_call' | 'confirmed' | 'delivered' | 'messages') => {
    if (target === 'messages') {
      setActiveSection('messages');
      return;
    }
    if (target === 'new' || target === 'to_call') {
      setDashboardStatusFilter('New');
    } else if (target === 'confirmed') {
      setDashboardStatusFilter('Confirmed');
    } else if (target === 'delivered') {
      setDashboardStatusFilter('Delivered');
    }
    // Scroll smoothly to orders section
    const ordersEl = document.getElementById('dashboard-latest-orders');
    if (ordersEl) {
      ordersEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  if (!authReady || adminCheckLoading) {
    return (
      <div
        className="min-h-screen bg-[#F8F4EC] flex items-center justify-center px-4"
        data-testid="admin-auth-loading"
      >
        <div className="bg-white border border-[#E5DCCD] rounded-xl px-8 py-7 text-center shadow-sm max-w-sm w-full">
          <Loader2
            className="w-6 h-6 text-[#6E0F1F] animate-spin mx-auto"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-[#171412]">
            Verifying admin session...
          </p>
          <p className="mt-1 text-xs text-[#6B6157]">
            Checking approved staff access with Firebase.
          </p>
        </div>
      </div>
    );
  }

  if (!isFirebaseAdmin) {
    return (
      <AdminLoginScreen
        onBackToStore={onBackToStore}
        onNotify={onNotify}
      />
    );
  }

  return (
    <AdminLayout
      activeSection={activeSection}
      adminEmail={adminProfile?.email ?? firebaseUser?.email ?? null}
      adminName={
        adminProfile?.name ||
        firebaseUser?.displayName?.trim() ||
        firebaseUser?.email?.split('@')[0]?.replace(/[._-]+/g, ' ').replace(/\b[a-z]/g, (letter) => letter.toUpperCase()) ||
        'Administrator'
      }
      newOrdersCount={newOrdersCount}
      unreadMessagesCount={adminChats.totalUnreadCount}
      onSelectSection={setActiveSection}
      onBackToStore={onBackToStore}
      onSignOut={handleSignOut}
    >
      {activeSection === 'messages' ? (
        <div className="space-y-4">
          <div className="hidden lg:block">
            <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E0F1F]">
              Live Customer Support
            </p>
            <h1 className="font-display text-3xl font-bold text-[#171412] mt-1">
              Messages
            </h1>
          </div>

          <AdminMessagesPanel
            isFirebaseAdmin={isFirebaseAdmin}
            conversations={adminChats.conversations}
            selectedChatId={adminChats.selectedChatId}
            selectedConversation={adminChats.selectedConversation}
            activeMessages={adminChats.activeMessages}
            loadingConversations={adminChats.loadingConversations}
            listenerError={adminChats.listenerError}
            alertsEnabled={adminChats.alertsEnabled}
            notificationPermission={adminChats.notificationPermission}
            onSelectChat={adminChats.setSelectedChatId}
            onEnableAlerts={adminChats.enableAlerts}
            onDisableAlerts={adminChats.disableAlerts}
            onSendReply={adminChats.sendAdminReply}
            onRetryReply={adminChats.retryAdminReply}
            onSetConversationStatus={adminChats.setConversationStatus}
            onNotify={onNotify}
          />
        </div>
      ) : activeSection === 'customers' ? (
        <AdminCustomersPanel
          customers={customers}
          loading={customersLoading}
          error={customersError}
        />
      ) : activeSection === 'products' ? (
        <AdminProductsPanel
          products={products}
          loading={productsLoading}
          error={productsError}
          onSave={onSaveProduct}
          onDelete={onDeleteProduct}
          onNotify={onNotify}
        />
      ) : (
        /* SECTION 1: DASHBOARD */
        <div className="space-y-6" data-testid={`admin-section-${activeSection}`}>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-emerald-600 animate-pulse" />
                <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#6E0F1F]">
                  Victoria Butcheries · Operations
                </p>
              </div>
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#171412] mt-0.5">
                {activeSection === 'orders' ? 'Orders' : 'Dashboard'}
              </h1>
            </div>
          </div>

          {/* Firestore Error Alert */}
          {ordersError && (
            <div
              role="alert"
              className="rounded-lg bg-[#FEF2F2] border border-[#FECACA] px-4 py-3 flex items-start gap-2.5 text-xs text-[#991B1B]"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{ordersError}</p>
            </div>
          )}

          <section
            aria-labelledby="needs-attention-title"
            className="overflow-hidden rounded-xl border border-[#E5DCCD] bg-white shadow-sm"
            data-testid="needs-attention"
          >
            <div className="flex items-center justify-between gap-3 border-b border-[#EFE8DC] bg-[#FBF8F1] px-4 py-3 sm:px-5">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#6E0F1F]/10 text-[#6E0F1F]">
                  <PhoneCall className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <h2 id="needs-attention-title" className="text-sm font-bold text-[#171412]">
                    Needs attention
                  </h2>
                  <p className="text-xs text-[#6B6157]">
                    New and called orders awaiting follow-up
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-[#B8935A]/20 px-2.5 py-1 text-xs font-bold tabular-nums text-[#171412]">
                {ordersLoading ? '—' : attentionOrders.length}
              </span>
            </div>

            {ordersLoading ? (
              <div className="flex min-h-20 items-center justify-center gap-2 px-4 text-sm text-[#6B6157]">
                <Loader2 className="h-4 w-4 animate-spin text-[#6E0F1F]" aria-hidden="true" />
                Loading orders that need attention…
              </div>
            ) : ordersError ? (
              <p className="px-4 py-5 text-sm text-[#6B6157] sm:px-5">
                Orders needing attention could not be loaded.
              </p>
            ) : attentionOrders.length === 0 ? (
              <p className="px-4 py-5 text-sm text-[#6B6157] sm:px-5">
                You’re all caught up. No new or called orders need follow-up.
              </p>
            ) : (
              <div className="grid gap-2 p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-3">
                {attentionOrders.map((order) => {
                  const cleanTel = `tel:${order.customerPhone.replace(/\s+/g, '')}`;
                  const statusMeta = ORDER_STATUS_META[order.status];
                  return (
                    <article
                      key={order.id}
                      className={`flex min-w-0 items-center justify-between gap-3 rounded-lg border border-[#E5DCCD] border-l-4 bg-white p-3 ${
                        order.status === 'New' ? 'border-l-[#2563EB]' : 'border-l-[#D97706]'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="truncate font-mono text-xs font-bold text-[#171412]">
                            {order.orderNumber}
                          </span>
                          <span
                            className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusMeta.textClass} ${statusMeta.bgClass} ${statusMeta.borderClass}`}
                          >
                            {order.status}
                          </span>
                        </div>
                        <p className="mt-1 truncate text-sm font-semibold text-[#171412]">
                          {order.customerName}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-[#6B6157]">
                          <Clock className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <time dateTime={order.createdAt}>{formatRelativeTime(order.createdAt)}</time>
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-col gap-1.5">
                        <a
                          href={cleanTel}
                          className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-md bg-[#6E0F1F] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#540B17]"
                        >
                          <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                          Call now
                        </a>
                        {order.status === 'New' && (
                          <button
                            type="button"
                            onClick={() => void handleMarkAsCalled(order)}
                            disabled={markingCalledOrderId === order.id}
                            className="inline-flex min-h-10 items-center justify-center rounded-md border border-[#D8CEBE] bg-white px-2 text-[11px] font-semibold text-[#575049] transition-colors hover:border-[#B8935A] disabled:cursor-wait disabled:opacity-60"
                          >
                            {markingCalledOrderId === order.id ? 'Updating…' : 'Mark as called'}
                          </button>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>

          {/* 5 Clickable KPI Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {/* 1. New Orders */}
            <button
              type="button"
              onClick={() => handleKpiCardClick('new')}
              data-testid="kpi-card-new"
              className="min-h-[132px] p-4 rounded-xl bg-white border border-[#E5DCCD] border-t-[3px] border-t-[#2563EB] shadow-sm hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] transition-all duration-200 text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#1D4ED8]">
                  New Orders
                </span>
                <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] text-[#1D4ED8] flex items-center justify-center">
                  <Package className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-mono tabular-nums font-bold text-[#171412] group-hover:text-[#1D4ED8] transition-colors">
                {ordersLoading ? '—' : newOrdersCount}
              </p>
              <p className="mt-1 text-[11px] text-[#6B6157] line-clamp-1">
                Awaiting review
              </p>
            </button>

            {/* 2. To Call */}
            <button
              type="button"
              onClick={() => handleKpiCardClick('to_call')}
              data-testid="kpi-card-to-call"
              className="min-h-[132px] p-4 rounded-xl bg-white border border-[#E5DCCD] border-t-[3px] border-t-[#D97706] shadow-sm hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D97706] transition-all duration-200 text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#B45309]">
                  To Call
                </span>
                <div className="w-7 h-7 rounded-lg bg-[#FFFBEB] text-[#B45309] flex items-center justify-center">
                  <PhoneCall className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-mono tabular-nums font-bold text-[#171412] group-hover:text-[#B45309] transition-colors">
                {ordersLoading ? '—' : toCallCount}
              </p>
              <p className="mt-1 text-[11px] text-[#6B6157] line-clamp-1">
                Pending phone check
              </p>
            </button>

            {/* 3. Confirmed */}
            <button
              type="button"
              onClick={() => handleKpiCardClick('confirmed')}
              data-testid="kpi-card-confirmed"
              className="min-h-[132px] p-4 rounded-xl bg-white border border-[#E5DCCD] border-t-[3px] border-t-[#7C3AED] shadow-sm hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7C3AED] transition-all duration-200 text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6D28D9]">
                  Confirmed
                </span>
                <div className="w-7 h-7 rounded-lg bg-[#F5F3FF] text-[#6D28D9] flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-mono tabular-nums font-bold text-[#171412] group-hover:text-[#6D28D9] transition-colors">
                {ordersLoading ? '—' : confirmedCount}
              </p>
              <p className="mt-1 text-[11px] text-[#6B6157] line-clamp-1">
                Being cut &amp; packed
              </p>
            </button>

            {/* 4. Delivered Today */}
            <button
              type="button"
              onClick={() => handleKpiCardClick('delivered')}
              data-testid="kpi-card-delivered"
              className="min-h-[132px] p-4 rounded-xl bg-white border border-[#E5DCCD] border-t-[3px] border-t-[#15803D] shadow-sm hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15803D] transition-all duration-200 text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#15803D]">
                  Delivered Today
                </span>
                <div className="w-7 h-7 rounded-lg bg-[#F0FDF4] text-[#15803D] flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-mono tabular-nums font-bold text-[#171412] group-hover:text-[#15803D] transition-colors">
                {ordersLoading ? '—' : deliveredTodayCount}
              </p>
              <p className="mt-1 text-[11px] text-[#6B6157] line-clamp-1">
                Completed today
              </p>
            </button>

            {/* 5. Unread Messages */}
            <button
              type="button"
              onClick={() => handleKpiCardClick('messages')}
              data-testid="kpi-card-unread-messages"
              className="col-span-2 sm:col-span-1 min-h-[132px] p-4 rounded-xl bg-white border border-[#E5DCCD] border-t-[3px] border-t-[#6E0F1F] shadow-sm hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#6E0F1F] transition-all duration-200 text-left group cursor-pointer"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6E0F1F]">
                  Unread Chats
                </span>
                <div className="w-7 h-7 rounded-lg bg-[#FDF2F4] text-[#6E0F1F] flex items-center justify-center">
                  <MessageSquareText className="w-4 h-4" aria-hidden="true" />
                </div>
              </div>
              <p className="mt-2 text-2xl sm:text-3xl font-mono tabular-nums font-bold text-[#171412] group-hover:text-[#6E0F1F] transition-colors">
                {adminChats.loadingConversations ? '—' : adminChats.totalUnreadCount}
              </p>
              <p className="mt-1 text-[11px] text-[#6B6157] line-clamp-1">
                Open live chat inbox &rarr;
              </p>
            </button>
          </div>

          {/* Latest Orders Section */}
          <div
            id="dashboard-latest-orders"
            className="bg-white border border-[#E5DCCD] rounded-xl shadow-sm overflow-hidden"
          >
            {/* Orders Header & Filter Bar */}
            <div className="p-4 sm:p-5 border-b border-[#EFE8DC] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#171412] flex items-center gap-2">
                    <span>Latest Orders</span>
                    <span className="text-xs font-mono font-normal text-[#6B6157] px-2 py-0.5 rounded-full bg-[#F8F4EC] border border-[#E5DCCD]">
                      {filteredLatestOrders.length} {filteredLatestOrders.length === 1 ? 'order' : 'orders'}
                    </span>
                  </h2>
                  <p className="text-xs text-[#6B6157] mt-0.5">
                    Click any order row to open the full order details slide-out drawer.
                  </p>
                </div>

                {/* Search Bar */}
                <div className="relative min-w-[240px]">
                  <Search className="w-4 h-4 text-[#8C8277] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search order #, customer, phone..."
                    className="w-full pl-9 pr-8 py-2 text-xs bg-[#F8F4EC] border border-[#D8CEBE] rounded-lg text-[#171412] placeholder:text-[#8C8277] focus:outline-none focus:border-[#6E0F1F]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#8C8277] hover:text-[#171412]"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Status Tabs */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
                {(['All', 'New', 'Called', 'Confirmed', 'Delivered', 'Cancelled'] as const).map((status) => {
                  const isActive = dashboardStatusFilter === status;
                  const count =
                    status === 'All'
                      ? orders.length
                      : orders.filter((o) => o.status === status).length;
                  return (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setDashboardStatusFilter(status)}
                      data-testid={`filter-tab-${status.toLowerCase()}`}
                      className={`min-h-[32px] px-3 py-1 rounded-md text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer inline-flex items-center gap-1.5 ${
                        isActive
                          ? 'bg-[#171412] text-white shadow-xs'
                          : 'bg-[#F8F4EC] text-[#575049] hover:bg-[#EFE8DC] border border-[#E5DCCD]'
                      }`}
                    >
                      <span>{status}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                          isActive ? 'bg-white/20 text-white' : 'bg-white text-[#6B6157]'
                        }`}
                      >
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Orders Content: Table on Desktop, Cards on Mobile */}
            {ordersLoading ? (
              <div className="p-8 text-center">
                <Loader2 className="w-6 h-6 text-[#6E0F1F] animate-spin mx-auto" />
                <p className="mt-2 text-xs font-semibold text-[#171412]">Loading latest orders...</p>
              </div>
            ) : filteredLatestOrders.length === 0 ? (
              <div className="p-10 text-center" data-testid="orders-empty-state">
                <div className="w-12 h-12 rounded-full bg-[#F8F4EC] border border-[#E5DCCD] text-[#6E0F1F] flex items-center justify-center mx-auto mb-3">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <h3 className="text-sm font-bold text-[#171412]">
                  {searchQuery || dashboardStatusFilter !== 'All'
                    ? 'No matching orders found'
                    : 'No orders logged yet today'}
                </h3>
                <p className="text-xs text-[#6B6157] max-w-sm mx-auto mt-1">
                  {searchQuery || dashboardStatusFilter !== 'All'
                    ? 'Try clearing your search query or switching to another status filter.'
                    : 'Customer orders and inquiry submissions will appear here in real time.'}
                </p>
                {(searchQuery || dashboardStatusFilter !== 'All') && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setDashboardStatusFilter('All');
                    }}
                    className="mt-3 text-xs font-semibold text-[#6E0F1F] hover:underline cursor-pointer"
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Desktop Table View (>= 768px) */}
                <div className="hidden md:block overflow-x-auto">
                  <table className="w-full text-left text-xs" data-testid="latest-orders-table">
                    <thead className="bg-[#F8F4EC] text-[#6B6157] uppercase tracking-wider text-[10px] border-b border-[#EFE8DC]">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Order # &amp; Date</th>
                        <th className="py-3 px-4 font-semibold">Customer &amp; Phone</th>
                        <th className="py-3 px-4 font-semibold">Client Type</th>
                        <th className="py-3 px-4 font-semibold">Delivery Location</th>
                        <th className="py-3 px-4 font-semibold">Cuts / Weight</th>
                        <th className="py-3 px-4 font-semibold">Status</th>
                        <th className="py-3 px-4 font-semibold text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EFE8DC]">
                      {filteredLatestOrders.slice(0, 15).map((order) => {
                        const statusMeta = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.New;
                        const totalKg = calculateOrderTotalWeightKg(order.items);
                        const cleanTel = `tel:${order.customerPhone.replace(/\s+/g, '')}`;
                        const whatsappLink = buildWhatsAppOrderUrl(order);

                        return (
                          <tr
                            key={order.id}
                            onClick={() => setSelectedOrderId(order.id)}
                            className={`hover:bg-[#F8F4EC]/60 transition-colors cursor-pointer group ${ORDER_STATUS_BAR_CLASS[order.status]}`}
                            data-testid={`order-row-${order.orderNumber}`}
                          >
                            {/* Order Number & Date */}
                            <td className="relative py-3.5 pl-5 pr-4">
                              <span
                                aria-hidden="true"
                                className={`absolute inset-y-0 left-0 w-1 ${ORDER_STATUS_INDICATOR_CLASS[order.status]}`}
                              />
                              <span className="font-mono font-bold text-[#171412] group-hover:text-[#6E0F1F] transition-colors">
                                {order.orderNumber}
                              </span>
                              <time
                                dateTime={order.createdAt}
                                title={new Date(order.createdAt).toLocaleString('en-KE')}
                                className="mt-0.5 block text-[11px] text-[#756A5F]"
                              >
                                {formatRelativeTime(order.createdAt)}
                              </time>
                            </td>

                            {/* Customer & Phone */}
                            <td className="py-3.5 px-4">
                              <p className="font-semibold text-[#171412] truncate max-w-[150px]">
                                {order.customerName}
                              </p>
                              <p className="font-mono text-[11px] text-[#6B6157]">
                                {order.customerPhone}
                              </p>
                            </td>

                            {/* Client Type Badge */}
                            <td className="py-3.5 px-4">
                              <span
                                className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full inline-block ${
                                  order.clientType === 'Hotel'
                                    ? 'bg-[#6E0F1F]/10 text-[#6E0F1F] border border-[#6E0F1F]/20'
                                    : order.clientType === 'Supermarket'
                                    ? 'bg-[#B8935A]/15 text-[#171412] border border-[#B8935A]/30'
                                    : 'bg-[#F8F4EC] text-[#575049] border border-[#E5DCCD]'
                                }`}
                              >
                                {order.clientType}
                              </span>
                            </td>

                            {/* Delivery Location */}
                            <td className="py-3.5 px-4 max-w-[180px]">
                              <p className="font-medium text-[#171412] truncate">
                                {order.county ? `${order.county} County · ` : ''}
                                {order.deliveryZone}
                              </p>
                              <p className="text-[11px] text-[#756A5F] truncate">
                                {order.area}
                              </p>
                            </td>

                            {/* Cuts & Weight (No Prices) */}
                            <td className="py-3.5 px-4">
                              <p className="font-mono font-bold text-[#171412]">
                                {formatKg(totalKg)}
                              </p>
                              <p className="text-[11px] text-[#756A5F]">
                                {order.items.length} {order.items.length === 1 ? 'cut' : 'cuts'}
                              </p>
                            </td>

                            {/* Status Badge */}
                            <td className="py-3.5 px-4">
                              <span
                                className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border inline-block whitespace-nowrap ${statusMeta.textClass} ${statusMeta.bgClass} ${statusMeta.borderClass}`}
                              >
                                {order.status}
                              </span>
                            </td>

                            {/* Actions */}
                            <td className="py-3.5 px-4 text-right">
                              <div
                                className="inline-flex items-center gap-1.5"
                                onClick={(e) => e.stopPropagation()}
                              >
                                <a
                                  href={cleanTel}
                                  title="Call customer"
                                  aria-label={`Call ${order.customerName}`}
                                  className="h-10 w-10 rounded-md bg-[#F8F4EC] hover:bg-[#EFE8DC] text-[#171412] inline-flex items-center justify-center transition-colors"
                                >
                                  <Phone className="w-4 h-4 text-[#6E0F1F]" />
                                </a>
                                <a
                                  href={whatsappLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  title="WhatsApp customer"
                                  aria-label={`WhatsApp ${order.customerName}`}
                                  className="h-10 w-10 rounded-md bg-[#6E0F1F]/10 hover:bg-[#6E0F1F]/20 text-[#6E0F1F] inline-flex items-center justify-center transition-colors"
                                >
                                  <MessageCircle className="w-4 h-4" />
                                </a>
                                {order.status === 'New' && (
                                  <button
                                    type="button"
                                    onClick={() => void handleMarkAsCalled(order)}
                                    disabled={markingCalledOrderId === order.id}
                                    className="h-10 rounded-md border border-[#D8CEBE] bg-white px-2.5 text-[11px] font-semibold text-[#575049] transition-colors hover:border-[#B8935A] disabled:cursor-wait disabled:opacity-60"
                                  >
                                    {markingCalledOrderId === order.id ? 'Updating…' : 'Mark as called'}
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => setSelectedOrderId(order.id)}
                                  className="h-10 px-3 rounded-md bg-[#6E0F1F] hover:bg-[#540B17] text-white text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                                >
                                  <span>Details</span>
                                  <ChevronRight className="w-3 h-3 text-[#D8C19A]" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Cards View (< 768px) */}
                <div className="md:hidden divide-y divide-[#EFE8DC]" data-testid="latest-orders-mobile-list">
                  {filteredLatestOrders.slice(0, 15).map((order) => {
                    const statusMeta = ORDER_STATUS_META[order.status] ?? ORDER_STATUS_META.New;
                    const totalKg = calculateOrderTotalWeightKg(order.items);
                    const cleanTel = `tel:${order.customerPhone.replace(/\s+/g, '')}`;
                    const whatsappLink = buildWhatsAppOrderUrl(order);

                    return (
                      <div
                        key={order.id}
                        onClick={() => setSelectedOrderId(order.id)}
                        className={`border-l-4 p-4 hover:bg-[#F8F4EC]/60 transition-colors cursor-pointer space-y-2.5 ${ORDER_STATUS_BAR_CLASS[order.status]}`}
                        data-testid={`order-mobile-card-${order.orderNumber}`}
                      >
                        {/* Top row: Order Number, Client Type, Status */}
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-sm text-[#171412]">
                              {order.orderNumber}
                            </span>
                            <span
                              className={`text-[9px] font-semibold uppercase tracking-wider px-1.5 py-0.5 rounded-full ${
                                order.clientType === 'Hotel'
                                  ? 'bg-[#6E0F1F]/10 text-[#6E0F1F]'
                                  : order.clientType === 'Supermarket'
                                  ? 'bg-[#B8935A]/20 text-[#171412]'
                                  : 'bg-[#F8F4EC] text-[#575049]'
                              }`}
                            >
                              {order.clientType}
                            </span>
                          </div>
                          <div className="flex shrink-0 flex-col items-end gap-1">
                            <span
                              className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${statusMeta.textClass} ${statusMeta.bgClass} ${statusMeta.borderClass}`}
                            >
                              {order.status}
                            </span>
                            <time
                              dateTime={order.createdAt}
                              title={new Date(order.createdAt).toLocaleString('en-KE')}
                              className="text-[10px] text-[#756A5F]"
                            >
                              {formatRelativeTime(order.createdAt)}
                            </time>
                          </div>
                        </div>

                        {/* Customer & Location */}
                        <div className="text-xs">
                          <p className="font-semibold text-[#171412]">{order.customerName}</p>
                          <p className="text-[11px] text-[#6B6157] font-mono mt-0.5">
                            {order.customerPhone}
                            {order.county ? ` · ${order.county} County` : ''}
                          </p>
                          <p className="text-[11px] text-[#6B6157] mt-0.5">
                            {order.area}
                          </p>
                        </div>

                        {/* Items & Total Weight */}
                        <div className="flex items-center justify-between text-xs pt-1 border-t border-[#EFE8DC]">
                          <span className="text-[#6B6157]">
                            {order.items.length} {order.items.length === 1 ? 'cut' : 'cuts'}
                          </span>
                          <span className="font-mono font-bold text-[#6E0F1F]">
                            {formatKg(totalKg)}
                          </span>
                        </div>

                        {/* Bottom Actions Row */}
                        <div
                          className="pt-1.5 flex flex-wrap items-center justify-between gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-2">
                            <a
                              href={cleanTel}
                              className="h-10 px-3 rounded-md bg-[#171412] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                            >
                              <Phone className="w-3.5 h-3.5 text-[#D8C19A]" />
                              <span>Call</span>
                            </a>
                            <a
                              href={whatsappLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="h-10 px-3 rounded-md bg-[#6E0F1F] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                            >
                              <MessageCircle className="w-3.5 h-3.5" />
                              <span>WhatsApp</span>
                            </a>
                          </div>

                          <div className="flex flex-wrap items-center gap-2">
                            {order.status === 'New' && (
                              <button
                                type="button"
                                onClick={() => void handleMarkAsCalled(order)}
                                disabled={markingCalledOrderId === order.id}
                                className="h-10 px-2.5 rounded-md border border-[#D8CEBE] bg-white text-[11px] font-semibold text-[#575049] hover:border-[#B8935A] disabled:cursor-wait disabled:opacity-60"
                              >
                                {markingCalledOrderId === order.id ? 'Updating…' : 'Mark as called'}
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => setSelectedOrderId(order.id)}
                              className="h-10 px-3 rounded-md bg-[#F8F4EC] border border-[#D8CEBE] hover:border-[#B8935A] text-xs font-semibold text-[#171412] inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>Details</span>
                              <ChevronRight className="w-3.5 h-3.5 text-[#B8935A]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </div>

          {/* Slide-out Order Details Drawer */}
          <OrderDetailSlideOut
            order={selectedOrderForSlideOut}
            isOpen={Boolean(selectedOrderForSlideOut)}
            onClose={() => setSelectedOrderId(null)}
            onUpdateStatus={onUpdateOrderStatus}
            onUpdateOrderDetails={onUpdateOrderDetails}
            onLoadInternalNotes={onLoadInternalNotes}
            onSaveInternalNotes={onSaveInternalNotes}
            onViewOrderSlip={onViewOrderSlip}
            onNotify={onNotify}
          />
        </div>
      )}
    </AdminLayout>
  );
}
