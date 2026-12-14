import type { MerchSize, ReviewArticle } from '../data/artistData';

export interface TicketPricingSummary {
  unitPrice: number;
  subtotal: number;
  serviceFee: number;
  total: number;
}

export interface TicketFormInput {
  fullName: string;
  email: string;
  quantity: number;
  maxAvailable: number;
}

export interface ContactFormInput {
  name: string;
  email: string;
  inquiryType: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Record<string, string>;
}

export interface BagItem {
  key: string;
  productId: string;
  name: string;
  size: MerchSize;
  unitPrice: number;
  quantity: number;
  image: string;
}

export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '00:00';
  }
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function formatTrackDurationCompact(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) {
    return '0:00';
  }
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${mins}:${String(secs).padStart(2, '0')}`;
}

export function calculateTicketPricing(
  basePrice: number,
  tierDelta: number,
  quantity: number,
  feeRate = 0.08
): TicketPricingSummary {
  const safeQty = Math.max(1, Math.floor(quantity));
  const unitPrice = Math.max(0, basePrice + tierDelta);
  const subtotal = unitPrice * safeQty;
  const serviceFee = Math.round(subtotal * feeRate * 100) / 100;
  const total = Math.round((subtotal + serviceFee) * 100) / 100;
  return { unitPrice, subtotal, serviceFee, total };
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_RE.test(email.trim());
}

export function validateTicketForm(input: TicketFormInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.fullName.trim() || input.fullName.trim().length < 2) {
    errors.fullName = 'Please enter your full name.';
  }
  if (!isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!Number.isInteger(input.quantity) || input.quantity < 1) {
    errors.quantity = 'Select at least 1 ticket.';
  } else if (input.quantity > input.maxAvailable) {
    errors.quantity = `Only ${input.maxAvailable} seats remaining.`;
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateContactForm(input: ContactFormInput): ValidationResult {
  const errors: Record<string, string> = {};
  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Please enter your name or artist alias.';
  }
  if (!isValidEmail(input.email)) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!input.message.trim() || input.message.trim().length < 10) {
    errors.message = 'Tell us a bit about your project (at least 10 characters).';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function validateCommentInput(author: string, body: string): ValidationResult {
  const errors: Record<string, string> = {};
  if (!author.trim() || author.trim().length < 2) {
    errors.author = 'Please enter your name.';
  }
  if (!body.trim() || body.trim().length < 4) {
    errors.body = 'Please write a short comment.';
  }
  return { valid: Object.keys(errors).length === 0, errors };
}

export function addCommentToArticle(
  articles: ReviewArticle[],
  articleId: string,
  author: string,
  body: string,
  dateStr: string
): ReviewArticle[] {
  const cleanAuthor = author.trim();
  const cleanBody = body.trim();
  return articles.map((article) => {
    if (article.id !== articleId) return article;
    return {
      ...article,
      comments: [
        ...article.comments,
        {
          id: `c-${Date.now()}-${article.comments.length + 1}`,
          author: cleanAuthor,
          date: dateStr,
          body: cleanBody,
        },
      ],
    };
  });
}

export function formatCommentCount(count: number): string {
  if (count <= 0) return 'No Comments';
  if (count === 1) return '1 Comment';
  return `${count} Comments`;
}

export function addItemToBag(
  items: BagItem[],
  item: Omit<BagItem, 'key' | 'quantity'>
): BagItem[] {
  const key = `${item.productId}::${item.size}`;
  const existing = items.find((entry) => entry.key === key);
  if (existing) {
    return items.map((entry) =>
      entry.key === key ? { ...entry, quantity: entry.quantity + 1 } : entry
    );
  }
  return [...items, { ...item, key, quantity: 1 }];
}

export function updateBagItemQuantity(
  items: BagItem[],
  key: string,
  delta: number
): BagItem[] {
  return items
    .map((entry) =>
      entry.key === key ? { ...entry, quantity: entry.quantity + delta } : entry
    )
    .filter((entry) => entry.quantity > 0);
}

export function calculateBagSummary(items: BagItem[]): {
  count: number;
  subtotal: number;
} {
  return items.reduce(
    (acc, item) => ({
      count: acc.count + item.quantity,
      subtotal: acc.subtotal + item.unitPrice * item.quantity,
    }),
    { count: 0, subtotal: 0 }
  );
}
