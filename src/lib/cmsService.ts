import type { User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  ALBUM_TRACKS,
  FEATURED_SINGLES,
  INITIAL_REVIEWS,
  MERCH_PRODUCTS,
  ROADSIDE_MELODIES,
  TOUR_EVENTS,
  type ArticleComment,
} from '../data/artistData';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  sanitizeStr,
  slugifyDocId,
  type AdminUserRecord,
  type BookingRecord,
  type BookingStatus,
  type ManagedArticle,
  type ManagedMerchItem,
  type ManagedShow,
  type ManagedTrack,
  type MerchOrderRecord,
  type MerchOrderStatus,
  type SubscriberRecord,
  type TicketOrderRecord,
  type TicketOrderStatus,
} from '../utils/adminLogic';
import { db, handleFirestoreError, OperationType } from './firebase';

function toMillis(ts: unknown): number {
  if (ts instanceof Timestamp) return ts.toMillis();
  if (ts && typeof ts === 'object' && 'seconds' in ts && typeof (ts as { seconds: number }).seconds === 'number') {
    return (ts as { seconds: number }).seconds * 1000;
  }
  return Date.now();
}

/* ==================== AUTH & RBAC ==================== */

export async function checkIsAdminUser(user: User | null): Promise<{
  isAdmin: boolean;
  isBootstrapped: boolean;
}> {
  if (!user || !user.emailVerified) {
    return { isAdmin: false, isBootstrapped: false };
  }
  const emailLower = (user.email || '').toLowerCase();
  if (emailLower === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase()) {
    return { isAdmin: true, isBootstrapped: true };
  }
  try {
    const snap = await getDoc(doc(db, 'admins', user.uid));
    return { isAdmin: snap.exists(), isBootstrapped: false };
  } catch {
    return { isAdmin: false, isBootstrapped: false };
  }
}

/* ==================== PUBLIC READ LOADERS ==================== */

export async function fetchPublicTracks(): Promise<ManagedTrack[]> {
  try {
    const snap = await getDocs(query(collection(db, 'tracks'), limit(60)));
    const items = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title: String(data.title || ''),
        artist: String(data.artist || ''),
        subtitle: String(data.subtitle || ''),
        releaseDate: String(data.releaseDate || ''),
        durationSec: Number(data.durationSec || 180),
        coverImage: String(data.coverImage || ''),
        spotifyUrl: String(data.spotifyUrl || ''),
        bpm: Number(data.bpm || 100),
        rootFreq: Number(data.rootFreq || 65.41),
        mood: data.mood || 'velvet',
        category: data.category || 'catalog',
        featured: Boolean(data.featured),
        orderIndex: Number(data.orderIndex ?? 0),
      } as ManagedTrack;
    });
    return items.sort((a, b) => a.orderIndex - b.orderIndex);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'tracks');
  }
}

export async function fetchPublicShows(): Promise<ManagedShow[]> {
  try {
    const snap = await getDocs(query(collection(db, 'shows'), limit(40)));
    const items = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        day: String(data.day || ''),
        monthYear: String(data.monthYear || ''),
        title: String(data.title || ''),
        venue: String(data.venue || ''),
        time: String(data.time || ''),
        status: data.status || 'On Sale',
        ctaLabel: String(data.ctaLabel || 'Get Tickets'),
        basePrice: Number(data.basePrice ?? 25),
        availableSeats: Number(data.availableSeats ?? 50),
        orderIndex: Number(data.orderIndex ?? 0),
      } as ManagedShow;
    });
    return items.sort((a, b) => a.orderIndex - b.orderIndex);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'shows');
  }
}

export async function fetchPublicActiveMerch(): Promise<ManagedMerchItem[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'merch'), where('active', '==', true), limit(40))
    );
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        name: String(data.name || ''),
        price: Number(data.price ?? 55),
        description: String(data.description || ''),
        stockCount: Number(data.stockCount ?? 0),
        active: Boolean(data.active),
        primaryImage: String(data.primaryImage || ''),
        primaryLabel: String(data.primaryLabel || 'Flat-Lay'),
        primaryAlt: String(data.primaryAlt || ''),
        secondaryImage: String(data.secondaryImage || ''),
        secondaryLabel: String(data.secondaryLabel || 'Detail'),
        secondaryAlt: String(data.secondaryAlt || ''),
      } as ManagedMerchItem;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'merch');
  }
}

