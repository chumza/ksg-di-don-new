import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { onAuthStateChanged, signOut, type User } from 'firebase/auth';
import {
  Calendar,
  CloudUpload,
  Disc3,
  Download,
  ExternalLink,
  FileText,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Ticket,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { auth } from '../../lib/firebase';
import {
  addAdminUser,
  checkIsAdminUser,
  deleteArticle,
  deleteBookingInquiry,
  deleteMerchItem,
  deleteShow,
  deleteSubscriber,
  deleteTrack,
  removeAdminUser,
  seedDefaultCatalogToFirestore,
  subscribeAdminArticles,
  subscribeAdminBookings,
  subscribeAdminMerch,
  subscribeAdminMerchOrders,
  subscribeAdminRoster,
  subscribeAdminShows,
  subscribeAdminSubscribers,
  subscribeAdminTicketOrders,
  subscribeAdminTracks,
  updateBookingInquiry,
  updateMerchOrderStatus,
  updateTicketOrderStatus,
  upsertArticle,
  upsertMerchItem,
  upsertShow,
  upsertTrack,
} from '../../lib/cmsService';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  buildSubscribersCsv,
  calculateAdminKpis,
  EMAIL_PATTERN,
  ID_PATTERN,
  type AdminUserRecord,
  type BookingRecord,
  type BookingStatus,
  type ManagedArticle,
  type ManagedMerchItem,
  type ManagedShow,
  type ManagedTrack,
  type MerchOrderRecord,
  type MerchOrderStatus,
  type ShowStatus,
  type SubscriberRecord,
  type TicketOrderRecord,
  type TicketOrderStatus,
  type TrackCategory,
} from '../../utils/adminLogic';
import { formatTrackDurationCompact } from '../../utils/storeLogic';
import { AdminGate } from './AdminGate';
import {
  ArticleEditorModal,
  MerchEditorModal,
  ShowEditorModal,
  TrackEditorModal,
} from './AdminEditors';

interface AdminConsoleProps {
  onExitAdmin: () => void;
}

type AdminTab =
  | 'overview'
  | 'music'
  | 'shows'
  | 'merch'
  | 'stories'
  | 'bookings'
  | 'orders';

type OrdersSubTab = 'tickets' | 'merch' | 'subscribers' | 'team';

const NAV_ITEMS: { id: AdminTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'music', label: 'Music & Catalog', icon: Disc3 },
  { id: 'shows', label: 'Live Shows', icon: Calendar },
  { id: 'merch', label: 'Merch Store', icon: ShoppingBag },
  { id: 'stories', label: 'Press & Stories', icon: FileText },
  { id: 'bookings', label: 'Bookings', icon: Inbox },
  { id: 'orders', label: 'Orders & Dispatch', icon: Ticket },
];

function formatDateShort(ms: number): string {
  if (!ms) return '—';
  return new Date(ms).toLocaleDateString('en-US', {
    month: 'short',
    day: '2-digit',
    year: 'numeric',
  });
}

