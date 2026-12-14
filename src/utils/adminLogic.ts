import type {
  AudioTrack,
  MerchProduct,
  ReviewArticle,
  TourEvent,
} from '../data/artistData';

export const BOOTSTRAPPED_ADMIN_EMAIL = 'chumanidolweni@gmail.com';
export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export type TrackCategory = 'single' | 'catalog' | 'roadside';
export type ShowStatus = 'On Sale' | 'Early Bird' | 'VIP Only' | 'Sold Out';
export type BookingStatus = 'new' | 'reviewed' | 'confirmed' | 'archived';
export type TicketOrderStatus = 'confirmed' | 'checked_in' | 'cancelled';
export type MerchOrderStatus = 'reserved' | 'packed' | 'shipped' | 'cancelled';

export interface ManagedTrack extends AudioTrack {
  category: TrackCategory;
  featured: boolean;
  orderIndex: number;
}

export interface ManagedShow extends TourEvent {
  orderIndex: number;
}

export interface ManagedMerchItem {
  id: string;
  name: string;
  price: number;
  description: string;
  stockCount: number;
  active: boolean;
  primaryImage: string;
  primaryLabel: string;
  primaryAlt: string;
  secondaryImage: string;
  secondaryLabel: string;
  secondaryAlt: string;
}

export interface ManagedArticle {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  bodyText: string;
  date: string;
  author: string;
  image: string;
  published: boolean;
  orderIndex: number;
}

export interface BookingRecord {
  id: string;
  name: string;
  email: string;
  inquiryType: string;
  message: string;
  status: BookingStatus;
  adminNote: string;
  createdAtMs: number;
}

export interface TicketOrderRecord {
  id: string;
  reference: string;
  showId: string;
  showTitle: string;
  tierName: string;
  quantity: number;
  totalAmount: number;
  fullName: string;
  email: string;
  status: TicketOrderStatus;
  createdAtMs: number;
}

export interface MerchOrderRecord {
  id: string;
  reference: string;
  customerName: string;
  customerEmail: string;
  shippingCity: string;
  itemsSummary: string;
  itemCount: number;
  subtotal: number;
  status: MerchOrderStatus;
  createdAtMs: number;
}

export interface SubscriberRecord {
  id: string;
  email: string;
  source: string;
  createdAtMs: number;
}

export interface AdminUserRecord {
  uid: string;
  email: string;
  label: string;
  addedAtMs: number;
}

export interface AdminKpiSummary {
  totalReleases: number;
  activeShows: number;
  openBookings: number;
  totalTicketRevenue: number;
  totalTicketsSold: number;
  totalMerchRevenue: number;
  totalMerchOrders: number;
  subscriberCount: number;
}

export function slugifyDocId(prefix: string, rawText: string): string {
  const clean = rawText
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Math.random().toString(36).slice(2, 6);
  const candidate = `${prefix}-${clean || 'item'}-${suffix}`.replace(/[^a-zA-Z0-9_-]/g, '');
  return candidate.slice(0, 96);
}

export function sanitizeStr(val: string, maxLen: number): string {
  return val.trim().slice(0, maxLen);
}