export async function fetchPublicPublishedArticles(): Promise<ManagedArticle[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'articles'), where('published', '==', true), limit(30))
    );
    const items = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        category: String(data.category || ''),
        title: String(data.title || ''),
        excerpt: String(data.excerpt || ''),
        bodyText: String(data.bodyText || ''),
        date: String(data.date || ''),
        author: String(data.author || ''),
        image: String(data.image || ''),
        published: Boolean(data.published),
        orderIndex: Number(data.orderIndex ?? 0),
      } as ManagedArticle;
    });
    return items.sort((a, b) => a.orderIndex - b.orderIndex);
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'articles');
  }
}

export async function fetchArticleComments(articleId: string): Promise<ArticleComment[]> {
  try {
    const snap = await getDocs(
      query(collection(db, 'articles', articleId, 'comments'), limit(50))
    );
    return snap.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          author: String(data.author || ''),
          date: String(data.date || ''),
          body: String(data.body || ''),
          _ts: toMillis(data.createdAt),
        };
      })
      .sort((a, b) => a._ts - b._ts)
      .map(({ id, author, date, body }) => ({ id, author, date, body }));
  } catch {
    return [];
  }
}

/* ==================== PUBLIC SUBMISSION WRITES ==================== */

export async function submitBookingInquiry(payload: {
  name: string;
  email: string;
  inquiryType: string;
  message: string;
}): Promise<string> {
  try {
    const ref = await addDoc(collection(db, 'bookings'), {
      name: sanitizeStr(payload.name, 100),
      email: sanitizeStr(payload.email, 160),
      inquiryType: sanitizeStr(payload.inquiryType, 80),
      message: sanitizeStr(payload.message, 2000),
      status: 'new',
      adminNote: '',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'bookings');
  }
}

export async function submitTicketOrder(payload: {
  reference: string;
  showId: string;
  showTitle: string;
  tierName: string;
  quantity: number;
  totalAmount: number;
  fullName: string;
  email: string;
}): Promise<string> {
  try {
    const ref = await addDoc(collection(db, 'ticketOrders'), {
      reference: sanitizeStr(payload.reference.replace(/[^a-zA-Z0-9_-]/g, ''), 40),
      showId: sanitizeStr(payload.showId.replace(/[^a-zA-Z0-9_-]/g, ''), 100),
      showTitle: sanitizeStr(payload.showTitle, 160),
      tierName: sanitizeStr(payload.tierName, 60),
      quantity: Math.max(1, Math.min(20, Math.round(payload.quantity))),
      totalAmount: Number(Math.max(0, Math.min(50000, payload.totalAmount)).toFixed(2)),
      fullName: sanitizeStr(payload.fullName, 100),
      email: sanitizeStr(payload.email, 160),
      status: 'confirmed',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'ticketOrders');
  }
}

export async function submitMerchOrder(payload: {
  reference: string;
  customerName: string;
  customerEmail: string;
  shippingCity: string;
  itemsSummary: string;
  itemCount: number;
  subtotal: number;
}): Promise<string> {
  try {
    const ref = await addDoc(collection(db, 'merchOrders'), {
      reference: sanitizeStr(payload.reference.replace(/[^a-zA-Z0-9_-]/g, ''), 40),
      customerName: sanitizeStr(payload.customerName, 100),
      customerEmail: sanitizeStr(payload.customerEmail, 160),
      shippingCity: sanitizeStr(payload.shippingCity, 120),
      itemsSummary: sanitizeStr(payload.itemsSummary, 600),
      itemCount: Math.max(1, Math.min(50, Math.round(payload.itemCount))),
      subtotal: Number(Math.max(1, Math.min(50000, payload.subtotal)).toFixed(2)),
      status: 'reserved',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'merchOrders');
  }
}

export async function submitDispatchSubscriber(email: string, source = 'website-dispatch'): Promise<string> {
  try {
    const ref = await addDoc(collection(db, 'subscribers'), {
      email: sanitizeStr(email, 160),
      source: sanitizeStr(source, 40),
      createdAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'subscribers');
  }
}

export async function submitArticleComment(
  articleId: string,
  author: string,
  body: string,
  date: string
): Promise<boolean> {
  try {
    const parentSnap = await getDoc(doc(db, 'articles', articleId));
    if (!parentSnap.exists()) {
      return false;
    }
    await addDoc(collection(db, 'articles', articleId, 'comments'), {
      author: sanitizeStr(author, 60),
      body: sanitizeStr(body, 800),
      date: sanitizeStr(date, 40),
      createdAt: serverTimestamp(),
    });
    return true;
  } catch {
    return false;
  }
}

/* ==================== ADMIN REAL-TIME SUBSCRIPTIONS ==================== */

export function subscribeAdminTracks(onData: (items: ManagedTrack[]) => void): Unsubscribe {
  const q = query(collection(db, 'tracks'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            artist: String(data.artist || ''),
            subtitle: String(data.subtitle || ''),
            releaseDate: String(data.releaseDate || ''),
            durationSec: Number(data.durationSec || 180),
            coverImage: String(data.coverImage || ''),
            spotifyUrl: String(data.spotifyUrl || ''),
            bpm: Number(data.bpm || 100),
            rootFreq: Number(data.rootFreq || 65.41),
            mood: data.mood || 'velvet',
            category: data.category || 'catalog',
            featured: Boolean(data.featured),
            orderIndex: Number(data.orderIndex ?? 0),
          } as ManagedTrack;
        })
        .sort((a, b) => a.orderIndex - b.orderIndex);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'tracks')
  );
}

export function subscribeAdminShows(onData: (items: ManagedShow[]) => void): Unsubscribe {
  const q = query(collection(db, 'shows'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            day: String(data.day || ''),
            monthYear: String(data.monthYear || ''),
            title: String(data.title || ''),
            venue: String(data.venue || ''),
            time: String(data.time || ''),
            status: data.status || 'On Sale',
            ctaLabel: String(data.ctaLabel || 'Get Tickets'),
            basePrice: Number(data.basePrice ?? 25),
            availableSeats: Number(data.availableSeats ?? 50),
            orderIndex: Number(data.orderIndex ?? 0),
          } as ManagedShow;
        })
        .sort((a, b) => a.orderIndex - b.orderIndex);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'shows')
  );
}