export function AdminConsole({ onExitAdmin }: AdminConsoleProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isBootstrapped, setIsBootstrapped] = useState(false);

  // Navigation & UI state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [ordersSubTab, setOrdersSubTab] = useState<OrdersSubTab>('tickets');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toast, setToast] = useState<string>('');
  const [seeding, setSeeding] = useState(false);

  // Real-time Firestore collections
  const [tracks, setTracks] = useState<ManagedTrack[]>([]);
  const [shows, setShows] = useState<ManagedShow[]>([]);
  const [merch, setMerch] = useState<ManagedMerchItem[]>([]);
  const [articles, setArticles] = useState<ManagedArticle[]>([]);
  const [bookings, setBookings] = useState<BookingRecord[]>([]);
  const [ticketOrders, setTicketOrders] = useState<TicketOrderRecord[]>([]);
  const [merchOrders, setMerchOrders] = useState<MerchOrderRecord[]>([]);
  const [subscribers, setSubscribers] = useState<SubscriberRecord[]>([]);
  const [adminRoster, setAdminRoster] = useState<AdminUserRecord[]>([]);

  // Filter / search states
  const [trackFilter, setTrackFilter] = useState<'all' | TrackCategory>('all');
  const [trackSearch, setTrackSearch] = useState('');
  const [bookingFilter, setBookingFilter] = useState<'all' | BookingStatus>('all');
  const [bookingSearch, setBookingSearch] = useState('');
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);
  const [bookingNoteDraft, setBookingNoteDraft] = useState('');
  const [bookingStatusDraft, setBookingStatusDraft] = useState<BookingStatus>('new');

  // Editor modals
  const [trackModal, setTrackModal] = useState<{ open: boolean; item: ManagedTrack | null }>({
    open: false,
    item: null,
  });
  const [showModal, setShowModal] = useState<{ open: boolean; item: ManagedShow | null }>({
    open: false,
    item: null,
  });
  const [merchModal, setMerchModal] = useState<{ open: boolean; item: ManagedMerchItem | null }>({
    open: false,
    item: null,
  });
  const [articleModal, setArticleModal] = useState<{ open: boolean; item: ManagedArticle | null }>({
    open: false,
    item: null,
  });

  // Team access add form
  const [newAdminUid, setNewAdminUid] = useState('');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [newAdminLabel, setNewAdminLabel] = useState('');
  const [teamError, setTeamError] = useState('');

  const showToast = (message: string) => {
    setToast(message);
    window.setTimeout(() => {
      setToast((prev) => (prev === message ? '' : prev));
    }, 3200);
  };

  // Auth listener & RBAC check
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setIsBootstrapped(false);
        setAuthLoading(false);
        return;
      }
      setAuthLoading(true);
      const role = await checkIsAdminUser(nextUser);
      setIsAdmin(role.isAdmin);
      setIsBootstrapped(role.isBootstrapped);
      setAuthLoading(false);
    });
    return unsub;
  }, []);

  // Subscribe to all admin Firestore collections only once verified admin
  useEffect(() => {
    if (!isAdmin) return;
    const unsubs = [
      subscribeAdminTracks(setTracks),
      subscribeAdminShows(setShows),
      subscribeAdminMerch(setMerch),
      subscribeAdminArticles(setArticles),
      subscribeAdminBookings(setBookings),
      subscribeAdminTicketOrders(setTicketOrders),
      subscribeAdminMerchOrders(setMerchOrders),
      subscribeAdminSubscribers(setSubscribers),
      subscribeAdminRoster(setAdminRoster),
    ];
    return () => {
      unsubs.forEach((fn) => fn());
    };
  }, [isAdmin]);

  const kpis = useMemo(
    () =>
      calculateAdminKpis({
        tracks,
        shows,
        bookings,
        ticketOrders,
        merchOrders,
        subscribers,
      }),
    [tracks, shows, bookings, ticketOrders, merchOrders, subscribers]
  );

  const filteredTracks = useMemo(() => {
    const q = trackSearch.trim().toLowerCase();
    return tracks.filter((t) => {
      const catOk = trackFilter === 'all' || t.category === trackFilter;
      const searchOk =
        !q ||
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.releaseDate.toLowerCase().includes(q);
      return catOk && searchOk;
    });
  }, [tracks, trackFilter, trackSearch]);

  const filteredBookings = useMemo(() => {
    const q = bookingSearch.trim().toLowerCase();
    return bookings.filter((b) => {
      const statusOk = bookingFilter === 'all' || b.status === bookingFilter;
      const searchOk =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q) ||
        b.inquiryType.toLowerCase().includes(q) ||
        b.message.toLowerCase().includes(q);
      return statusOk && searchOk;
    });
  }, [bookings, bookingFilter, bookingSearch]);

  const selectedBooking = useMemo(
    () => bookings.find((b) => b.id === selectedBookingId) || null,
    [bookings, selectedBookingId]
  );

  useEffect(() => {
    if (selectedBooking) {
      setBookingStatusDraft(selectedBooking.status);
      setBookingNoteDraft(selectedBooking.adminNote);
    }
  }, [selectedBooking?.id]);

  // Gate non-authenticated or non-admin users cleanly
  if (authLoading || !user || !isAdmin) {
    return (
      <AdminGate
        user={user}
        authLoading={authLoading}
        isAuthorized={isAdmin}
        onExitAdmin={onExitAdmin}
      />
    );
  }

  const handleSeedStarterCatalog = async () => {
    setSeeding(true);
    try {
      const result = await seedDefaultCatalogToFirestore();
      showToast(
        `Synced ${result.tracksCount} tracks, ${result.showsCount} shows, ${result.merchCount} merch items & ${result.articlesCount} stories to Firestore.`
      );
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveBookingUpdate = async () => {
    if (!selectedBooking) return;
    await updateBookingInquiry(selectedBooking.id, bookingStatusDraft, bookingNoteDraft);
    showToast(`Updated booking inquiry from ${selectedBooking.name}.`);
  };

  const handleExportSubscribersCsv = () => {
    const csv = buildSubscribersCsv(subscribers);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ksg-di-don-dispatch-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Exported ${subscribers.length} subscribers to CSV.`);
  };

  const handleAddAdminMember = async (e: FormEvent) => {
    e.preventDefault();
    setTeamError('');
    if (!ID_PATTERN.test(newAdminUid.trim()) || newAdminUid.trim().length < 6) {
      setTeamError('Enter a valid Firebase Auth UID (letters, numbers, dashes, or underscores).');
      return;
    }
    if (!EMAIL_PATTERN.test(newAdminEmail.trim())) {
      setTeamError('Enter a valid Google email address.');
      return;
    }
    if (newAdminLabel.trim().length < 2) {
      setTeamError('Add a short role label (e.g. Tour Manager).');
      return;
    }
    await addAdminUser(newAdminUid.trim(), newAdminEmail.trim(), newAdminLabel.trim());
    setNewAdminUid('');
    setNewAdminEmail('');
    setNewAdminLabel('');
    showToast('Added team member to Studio Admin roster.');
  };

  const activeNavMeta = NAV_ITEMS.find((n) => n.id === activeTab) || NAV_ITEMS[0];
  const catalogEmpty =
    tracks.length === 0 && shows.length === 0 && merch.length === 0 && articles.length === 0;

  return (
    <div className="min-h-screen bg-[#0E0D15] text-white flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex w-[252px] shrink-0 bg-[#12111C] border-r border-white/[0.08] flex-col">
        <div className="h-16 px-5 border-b border-white/[0.08] flex items-center justify-between">
          <div>
            <p className="font-display text-[16px] font-bold tracking-[-0.02em] text-white leading-none">
              KSG DI DON
            </p>
            <p className="mt-1 text-[10px] font-display uppercase tracking-[0.16em] text-[#FF785A]">
              Studio Console
            </p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Admin sections">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const badgeCount =
              item.id === 'bookings' ? kpis.openBookings : undefined;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full px-3.5 py-2.5 rounded-[6px] text-[13px] font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#4F0A23] text-white'
                    : 'text-[#BDBCC6] hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${active ? 'text-[#FF785A]' : 'text-[#8C8B96]'}`} />
                  {item.label}
                </span>
                {badgeCount !== undefined && badgeCount > 0 && (
                  <span className="font-mono-tabular text-[11px] text-[#FFB8A8]">{badgeCount}</span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/[0.08] space-y-2.5">
          <div className="px-2">
            <p className="text-[11px] uppercase tracking-[0.12em] text-[#8C8B96]">Signed In</p>
            <p className="mt-0.5 text-[12px] text-white truncate">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={() => void signOut(auth)}
            className="w-full px-3.5 py-2 rounded-[5px] bg-white/[0.05] hover:bg-white/[0.1] text-[12px] font-medium text-[#D0CFD9] flex items-center justify-center gap-2 cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[260px] bg-[#12111C] border-r border-white/10 flex flex-col h-full">
            <div className="h-16 px-5 border-b border-white/[0.08] flex items-center justify-between">
              <span className="font-display text-[16px] font-bold text-white">KSG DI DON</span>
              <button
                type="button"
                onClick={() => setMobileNavOpen(false)}
                aria-label="Close navigation"
                className="w-8 h-8 inline-flex items-center justify-center text-[#BDBCC6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 p-3 space-y-1">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full px-3.5 py-2.5 rounded-[6px] text-[13px] font-medium flex items-center gap-2.5 ${
                      active ? 'bg-[#4F0A23] text-white' : 'text-[#BDBCC6] hover:bg-white/[0.05]'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </button>
                );
              })}
            </nav>
          </div>
          <button
            type="button"
            aria-label="Dismiss menu backdrop"
            className="flex-1 bg-black/60"
            onClick={() => setMobileNavOpen(false)}
          />
        </div>
      )}

      {/* Main Workspace */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Breadcrumb Bar */}
        <header className="h-16 px-5 sm:px-8 border-b border-white/[0.08] bg-[#0E0D15] flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden w-9 h-9 rounded-[5px] border border-white/12 inline-flex items-center justify-center text-white"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-2 text-[13px] truncate">
              <span className="text-[#8C8B96] hidden sm:inline">Studio Admin</span>
              <span className="text-[#8C8B96] hidden sm:inline">/</span>
              <h1 className="font-display text-[16px] sm:text-[18px] font-medium text-white truncate">
                {activeNavMeta.label}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onExitAdmin}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 rounded-[5px] text-[12px] font-medium text-white transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5 text-[#FF785A]" />
              View Public Site
            </button>
          </div>
        </header>

        {/* Inline Notification Banner */}
        {toast && (
          <div className="px-5 sm:px-8 pt-4">
            <div className="px-4 py-2.5 rounded-[5px] bg-[#152822] border border-[#4DC496]/35 text-[13px] text-[#A8F0D4] flex items-center justify-between">
              <span>{toast}</span>
              <button
                type="button"
                onClick={() => setToast('')}
                className="text-white/70 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Active Section Body */}
        <main className="flex-1 p-5 sm:p-8 max-w-[1360px] w-full mx-auto space-y-6">
          {/* ==================== TAB 1: OVERVIEW ==================== */}
          {activeTab === 'overview' && (
            <>
              {/* Starter Catalog Sync Banner */}
              <div className="p-5 sm:p-6 bg-[#151420] border border-white/[0.08] rounded-[6px] flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <p className="font-display text-[11px] uppercase tracking-[0.15em] text-[#FF785A]">
                    Firestore Cloud CMS
                  </p>
                  <h2 className="mt-1 font-display text-[20px] font-medium text-white">
                    {catalogEmpty
                      ? 'Initialize Your Cloud Catalog'
                      : 'Starter KSG Di Don Catalog Sync'}
                  </h2>
                  <p className="mt-1 text-[13px] text-[#BDBCC6] max-w-2xl">
                    {catalogEmpty
                      ? 'Your Firestore collections are currently empty (the public site is showing built-in KSG Di Don defaults). Sync the starter releases, tour dates, merch capsule, and stories into Firestore so you can edit everything live.'
                      : 'Re-sync or restore the built-in 2026 KSG Di Don singles, Road-Side Melodies, shows, merch items, and stories to Firestore.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleSeedStarterCatalog}
                  disabled={seeding}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 bg-[#FF785A] hover:bg-[#ff6442] disabled:opacity-60 text-white font-display text-[13px] font-medium rounded-[5px] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CloudUpload className="w-4 h-4" />
                  {seeding ? 'Syncing to Cloud...' : 'Sync Starter KSG Catalog'}
                </button>
              </div>

              {/* 6 Tabular KPI Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
                {[
                  { label: 'Cloud Releases', value: String(kpis.totalReleases), sub: 'Singles & Acoustic' },
                  { label: 'Active Shows', value: String(kpis.activeShows), sub: `${shows.length} total dates` },
                  { label: 'Open Bookings', value: String(kpis.openBookings), sub: `${bookings.length} inquiries` },
                  {
                    label: 'Ticket Revenue',
                    value: `$${kpis.totalTicketRevenue.toLocaleString()}`,
                    sub: `${kpis.totalTicketsSold} passes`,
                  },
                  {
                    label: 'Merch Revenue',
                    value: `$${kpis.totalMerchRevenue.toLocaleString()}`,
                    sub: `${kpis.totalMerchOrders} orders`,
                  },
                  { label: 'Dispatch List', value: String(kpis.subscriberCount), sub: 'Email subscribers' },
                ].map((kpi) => (
                  <div
                    key={kpi.label}
                    className="p-4 sm:p-5 bg-[#151420] border border-white/[0.08] rounded-[6px]"
                  >
                    <p className="text-[11px] font-display uppercase tracking-[0.12em] text-[#8C8B96]">
                      {kpi.label}
                    </p>
                    <p className="mt-2 font-mono-tabular text-[26px] font-semibold text-white leading-none">
                      {kpi.value}
                    </p>
                    <p className="mt-2 text-[12px] text-[#8C8B96]">{kpi.sub}</p>
                  </div>
                ))}
              </div>

              {/* Recent Activity Split */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <section className="bg-[#151420] border border-white/[0.08] rounded-[6px] overflow-hidden">
                  <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
                    <h3 className="font-display text-[15px] font-medium text-white">
                      Latest Booking Inquiries
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('bookings')}
                      className="text-[12px] text-[#FF785A] hover:underline cursor-pointer"
                    >
                      Open Inbox
                    </button>
                  </div>
                  {bookings.length === 0 ? (
                    <p className="p-6 text-[13px] text-[#8C8B96]">
                      No booking inquiries submitted yet. Requests from the public site appear here
                      in real time.
                    </p>
                  ) : (
                    <ul className="divide-y divide-white/[0.07]">
                      {bookings.slice(0, 5).map((b) => (
                        <li key={b.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                          <div className="min-w-0">
                            <p className="text-[14px] font-medium text-white truncate">{b.name}</p>
                            <p className="text-[12px] text-[#8C8B96] truncate">
                              {b.inquiryType} · {b.email}
                            </p>
                          </div>
                          <span className="text-[11px] font-mono-tabular uppercase text-[#FFB8A8] shrink-0">
                            {b.status}
                          </span>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="bg-[#151420] border border-white/[0.08] rounded-[6px] overflow-hidden">
                  <div className="px-5 py-4 border-b border-white/[0.08] flex items-center justify-between">
                    <h3 className="font-display text-[15px] font-medium text-white">
                      Latest Ticket &amp; Merch Orders
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('orders')}
                      className="text-[12px] text-[#FF785A] hover:underline cursor-pointer"
                    >
                      Manage Orders
                    </button>
                  </div>
                  {ticketOrders.length === 0 && merchOrders.length === 0 ? (
                    <p className="p-6 text-[13px] text-[#8C8B96]">
                      No orders recorded yet. Show ticket reservations and Studio Capsule orders
                      will stream here automatically.
                    </p>
                  ) : (
                    <ul className="divide-y divide-white/[0.07]">
                      {[
                        ...ticketOrders.slice(0, 3).map((t) => ({
                          id: t.id,
                          ref: t.reference,
                          title: `${t.fullName} · ${t.showTitle}`,
                          meta: `${t.quantity}× ${t.tierName}`,
                          amount: t.totalAmount,
                        })),
                        ...merchOrders.slice(0, 3).map((m) => ({
                          id: m.id,
                          ref: m.reference,
                          title: `${m.customerName} · Studio Capsule`,
                          meta: m.itemsSummary,
                          amount: m.subtotal,
                        })),
                      ]
                        .slice(0, 5)
                        .map((row) => (
                          <li
                            key={row.id}
                            className="px-5 py-3.5 flex items-center justify-between gap-3"
                          >
                            <div className="min-w-0">
                              <p className="text-[14px] font-medium text-white truncate">
                                {row.title}
                              </p>
                              <p className="text-[12px] text-[#8C8B96] truncate">
                                <span className="font-mono-tabular text-[#BDBCC6]">{row.ref}</span>{' '}
                                · {row.meta}
                              </p>
                            </div>
                            <span className="font-mono-tabular text-[13px] text-white shrink-0">
                              ${row.amount.toFixed(2)}
                            </span>
                          </li>
                        ))}
                    </ul>
                  )}
                </section>
              </div>
            </>
          )}

          {/* ==================== TAB 2: MUSIC & CATALOG ==================== */}
          {activeTab === 'music' && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-2">
                  {(
                    [
                      { id: 'all', label: `All (${tracks.length})` },
                      { id: 'single', label: '2026 Singles' },
                      { id: 'catalog', label: 'Catalog' },
                      { id: 'roadside', label: 'Road-Side Melodies' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setTrackFilter(tab.id)}
                      className={`px-3.5 py-2 text-[12px] font-medium rounded-[5px] border transition-colors cursor-pointer ${
                        trackFilter === tab.id
                          ? 'bg-[#4F0A23] border-[#FF785A]/40 text-white'
                          : 'bg-[#151420] border-white/[0.08] text-[#BDBCC6] hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <div className="relative flex-1 sm:w-56">
                    <Search className="w-4 h-4 text-[#8C8B96] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="search"
                      value={trackSearch}
                      onChange={(e) => setTrackSearch(e.target.value)}
                      placeholder="Filter tracks..."
                      className="w-full pl-9 pr-3 py-2 bg-[#151420] border border-white/10 rounded-[5px] text-[13px] text-white placeholder:text-[#8C8B96] focus:outline-none focus:border-[#FF785A]"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setTrackModal({ open: true, item: null })}
                    className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FF785A] hover:bg-[#ff6442] text-white font-display text-[13px] font-medium rounded-[5px] whitespace-nowrap cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add Track
                  </button>
                </div>
              </div>

              <div className="bg-[#151420] border border-white/[0.08] rounded-[6px] overflow-x-auto">
                {filteredTracks.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-[15px] font-medium text-white">No tracks in Firestore yet</p>
                    <p className="mt-1 text-[13px] text-[#8C8B96]">
                      Add your first release above or sync the starter KSG Di Don catalog from
                      Overview.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-[11px] font-display uppercase tracking-[0.12em] text-[#8C8B96]">
                        <th className="py-3.5 px-4">Track</th>
                        <th className="py-3.5 px-4">Category</th>
                        <th className="py-3.5 px-4">Release</th>
                        <th className="py-3.5 px-4">Duration / BPM</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-[13px]">
                      {filteredTracks.map((track) => (
                        <tr key={track.id} className="hover:bg-white/[0.02]">
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={track.coverImage}
                                alt={track.title}
                                referrerPolicy="no-referrer"
                                className="w-10 h-10 object-cover rounded-[3px] bg-black shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-medium text-white truncate">
                                  {track.title}
                                  {track.featured && (
                                    <span className="ml-2 text-[10px] uppercase tracking-wider text-[#FF785A]">
                                      Featured
                                    </span>
                                  )}
                                </p>
                                <p className="text-[12px] text-[#8C8B96] truncate">{track.artist}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-[#BDBCC6] capitalize">{track.category}</td>
                          <td className="py-3.5 px-4 text-[#BDBCC6] whitespace-nowrap">
                            {track.releaseDate}
                          </td>
                          <td className="py-3.5 px-4 font-mono-tabular text-[#BDBCC6] whitespace-nowrap">
                            {formatTrackDurationCompact(track.durationSec)} · {track.bpm} BPM
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setTrackModal({ open: true, item: track })}
                              aria-label={`Edit ${track.title}`}
                              className="p-2 text-[#BDBCC6] hover:text-white cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteTrack(track.id);
                                showToast(`Deleted "${track.title}".`);
                              }}
                              aria-label={`Delete ${track.title}`}
                              className="p-2 text-[#8C8B96] hover:text-[#FF785A] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}

          {/* ==================== TAB 3: LIVE SHOWS ==================== */}
          {activeTab === 'shows' && (
            <>
              <div className="flex items-center justify-between gap-4">
                <p className="text-[13px] text-[#A4A3B0]">
                  Updates sync immediately to the Burgundy Upcoming Shows section on the public
                  website.
                </p>
                <button
                  type="button"
                  onClick={() => setShowModal({ open: true, item: null })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FF785A] hover:bg-[#ff6442] text-white font-display text-[13px] font-medium rounded-[5px] whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Show
                </button>
              </div>

              <div className="bg-[#151420] border border-white/[0.08] rounded-[6px] overflow-x-auto">
                {shows.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-[15px] font-medium text-white">No tour dates in Firestore</p>
                    <p className="mt-1 text-[13px] text-[#8C8B96]">
                      Add a live show above or sync the 2026–2027 schedule from Overview.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-[11px] font-display uppercase tracking-[0.12em] text-[#8C8B96]">
                        <th className="py-3.5 px-4">Date</th>
                        <th className="py-3.5 px-4">Event &amp; Venue</th>
                        <th className="py-3.5 px-4">Status</th>
                        <th className="py-3.5 px-4">Base / Seats</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-[13px]">
                      {shows.map((show) => (
                        <tr key={show.id} className="hover:bg-white/[0.02]">
                          <td className="py-3.5 px-4 font-mono-tabular whitespace-nowrap text-white">
                            {show.day} {show.monthYear}
                          </td>
                          <td className="py-3.5 px-4">
                            <p className="font-medium text-white">{show.title}</p>
                            <p className="text-[12px] text-[#8C8B96]">
                              {show.venue} · {show.time}
                            </p>
                          </td>
                          <td className="py-3.5 px-4">
                            <select
                              aria-label={`Change status for ${show.title}`}
                              value={show.status}
                              onChange={async (e) => {
                                const nextStatus = e.target.value as ShowStatus;
                                await upsertShow({ ...show, status: nextStatus });
                                showToast(`${show.title} set to ${nextStatus}.`);
                              }}
                              className="px-2.5 py-1.5 bg-[#0E0D15] border border-white/12 rounded-[4px] text-[12px] text-white"
                            >
                              <option value="On Sale">On Sale</option>
                              <option value="Early Bird">Early Bird</option>
                              <option value="VIP Only">VIP Only</option>
                              <option value="Sold Out">Sold Out</option>
                            </select>
                          </td>
                          <td className="py-3.5 px-4 font-mono-tabular text-[#BDBCC6] whitespace-nowrap">
                            ${show.basePrice} · {show.availableSeats} seats
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setShowModal({ open: true, item: show })}
                              aria-label={`Edit ${show.title}`}
                              className="p-2 text-[#BDBCC6] hover:text-white cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteShow(show.id);
                                showToast(`Removed show "${show.title}".`);
                              }}
                              aria-label={`Delete ${show.title}`}
                              className="p-2 text-[#8C8B96] hover:text-[#FF785A] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}

          {/* ==================== TAB 4: MERCH STORE ==================== */}
          {activeTab === 'merch' && (
            <>
              <div className="flex items-center justify-between gap-4">
                <p className="text-[13px] text-[#A4A3B0]">
                  Only items marked Active appear in the public 2026 Studio Capsule storefront.
                </p>
                <button
                  type="button"
                  onClick={() => setMerchModal({ open: true, item: null })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FF785A] hover:bg-[#ff6442] text-white font-display text-[13px] font-medium rounded-[5px] whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Add Merch Item
                </button>
              </div>

              {merch.length === 0 ? (
                <div className="p-10 bg-[#151420] border border-white/[0.08] rounded-[6px] text-center">
                  <p className="text-[15px] font-medium text-white">No merch pieces in Firestore</p>
                  <p className="mt-1 text-[13px] text-[#8C8B96]">
                    Add an apparel piece above or sync the starter Studio Capsule from Overview.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {merch.map((item) => (
                    <div
                      key={item.id}
                      className="bg-[#151420] border border-white/[0.08] rounded-[6px] overflow-hidden flex flex-col sm:flex-row"
                    >
                      <img
                        src={item.primaryImage}
                        alt={item.name}
                        referrerPolicy="no-referrer"
                        className="w-full sm:w-40 h-44 sm:h-auto object-cover bg-black shrink-0"
                      />
                      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                        <div>
                          <div className="flex items-baseline justify-between gap-2">
                            <h3 className="font-display text-[17px] font-medium text-white">
                              {item.name}
                            </h3>
                            <span className="font-mono-tabular text-[15px] text-[#FF785A]">
                              ${item.price.toFixed(2)}
                            </span>
                          </div>
                          <p className="mt-1.5 text-[13px] text-[#A4A3B0] line-clamp-2">
                            {item.description}
                          </p>
                          <p className="mt-2 font-mono-tabular text-[12px] text-[#8C8B96]">
                            Stock: {item.stockCount} units · {item.active ? 'Live on store' : 'Hidden draft'}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-3 border-t border-white/[0.07]">
                          <button
                            type="button"
                            onClick={async () => {
                              await upsertMerchItem({ ...item, active: !item.active });
                              showToast(
                                `${item.name} is now ${!item.active ? 'visible' : 'hidden'}.`
                              );
                            }}
                            className="text-[12px] font-medium text-[#BDBCC6] hover:text-white cursor-pointer"
                          >
                            {item.active ? 'Hide from Store' : 'Publish to Store'}
                          </button>
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setMerchModal({ open: true, item })}
                              aria-label={`Edit ${item.name}`}
                              className="p-2 text-[#BDBCC6] hover:text-white cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteMerchItem(item.id);
                                showToast(`Deleted "${item.name}".`);
                              }}
                              aria-label={`Delete ${item.name}`}
                              className="p-2 text-[#8C8B96] hover:text-[#FF785A] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {/* ==================== TAB 5: PRESS & STORIES ==================== */}
          {activeTab === 'stories' && (
            <>
              <div className="flex items-center justify-between gap-4">
                <p className="text-[13px] text-[#A4A3B0]">
                  Publish radio features, interviews, and collaborate notes. Open any story to
                  moderate reader comments.
                </p>
                <button
                  type="button"
                  onClick={() => setArticleModal({ open: true, item: null })}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FF785A] hover:bg-[#ff6442] text-white font-display text-[13px] font-medium rounded-[5px] whitespace-nowrap cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  New Story
                </button>
              </div>

              <div className="bg-[#151420] border border-white/[0.08] rounded-[6px] overflow-x-auto">
                {articles.length === 0 ? (
                  <div className="p-10 text-center">
                    <p className="text-[15px] font-medium text-white">No stories in Firestore</p>
                    <p className="mt-1 text-[13px] text-[#8C8B96]">
                      Create a press feature above or sync the starter stories from Overview.
                    </p>
                  </div>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-white/[0.08] text-[11px] font-display uppercase tracking-[0.12em] text-[#8C8B96]">
                        <th className="py-3.5 px-4">Story</th>
                        <th className="py-3.5 px-4">Category</th>
                        <th className="py-3.5 px-4">Date</th>
                        <th className="py-3.5 px-4">Visibility</th>
                        <th className="py-3.5 px-4 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.06] text-[13px]">
                      {articles.map((article) => (
                        <tr key={article.id} className="hover:bg-white/[0.02]">
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="font-medium text-white truncate">{article.title}</p>
                            <p className="text-[12px] text-[#8C8B96] truncate">{article.author}</p>
                          </td>
                          <td className="py-3.5 px-4 text-[#BDBCC6]">{article.category}</td>
                          <td className="py-3.5 px-4 text-[#BDBCC6] whitespace-nowrap">
                            {article.date}
                          </td>
                          <td className="py-3.5 px-4">
                            <button
                              type="button"
                              onClick={async () => {
                                await upsertArticle({ ...article, published: !article.published });
                                showToast(
                                  `Story marked as ${!article.published ? 'Published' : 'Draft'}.`
                                );
                              }}
                              className={`text-[12px] font-medium cursor-pointer ${
                                article.published ? 'text-[#4DC496]' : 'text-[#8C8B96]'
                              }`}
                            >
                              {article.published ? 'Published' : 'Draft'}
                            </button>
                          </td>
                          <td className="py-3.5 px-4 text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => setArticleModal({ open: true, item: article })}
                              aria-label={`Edit ${article.title}`}
                              className="p-2 text-[#BDBCC6] hover:text-white cursor-pointer"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteArticle(article.id);
                                showToast(`Deleted "${article.title}".`);
                              }}
                              aria-label={`Delete ${article.title}`}
                              className="p-2 text-[#8C8B96] hover:text-[#FF785A] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </>
          )}

          {/* ==================== TAB 6: BOOKINGS INBOX ==================== */}
          {activeTab === 'bookings' && (
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {(['all', 'new', 'reviewed', 'confirmed', 'archived'] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setBookingFilter(status)}
                      className={`px-3 py-1.5 text-[12px] font-medium capitalize rounded-[5px] border cursor-pointer ${
                        bookingFilter === status
                          ? 'bg-[#4F0A23] border-[#FF785A]/40 text-white'
                          : 'bg-[#151420] border-white/[0.08] text-[#BDBCC6]'
                      }`}
                    >
                      {status}
                    </button>
                  ))}
                </div>
                <div className="relative sm:w-60">
                  <Search className="w-4 h-4 text-[#8C8B96] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="search"
                    value={bookingSearch}
                    onChange={(e) => setBookingSearch(e.target.value)}
                    placeholder="Search inquiries..."
                    className="w-full pl-9 pr-3 py-2 bg-[#151420] border border-white/10 rounded-[5px] text-[13px] text-white placeholder:text-[#8C8B96] focus:outline-none focus:border-[#FF785A]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                <div className="lg:col-span-7 bg-[#151420] border border-white/[0.08] rounded-[6px] divide-y divide-white/[0.07]">
                  {filteredBookings.length === 0 ? (
                    <p className="p-8 text-center text-[13px] text-[#8C8B96]">
                      No booking inquiries match this filter.
                    </p>
                  ) : (
                    filteredBookings.map((b) => {
                      const active = selectedBookingId === b.id;
                      return (
                        <button
                          key={b.id}
                          type="button"
                          onClick={() => setSelectedBookingId(b.id)}
                          className={`w-full p-4 text-left transition-colors cursor-pointer block ${
                            active ? 'bg-[#4F0A23]/40' : 'hover:bg-white/[0.03]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[14px] text-white">{b.name}</span>
                            <span className="font-mono-tabular text-[11px] uppercase text-[#FFB8A8]">
                              {b.status}
                            </span>
                          </div>
                          <p className="mt-1 text-[12px] text-[#A4A3B0]">
                            {b.inquiryType} · {b.email}
                          </p>
                          <p className="mt-1.5 text-[13px] text-[#BDBCC6] line-clamp-2">
                            {b.message}
                          </p>
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="lg:col-span-5 bg-[#151420] border border-white/[0.08] rounded-[6px] p-5 h-fit">
                  {selectedBooking ? (
                    <div className="space-y-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[11px] uppercase tracking-[0.14em] text-[#FF785A] font-display">
                            {selectedBooking.inquiryType}
                          </p>
                          <h3 className="mt-1 font-display text-[19px] font-medium text-white">
                            {selectedBooking.name}
                          </h3>
                          <p className="text-[13px] text-[#A4A3B0]">{selectedBooking.email}</p>
                        </div>
                        <span className="font-mono-tabular text-[11px] text-[#8C8B96]">
                          {formatDateShort(selectedBooking.createdAtMs)}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-[5px] bg-[#0E0D15] border border-white/[0.07] text-[13px] leading-relaxed text-[#D0CFD9]">
                        {selectedBooking.message}
                      </div>

                      <div>
                        <label htmlFor="bk-status" className="block text-[12px] text-[#BDBCC6] mb-1">
                          Workflow Status
                        </label>
                        <select
                          id="bk-status"
                          value={bookingStatusDraft}
                          onChange={(e) => setBookingStatusDraft(e.target.value as BookingStatus)}
                          className="w-full px-3 py-2 bg-[#0E0D15] border border-white/12 rounded-[5px] text-[13px] text-white"
                        >
                          <option value="new">New</option>
                          <option value="reviewed">Reviewed</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="archived">Archived</option>
                        </select>
                      </div>

                      <div>
                        <label htmlFor="bk-note" className="block text-[12px] text-[#BDBCC6] mb-1">
                          Internal Management Note
                        </label>
                        <textarea
                          id="bk-note"
                          rows={3}
                          value={bookingNoteDraft}
                          onChange={(e) => setBookingNoteDraft(e.target.value)}
                          placeholder="Add routing fee, availability, or follow-up notes..."
                          className="w-full px-3 py-2 bg-[#0E0D15] border border-white/12 rounded-[5px] text-[13px] text-white placeholder:text-white/30"
                        />
                      </div>

                      <div className="flex items-center justify-between gap-3 pt-2">
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteBookingInquiry(selectedBooking.id);
                            setSelectedBookingId(null);
                            showToast('Booking inquiry deleted.');
                          }}
                          className="inline-flex items-center gap-1.5 text-[12px] text-[#8C8B96] hover:text-[#FF785A] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveBookingUpdate}
                          className="px-4 py-2 bg-[#FF785A] hover:bg-[#ff6442] text-white font-display text-[13px] font-medium rounded-[5px] cursor-pointer"
                        >
                          Save Update
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="py-12 text-center text-[13px] text-[#8C8B96]">
                      Select an inquiry from the inbox to inspect details and update its status.
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ==================== TAB 7: ORDERS, DISPATCH & TEAM ==================== */}
          {activeTab === 'orders' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'tickets', label: `Show Tickets (${ticketOrders.length})` },
                      { id: 'merch', label: `Merch Orders (${merchOrders.length})` },
                      { id: 'subscribers', label: `Dispatch List (${subscribers.length})` },
                      ...(isBootstrapped
                        ? [{ id: 'team' as const, label: `Team Access (${adminRoster.length})` }]
                        : []),
                    ] as const
                  ).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setOrdersSubTab(sub.id)}
                      className={`px-3.5 py-2 text-[12px] font-medium rounded-[5px] border cursor-pointer ${
                        ordersSubTab === sub.id
                          ? 'bg-[#4F0A23] border-[#FF785A]/40 text-white'
                          : 'bg-[#151420] border-white/[0.08] text-[#BDBCC6]'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {ordersSubTab === 'subscribers' && subscribers.length > 0 && (
                  <button
                    type="button"
                    onClick={handleExportSubscribersCsv}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white/[0.08] hover:bg-white/[0.15] text-white text-[12px] font-medium rounded-[5px] cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5 text-[#FF785A]" />
                    Export CSV
                  </button>
                )}
              </div>

              {ordersSubTab === 'tickets' && (
                <div className="bg-[#151420] border border-white/[0.08] rounded-[6px] overflow-x-auto">
                  {ticketOrders.length === 0 ? (
                    <p className="p-8 text-center text-[13px] text-[#8C8B96]">
                      No show ticket reservations recorded yet.
                    </p>
                  ) : (
                    <table className="w-full text-left border-collapse text-[13px]">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-[11px] font-display uppercase tracking-[0.12em] text-[#8C8B96]">
                          <th className="py-3.5 px-4">Ref</th>
                          <th className="py-3.5 px-4">Guest</th>
                          <th className="py-3.5 px-4">Show &amp; Tier</th>
                          <th className="py-3.5 px-4">Total</th>
                          <th className="py-3.5 px-4">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {ticketOrders.map((order) => (
                          <tr key={order.id}>
                            <td className="py-3.5 px-4 font-mono-tabular text-[#FF785A]">
                              {order.reference}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-white font-medium">{order.fullName}</p>
                              <p className="text-[12px] text-[#8C8B96]">{order.email}</p>
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-white">{order.showTitle}</p>
                              <p className="text-[12px] text-[#8C8B96]">
                                {order.quantity}× {order.tierName}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 font-mono-tabular text-white">
                              ${order.totalAmount.toFixed(2)}
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                aria-label={`Status for ticket ${order.reference}`}
                                value={order.status}
                                onChange={async (e) => {
                                  await updateTicketOrderStatus(
                                    order.id,
                                    e.target.value as TicketOrderStatus
                                  );
                                  showToast(`Ticket ${order.reference} updated.`);
                                }}
                                className="px-2.5 py-1.5 bg-[#0E0D15] border border-white/12 rounded-[4px] text-[12px] text-white"
                              >
                                <option value="confirmed">Confirmed</option>
                                <option value="checked_in">Checked In</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {ordersSubTab === 'merch' && (
                <div className="bg-[#151420] border border-white/[0.08] rounded-[6px] overflow-x-auto">
                  {merchOrders.length === 0 ? (
                    <p className="p-8 text-center text-[13px] text-[#8C8B96]">
                      No Studio Capsule merch orders recorded yet.
                    </p>
                  ) : (
                    <table className="w-full text-left border-collapse text-[13px]">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-[11px] font-display uppercase tracking-[0.12em] text-[#8C8B96]">
                          <th className="py-3.5 px-4">Ref</th>
                          <th className="py-3.5 px-4">Customer &amp; City</th>
                          <th className="py-3.5 px-4">Items</th>
                          <th className="py-3.5 px-4">Subtotal</th>
                          <th className="py-3.5 px-4">Fulfillment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {merchOrders.map((order) => (
                          <tr key={order.id}>
                            <td className="py-3.5 px-4 font-mono-tabular text-[#FF785A]">
                              {order.reference}
                            </td>
                            <td className="py-3.5 px-4">
                              <p className="text-white font-medium">{order.customerName}</p>
                              <p className="text-[12px] text-[#8C8B96]">
                                {order.customerEmail} · {order.shippingCity}
                              </p>
                            </td>
                            <td className="py-3.5 px-4 text-[#D0CFD9] max-w-xs">
                              {order.itemsSummary}
                            </td>
                            <td className="py-3.5 px-4 font-mono-tabular text-white">
                              ${order.subtotal.toFixed(2)}
                            </td>
                            <td className="py-3.5 px-4">
                              <select
                                aria-label={`Status for order ${order.reference}`}
                                value={order.status}
                                onChange={async (e) => {
                                  await updateMerchOrderStatus(
                                    order.id,
                                    e.target.value as MerchOrderStatus
                                  );
                                  showToast(`Order ${order.reference} updated.`);
                                }}
                                className="px-2.5 py-1.5 bg-[#0E0D15] border border-white/12 rounded-[4px] text-[12px] text-white"
                              >
                                <option value="reserved">Reserved</option>
                                <option value="packed">Packed</option>
                                <option value="shipped">Shipped</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {ordersSubTab === 'subscribers' && (
                <div className="bg-[#151420] border border-white/[0.08] rounded-[6px] overflow-x-auto">
                  {subscribers.length === 0 ? (
                    <p className="p-8 text-center text-[13px] text-[#8C8B96]">
                      No Dispatch subscribers yet. Signups from the public Collaborate section will
                      appear here.
                    </p>
                  ) : (
                    <table className="w-full text-left border-collapse text-[13px]">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-[11px] font-display uppercase tracking-[0.12em] text-[#8C8B96]">
                          <th className="py-3.5 px-4">Email</th>
                          <th className="py-3.5 px-4">Source</th>
                          <th className="py-3.5 px-4">Date Joined</th>
                          <th className="py-3.5 px-4 text-right">Remove</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {subscribers.map((sub) => (
                          <tr key={sub.id}>
                            <td className="py-3.5 px-4 text-white">{sub.email}</td>
                            <td className="py-3.5 px-4 text-[#8C8B96]">{sub.source}</td>
                            <td className="py-3.5 px-4 font-mono-tabular text-[#8C8B96]">
                              {formatDateShort(sub.createdAtMs)}
                            </td>
                            <td className="py-3.5 px-4 text-right">
                              <button
                                type="button"
                                onClick={async () => {
                                  await deleteSubscriber(sub.id);
                                  showToast(`Removed ${sub.email}.`);
                                }}
                                aria-label={`Remove subscriber ${sub.email}`}
                                className="p-2 text-[#8C8B96] hover:text-[#FF785A] cursor-pointer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {ordersSubTab === 'team' && isBootstrapped && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                  <form
                    onSubmit={handleAddAdminMember}
                    className="lg:col-span-5 p-5 bg-[#151420] border border-white/[0.08] rounded-[6px] space-y-3.5"
                  >
                    <div className="flex items-center gap-2">
                      <UserPlus className="w-4 h-4 text-[#FF785A]" />
                      <h3 className="font-display text-[15px] font-medium text-white">
                        Grant Team Admin Access
                      </h3>
                    </div>
                    <p className="text-[12px] text-[#8C8B96]">
                      Add a verified Google user&apos;s Firebase UID (shown on their Restricted
                      screen when they sign in).
                    </p>
                    <div>
                      <label htmlFor="tm-uid" className="block text-[12px] text-[#BDBCC6] mb-1">
                        Firebase Auth UID
                      </label>
                      <input
                        id="tm-uid"
                        value={newAdminUid}
                        onChange={(e) => setNewAdminUid(e.target.value)}
                        placeholder="e.g. a1b2c3d4e5f6..."
                        className="w-full px-3 py-2 bg-[#0E0D15] border border-white/12 rounded-[5px] text-[13px] font-mono-tabular text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="tm-email" className="block text-[12px] text-[#BDBCC6] mb-1">
                        Google Email
                      </label>
                      <input
                        id="tm-email"
                        type="email"
                        value={newAdminEmail}
                        onChange={(e) => setNewAdminEmail(e.target.value)}
                        placeholder="manager@ksgdidon.com"
                        className="w-full px-3 py-2 bg-[#0E0D15] border border-white/12 rounded-[5px] text-[13px] text-white"
                      />
                    </div>
                    <div>
                      <label htmlFor="tm-label" className="block text-[12px] text-[#BDBCC6] mb-1">
                        Role Label
                      </label>
                      <input
                        id="tm-label"
                        value={newAdminLabel}
                        onChange={(e) => setNewAdminLabel(e.target.value)}
                        placeholder="Tour & Booking Manager"
                        className="w-full px-3 py-2 bg-[#0E0D15] border border-white/12 rounded-[5px] text-[13px] text-white"
                      />
                    </div>
                    {teamError && <p className="text-[12px] text-[#FF8F76]">{teamError}</p>}
                    <button
                      type="submit"
                      className="w-full py-2.5 bg-[#FF785A] hover:bg-[#ff6442] text-white font-display text-[13px] font-medium rounded-[5px] cursor-pointer"
                    >
                      Add to Admin Roster
                    </button>
                  </form>

                  <div className="lg:col-span-7 bg-[#151420] border border-white/[0.08] rounded-[6px] overflow-hidden">
                    <div className="px-5 py-4 border-b border-white/[0.08] flex items-center gap-2">
                      <Users className="w-4 h-4 text-[#FF785A]" />
                      <h3 className="font-display text-[15px] font-medium text-white">
                        Authorized Admins
                      </h3>
                    </div>
                    <ul className="divide-y divide-white/[0.07] text-[13px]">
                      <li className="px-5 py-3.5 flex items-center justify-between">
                        <div>
                          <p className="text-white font-medium">{BOOTSTRAPPED_ADMIN_EMAIL}</p>
                          <p className="text-[12px] text-[#8C8B96]">Primary Studio Owner (Bootstrapped)</p>
                        </div>
                        <span className="text-[11px] font-mono-tabular text-[#4DC496]">OWNER</span>
                      </li>
                      {adminRoster.map((member) => (
                        <li
                          key={member.uid}
                          className="px-5 py-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-white font-medium truncate">{member.email}</p>
                            <p className="text-[12px] text-[#8C8B96] truncate">
                              {member.label} ·{' '}
                              <span className="font-mono-tabular">{member.uid}</span>
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await removeAdminUser(member.uid);
                              showToast(`Removed ${member.email} from admin roster.`);
                            }}
                            className="p-2 text-[#8C8B96] hover:text-[#FF785A] cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>
      </div>

      {/* Editor Modals */}
      {trackModal.open && (
        <TrackEditorModal
          initial={trackModal.item}
          defaultOrderIndex={tracks.length}
          onClose={() => setTrackModal({ open: false, item: null })}
          onSave={async (payload) => {
            await upsertTrack(payload);
            showToast(payload.id ? `Updated "${payload.title}".` : `Added "${payload.title}".`);
          }}
        />
      )}

      {showModal.open && (
        <ShowEditorModal
          initial={showModal.item}
          defaultOrderIndex={shows.length}
          onClose={() => setShowModal({ open: false, item: null })}
          onSave={async (payload) => {
            await upsertShow(payload);
            showToast(payload.id ? `Updated "${payload.title}".` : `Published "${payload.title}".`);
          }}
        />
      )}

      {merchModal.open && (
        <MerchEditorModal
          initial={merchModal.item}
          onClose={() => setMerchModal({ open: false, item: null })}
          onSave={async (payload) => {
            await upsertMerchItem(payload);
            showToast(payload.id ? `Updated "${payload.name}".` : `Added "${payload.name}".`);
          }}
        />
      )}

      {articleModal.open && (
        <ArticleEditorModal
          initial={articleModal.item}
          defaultOrderIndex={articles.length}
          onClose={() => setArticleModal({ open: false, item: null })}
          onSave={async (payload) => {
            await upsertArticle(payload);
            showToast(payload.id ? 'Story updated.' : 'Story published.');
          }}
        />
      )}
    </div>
  );
}