export function validateTrackInput(input: {
  title: string;
  artist: string;
  subtitle: string;
  releaseDate: string;
  durationSec: number;
  coverImage: string;
  spotifyUrl: string;
  bpm: number;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (input.title.trim().length < 1 || input.title.trim().length > 120) {
    errors.title = 'Title is required (1–120 characters).';
  }
  if (input.artist.trim().length < 1 || input.artist.trim().length > 140) {
    errors.artist = 'Artist credits are required (1–140 characters).';
  }
  if (input.subtitle.trim().length < 1 || input.subtitle.trim().length > 280) {
    errors.subtitle = 'Short liner note is required (1–280 characters).';
  }
  if (input.releaseDate.trim().length < 2 || input.releaseDate.trim().length > 40) {
    errors.releaseDate = 'Release date label is required (e.g. Nov 2026).';
  }
  if (!Number.isFinite(input.durationSec) || input.durationSec < 10 || input.durationSec > 3600) {
    errors.durationSec = 'Duration must be between 10 and 3600 seconds.';
  }
  if (!Number.isFinite(input.bpm) || input.bpm < 40 || input.bpm > 220) {
    errors.bpm = 'BPM must be between 40 and 220.';
  }
  if (input.coverImage.trim().length < 1 || input.coverImage.trim().length > 500) {
    errors.coverImage = 'Cover image path or URL is required.';
  }
  if (input.spotifyUrl.trim().length < 1 || input.spotifyUrl.trim().length > 500) {
    errors.spotifyUrl = 'Streaming link is required.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateShowInput(input: {
  day: string;
  monthYear: string;
  title: string;
  venue: string;
  time: string;
  basePrice: number;
  availableSeats: number;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (input.day.trim().length < 1 || input.day.trim().length > 4) {
    errors.day = 'Day must be 1–4 characters (e.g. 19).';
  }
  if (input.monthYear.trim().length < 3 || input.monthYear.trim().length > 40) {
    errors.monthYear = 'Month & year required (e.g. December, 2026).';
  }
  if (input.title.trim().length < 2 || input.title.trim().length > 140) {
    errors.title = 'Show title must be 2–140 characters.';
  }
  if (input.venue.trim().length < 2 || input.venue.trim().length > 160) {
    errors.venue = 'Venue & city must be 2–160 characters.';
  }
  if (input.time.trim().length < 2 || input.time.trim().length > 40) {
    errors.time = 'Doors time is required.';
  }
  if (!Number.isFinite(input.basePrice) || input.basePrice < 0 || input.basePrice > 5000) {
    errors.basePrice = 'Base price must be between $0 and $5,000.';
  }
  if (
    !Number.isFinite(input.availableSeats) ||
    input.availableSeats < 0 ||
    input.availableSeats > 100000
  ) {
    errors.availableSeats = 'Available seats must be between 0 and 100,000.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateMerchInput(input: {
  name: string;
  price: number;
  description: string;
  stockCount: number;
  primaryImage: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (input.name.trim().length < 2 || input.name.trim().length > 120) {
    errors.name = 'Product name must be 2–120 characters.';
  }
  if (!Number.isFinite(input.price) || input.price < 1 || input.price > 5000) {
    errors.price = 'Price must be between $1 and $5,000.';
  }
  if (input.description.trim().length < 5 || input.description.trim().length > 400) {
    errors.description = 'Description must be 5–400 characters.';
  }
  if (!Number.isFinite(input.stockCount) || input.stockCount < 0 || input.stockCount > 50000) {
    errors.stockCount = 'Stock count must be 0 or higher.';
  }
  if (input.primaryImage.trim().length < 1 || input.primaryImage.trim().length > 500) {
    errors.primaryImage = 'Primary product image is required.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateArticleInput(input: {
  category: string;
  title: string;
  excerpt: string;
  bodyText: string;
  date: string;
  author: string;
  image: string;
}): { valid: boolean; errors: Record<string, string> } {
  const errors: Record<string, string> = {};
  if (input.category.trim().length < 2 || input.category.trim().length > 60) {
    errors.category = 'Category must be 2–60 characters.';
  }
  if (input.title.trim().length < 4 || input.title.trim().length > 180) {
    errors.title = 'Headline must be 4–180 characters.';
  }
  if (input.excerpt.trim().length < 10 || input.excerpt.trim().length > 360) {
    errors.excerpt = 'Excerpt must be 10–360 characters.';
  }
  if (input.bodyText.trim().length < 20 || input.bodyText.trim().length > 8000) {
    errors.bodyText = 'Story body must be 20–8000 characters.';
  }
  if (input.date.trim().length < 3 || input.date.trim().length > 40) {
    errors.date = 'Publish date label is required.';
  }
  if (input.author.trim().length < 2 || input.author.trim().length > 80) {
    errors.author = 'Author desk name is required.';
  }
  if (input.image.trim().length < 1 || input.image.trim().length > 500) {
    errors.image = 'Cover image path is required.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function managedMerchToPublicProduct(item: ManagedMerchItem): MerchProduct {
  return {
    id: item.id,
    name: item.name,
    price: item.price,
    description: item.description,
    views: [
      {
        label: item.primaryLabel || 'Front',
        image: item.primaryImage,
        alt: item.primaryAlt || item.name,
      },
      {
        label: item.secondaryLabel || 'Detail',
        image: item.secondaryImage || item.primaryImage,
        alt: item.secondaryAlt || item.name,
      },
    ],
  };
}

export function managedArticleToPublicArticle(
  item: ManagedArticle,
  comments: ReviewArticle['comments'] = []
): ReviewArticle {
  const paragraphs = item.bodyText
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  return {
    id: item.id,
    category: item.category,
    title: item.title,
    excerpt: item.excerpt,
    body: paragraphs.length > 0 ? paragraphs : [item.bodyText.trim()],
    date: item.date,
    author: item.author,
    image: item.image,
    comments,
  };
}

export function calculateAdminKpis(params: {
  tracks: ManagedTrack[];
  shows: ManagedShow[];
  bookings: BookingRecord[];
  ticketOrders: TicketOrderRecord[];
  merchOrders: MerchOrderRecord[];
  subscribers: SubscriberRecord[];
}): AdminKpiSummary {
  const activeShows = params.shows.filter((s) => s.status !== 'Sold Out').length;
  const openBookings = params.bookings.filter(
    (b) => b.status === 'new' || b.status === 'reviewed'
  ).length;
  const activeTickets = params.ticketOrders.filter((o) => o.status !== 'cancelled');
  const totalTicketRevenue = Number(
    activeTickets.reduce((sum, o) => sum + (Number(o.totalAmount) || 0), 0).toFixed(2)
  );
  const totalTicketsSold = activeTickets.reduce((sum, o) => sum + (Number(o.quantity) || 0), 0);
  const activeMerch = params.merchOrders.filter((o) => o.status !== 'cancelled');
  const totalMerchRevenue = Number(
    activeMerch.reduce((sum, o) => sum + (Number(o.subtotal) || 0), 0).toFixed(2)
  );

  return {
    totalReleases: params.tracks.length,
    activeShows,
    openBookings,
    totalTicketRevenue,
    totalTicketsSold,
    totalMerchRevenue,
    totalMerchOrders: activeMerch.length,
    subscriberCount: params.subscribers.length,
  };
}

export function formatCsvRow(values: (string | number)[]): string {
  return values
    .map((v) => {
      const str = String(v ?? '');
      if (str.includes(',') || str.includes('"') || str.includes('\n')) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    })
    .join(',');
}

export function buildSubscribersCsv(subscribers: SubscriberRecord[]): string {
  const header = formatCsvRow(['Email', 'Source', 'Subscribed Date']);
  const rows = subscribers.map((s) =>
    formatCsvRow([
      s.email,
      s.source,
      s.createdAtMs ? new Date(s.createdAtMs).toISOString().slice(0, 10) : '',
    ])
  );
  return [header, ...rows].join('\n');
}