export function subscribeAdminMerch(onData: (items: ManagedMerchItem[]) => void): Unsubscribe {
  const q = query(collection(db, 'merch'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => {
        const data = d.data();
        return {
          id: d.id,
          name: String(data.name || ''),
          price: Number(data.price ?? 55),
          description: String(data.description || ''),
          stockCount: Number(data.stockCount ?? 0),
          active: Boolean(data.active),
          primaryImage: String(data.primaryImage || ''),
          primaryLabel: String(data.primaryLabel || 'Flat-Lay'),
          primaryAlt: String(data.primaryAlt || ''),
          secondaryImage: String(data.secondaryImage || ''),
          secondaryLabel: String(data.secondaryLabel || 'Detail'),
          secondaryAlt: String(data.secondaryAlt || ''),
        } as ManagedMerchItem;
      });
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'merch')
  );
}

export function subscribeAdminArticles(onData: (items: ManagedArticle[]) => void): Unsubscribe {
  const q = query(collection(db, 'articles'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            category: String(data.category || ''),
            title: String(data.title || ''),
            excerpt: String(data.excerpt || ''),
            bodyText: String(data.bodyText || ''),
            date: String(data.date || ''),
            author: String(data.author || ''),
            image: String(data.image || ''),
            published: Boolean(data.published),
            orderIndex: Number(data.orderIndex ?? 0),
          } as ManagedArticle;
        })
        .sort((a, b) => a.orderIndex - b.orderIndex);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'articles')
  );
}

export function subscribeAdminBookings(onData: (items: BookingRecord[]) => void): Unsubscribe {
  const q = query(collection(db, 'bookings'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            email: String(data.email || ''),
            inquiryType: String(data.inquiryType || ''),
            message: String(data.message || ''),
            status: (data.status || 'new') as BookingStatus,
            adminNote: String(data.adminNote || ''),
            createdAtMs: toMillis(data.createdAt),
          } as BookingRecord;
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'bookings')
  );
}

export function subscribeAdminTicketOrders(
  onData: (items: TicketOrderRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'ticketOrders'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            reference: String(data.reference || ''),
            showId: String(data.showId || ''),
            showTitle: String(data.showTitle || ''),
            tierName: String(data.tierName || ''),
            quantity: Number(data.quantity ?? 1),
            totalAmount: Number(data.totalAmount ?? 0),
            fullName: String(data.fullName || ''),
            email: String(data.email || ''),
            status: (data.status || 'confirmed') as TicketOrderStatus,
            createdAtMs: toMillis(data.createdAt),
          } as TicketOrderRecord;
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'ticketOrders')
  );
}

export function subscribeAdminMerchOrders(
  onData: (items: MerchOrderRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'merchOrders'), limit(100));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            reference: String(data.reference || ''),
            customerName: String(data.customerName || ''),
            customerEmail: String(data.customerEmail || ''),
            shippingCity: String(data.shippingCity || ''),
            itemsSummary: String(data.itemsSummary || ''),
            itemCount: Number(data.itemCount ?? 1),
            subtotal: Number(data.subtotal ?? 0),
            status: (data.status || 'reserved') as MerchOrderStatus,
            createdAtMs: toMillis(data.createdAt),
          } as MerchOrderRecord;
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'merchOrders')
  );
}

export function subscribeAdminSubscribers(
  onData: (items: SubscriberRecord[]) => void
): Unsubscribe {
  const q = query(collection(db, 'subscribers'), limit(200));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs
        .map((d) => {
          const data = d.data();
          return {
            id: d.id,
            email: String(data.email || ''),
            source: String(data.source || ''),
            createdAtMs: toMillis(data.createdAt),
          } as SubscriberRecord;
        })
        .sort((a, b) => b.createdAtMs - a.createdAtMs);
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'subscribers')
  );
}

export function subscribeAdminRoster(onData: (items: AdminUserRecord[]) => void): Unsubscribe {
  const q = query(collection(db, 'admins'), limit(50));
  return onSnapshot(
    q,
    (snap) => {
      const items = snap.docs.map((d) => {
        const data = d.data();
        return {
          uid: d.id,
          email: String(data.email || ''),
          label: String(data.label || ''),
          addedAtMs: toMillis(data.addedAt),
        } as AdminUserRecord;
      });
      onData(items);
    },
    (error) => handleFirestoreError(error, OperationType.LIST, 'admins')
  );
}

/* ==================== ADMIN CRUD MUTATIONS ==================== */

export async function seedDefaultCatalogToFirestore(): Promise<{
  tracksCount: number;
  showsCount: number;
  merchCount: number;
  articlesCount: number;
}> {
  try {
    const batch = writeBatch(db);
    const featuredIds = new Set(FEATURED_SINGLES.map((t) => t.id));

    ALBUM_TRACKS.forEach((track, idx) => {
      const docRef = doc(db, 'tracks', track.id);
      batch.set(docRef, {
        id: track.id,
        title: track.title,
        artist: track.artist,
        subtitle: track.subtitle,
        releaseDate: track.releaseDate,
        durationSec: track.durationSec,
        coverImage: track.coverImage,
        spotifyUrl: track.spotifyUrl,
        bpm: track.bpm,
        rootFreq: track.rootFreq,
        mood: track.mood,
        category: featuredIds.has(track.id) ? 'single' : 'catalog',
        featured: featuredIds.has(track.id),
        orderIndex: idx,
        updatedAt: serverTimestamp(),
      });
    });

    ROADSIDE_MELODIES.forEach((track, idx) => {
      const docRef = doc(db, 'tracks', track.id);
      batch.set(docRef, {
        id: track.id,
        title: track.title,
        artist: track.artist,
        subtitle: track.subtitle,
        releaseDate: track.releaseDate,
        durationSec: track.durationSec,
        coverImage: track.coverImage,
        spotifyUrl: track.spotifyUrl,
        bpm: track.bpm,
        rootFreq: track.rootFreq,
        mood: track.mood,
        category: 'roadside',
        featured: false,
        orderIndex: ALBUM_TRACKS.length + idx,
        updatedAt: serverTimestamp(),
      });
    });

    TOUR_EVENTS.forEach((show, idx) => {
      const docRef = doc(db, 'shows', show.id);
      batch.set(docRef, {
        id: show.id,
        day: show.day,
        monthYear: show.monthYear,
        title: show.title,
        venue: show.venue,
        time: show.time,
        status: show.status,
        ctaLabel: show.ctaLabel,
        basePrice: show.basePrice,
        availableSeats: show.availableSeats,
        orderIndex: idx,
        updatedAt: serverTimestamp(),
      });
    });

    MERCH_PRODUCTS.forEach((item) => {
      const primary = item.views[0];
      const secondary = item.views[1] || item.views[0];
      const docRef = doc(db, 'merch', item.id);
      batch.set(docRef, {
        id: item.id,
        name: item.name,
        price: item.price,
        description: item.description,
        stockCount: 40,
        active: true,
        primaryImage: primary.image,
        primaryLabel: primary.label,
        primaryAlt: primary.alt,
        secondaryImage: secondary.image,
        secondaryLabel: secondary.label,
        secondaryAlt: secondary.alt,
        updatedAt: serverTimestamp(),
      });
    });

    INITIAL_REVIEWS.forEach((article, idx) => {
      const docRef = doc(db, 'articles', article.id);
      batch.set(docRef, {
        id: article.id,
        category: article.category,
        title: article.title,
        excerpt: article.excerpt,
        bodyText: article.body.join('\n\n'),
        date: article.date,
        author: article.author,
        image: article.image,
        published: true,
        orderIndex: idx,
        updatedAt: serverTimestamp(),
      });
    });

    await batch.commit();
    return {
      tracksCount: ALBUM_TRACKS.length + ROADSIDE_MELODIES.length,
      showsCount: TOUR_EVENTS.length,
      merchCount: MERCH_PRODUCTS.length,
      articlesCount: INITIAL_REVIEWS.length,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'catalog-seed');
  }
}

export async function upsertTrack(track: Omit<ManagedTrack, 'id'> & { id?: string }): Promise<string> {
  const id = track.id?.trim() || slugifyDocId('track', track.title);
  try {
    await setDoc(doc(db, 'tracks', id), {
      id,
      title: sanitizeStr(track.title, 120),
      artist: sanitizeStr(track.artist, 140),
      subtitle: sanitizeStr(track.subtitle, 280),
      releaseDate: sanitizeStr(track.releaseDate, 40),
      durationSec: Math.round(track.durationSec),
      coverImage: sanitizeStr(track.coverImage, 500),
      spotifyUrl: sanitizeStr(track.spotifyUrl, 500),
      bpm: Math.round(track.bpm),
      rootFreq: Number(track.rootFreq || 65.41),
      mood: track.mood,
      category: track.category,
      featured: Boolean(track.featured),
      orderIndex: Math.max(0, Math.min(1000, Math.round(track.orderIndex))),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `tracks/${id}`);
  }
}

export async function deleteTrack(trackId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'tracks', trackId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `tracks/${trackId}`);
  }
}

export async function upsertShow(show: Omit<ManagedShow, 'id'> & { id?: string }): Promise<string> {
  const id = show.id?.trim() || slugifyDocId('show', show.title);
  try {
    await setDoc(doc(db, 'shows', id), {
      id,
      day: sanitizeStr(show.day, 4),
      monthYear: sanitizeStr(show.monthYear, 40),
      title: sanitizeStr(show.title, 140),
      venue: sanitizeStr(show.venue, 160),
      time: sanitizeStr(show.time, 40),
      status: show.status,
      ctaLabel: sanitizeStr(show.ctaLabel, 40),
      basePrice: Number(show.basePrice),
      availableSeats: Math.round(show.availableSeats),
      orderIndex: Math.max(0, Math.min(1000, Math.round(show.orderIndex))),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `shows/${id}`);
  }
}

export async function deleteShow(showId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'shows', showId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `shows/${showId}`);
  }
}

export async function upsertMerchItem(
  item: Omit<ManagedMerchItem, 'id'> & { id?: string }
): Promise<string> {
  const id = item.id?.trim() || slugifyDocId('merch', item.name);
  try {
    await setDoc(doc(db, 'merch', id), {
      id,
      name: sanitizeStr(item.name, 120),
      price: Number(item.price),
      description: sanitizeStr(item.description, 400),
      stockCount: Math.round(item.stockCount),
      active: Boolean(item.active),
      primaryImage: sanitizeStr(item.primaryImage, 500),
      primaryLabel: sanitizeStr(item.primaryLabel || 'Flat-Lay', 40),
      primaryAlt: sanitizeStr(item.primaryAlt || item.name, 160),
      secondaryImage: sanitizeStr(item.secondaryImage || item.primaryImage, 500),
      secondaryLabel: sanitizeStr(item.secondaryLabel || 'Detail', 40),
      secondaryAlt: sanitizeStr(item.secondaryAlt || item.name, 160),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `merch/${id}`);
  }
}

export async function deleteMerchItem(merchId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'merch', merchId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `merch/${merchId}`);
  }
}

export async function upsertArticle(
  article: Omit<ManagedArticle, 'id'> & { id?: string }
): Promise<string> {
  const id = article.id?.trim() || slugifyDocId('rev', article.title);
  try {
    await setDoc(doc(db, 'articles', id), {
      id,
      category: sanitizeStr(article.category, 60),
      title: sanitizeStr(article.title, 180),
      excerpt: sanitizeStr(article.excerpt, 360),
      bodyText: sanitizeStr(article.bodyText, 8000),
      date: sanitizeStr(article.date, 40),
      author: sanitizeStr(article.author, 80),
      image: sanitizeStr(article.image, 500),
      published: Boolean(article.published),
      orderIndex: Math.max(0, Math.min(1000, Math.round(article.orderIndex))),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `articles/${id}`);
  }
}

export async function deleteArticle(articleId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articles', articleId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `articles/${articleId}`);
  }
}

export async function deleteArticleComment(articleId: string, commentId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'articles', articleId, 'comments', commentId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `articles/${articleId}/comments/${commentId}`);
  }
}

export async function updateBookingInquiry(
  bookingId: string,
  status: BookingStatus,
  adminNote: string
): Promise<void> {
  try {
    await updateDoc(doc(db, 'bookings', bookingId), {
      status,
      adminNote: sanitizeStr(adminNote, 1000),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `bookings/${bookingId}`);
  }
}

export async function deleteBookingInquiry(bookingId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'bookings', bookingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `bookings/${bookingId}`);
  }
}

export async function updateTicketOrderStatus(
  orderId: string,
  status: TicketOrderStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'ticketOrders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `ticketOrders/${orderId}`);
  }
}

export async function updateMerchOrderStatus(
  orderId: string,
  status: MerchOrderStatus
): Promise<void> {
  try {
    await updateDoc(doc(db, 'merchOrders', orderId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `merchOrders/${orderId}`);
  }
}

export async function deleteSubscriber(subscriberId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'subscribers', subscriberId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `subscribers/${subscriberId}`);
  }
}

export async function addAdminUser(uid: string, email: string, label: string): Promise<void> {
  const cleanUid = uid.trim();
  try {
    await setDoc(doc(db, 'admins', cleanUid), {
      uid: cleanUid,
      email: sanitizeStr(email, 160),
      label: sanitizeStr(label, 80),
      addedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `admins/${cleanUid}`);
  }
}

export async function removeAdminUser(uid: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'admins', uid));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
  }
}
