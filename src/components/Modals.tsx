import { useEffect, useState, type FormEvent } from 'react';
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  FileText,
  MapPin,
  Minus,
  Pause,
  Play,
  Plus,
  ShoppingBag,
  Ticket,
  X,
} from 'lucide-react';
import {
  ARTIST_INFO,
  INSTAGRAM_GALLERY,
  TICKET_TIERS,
  type GalleryItem,
  type OfficialVideo,
  type ReviewArticle,
  type TicketTier,
  type TourEvent,
} from '../data/artistData';
import {
  calculateBagSummary,
  calculateTicketPricing,
  isValidEmail,
  validateCommentInput,
  validateContactForm,
  validateTicketForm,
  type BagItem,
} from '../utils/storeLogic';

function useEscapeClose(isOpen: boolean, onClose: () => void) {
  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);
}

/* ==================== 1. TICKET BOOKING MODAL ==================== */
export interface TicketOrderPayload {
  reference: string;
  showId: string;
  showTitle: string;
  tierName: string;
  quantity: number;
  totalAmount: number;
  fullName: string;
  email: string;
}

interface TicketBookingModalProps {
  event: TourEvent | null;
  alreadyBooked: number;
  onClose: () => void;
  onConfirmReservation: (payload: TicketOrderPayload) => Promise<void> | void;
}

export function TicketBookingModal({
  event,
  alreadyBooked,
  onClose,
  onConfirmReservation,
}: TicketBookingModalProps) {
  const [tierId, setTierId] = useState<TicketTier['id']>('ga');
  const [quantity, setQuantity] = useState(1);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [confirmedRef, setConfirmedRef] = useState<string | null>(null);

  useEscapeClose(Boolean(event), onClose);

  useEffect(() => {
    if (event) {
      setTierId(event.status === 'VIP Only' ? 'vip' : 'ga');
      setQuantity(1);
      setFullName('');
      setEmail('');
      setErrors({});
      setSubmitting(false);
      setConfirmedRef(null);
    }
  }, [event]);

  if (!event) return null;

  const remaining = Math.max(1, event.availableSeats - alreadyBooked);
  const selectedTier = TICKET_TIERS.find((t) => t.id === tierId) || TICKET_TIERS[0];
  const pricing = calculateTicketPricing(event.basePrice, selectedTier.priceDelta, quantity);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateTicketForm({
      fullName,
      email,
      quantity,
      maxAvailable: remaining,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    const reference = `KSG-${event.day.replace(/[^a-zA-Z0-9]/g, '')}-${Math.floor(
      1000 + Math.random() * 9000
    )}`;
    try {
      await onConfirmReservation({
        reference,
        showId: event.id,
        showTitle: event.title,
        tierName: selectedTier.name,
        quantity,
        totalAmount: pricing.total,
        fullName: fullName.trim(),
        email: email.trim(),
      });
      setConfirmedRef(reference);
    } catch {
      setErrors({ submit: 'Could not save reservation right now. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="ticket-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-xl bg-[#0E0D15] text-white border border-white/15 rounded-[8px] shadow-2xl overflow-hidden my-auto">
        <div className="px-6 sm:px-8 py-5 bg-[#4F0A23] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <Ticket className="w-5 h-5 text-[#FF785A]" />
            <h2 id="ticket-modal-title" className="font-display text-[20px] font-medium">
              {event.status === 'VIP Only' ? 'VIP Waitlist & Pass Request' : 'Reserve Show Tickets'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close ticket modal"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="pb-5 border-b border-white/10">
            <p className="font-display text-[13px] uppercase tracking-[0.12em] text-[#FF785A]">
              {event.day} {event.monthYear} · {event.status}
            </p>
            <h3 className="mt-1 font-display text-[22px] font-medium">{event.title}</h3>
            <p className="mt-1.5 text-[13px] text-[#BDBCC6] flex flex-wrap gap-x-4 gap-y-1">
              <span className="inline-flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5" /> {event.venue}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="w-3.5 h-3.5" /> {event.time}
              </span>
            </p>
          </div>

          {confirmedRef ? (
            <div className="py-8 text-center">
              <CheckCircle2 className="w-12 h-12 text-[#4DC496] mx-auto" />
              <h4 className="mt-4 font-display text-[24px] font-medium">Tickets Confirmed</h4>
              <p className="mt-2 text-[14px] text-[#BDBCC6]">
                Reserved <strong className="text-white">{quantity}× {selectedTier.name}</strong> for{' '}
                <strong className="text-white">{fullName}</strong>.
              </p>
              <p className="mt-4 font-mono-tabular text-[13px] text-[#FF785A]">
                Pass Reference: {confirmedRef} · Total ${pricing.total.toFixed(2)}
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-7 px-8 py-3 bg-[#F1F1F1] hover:bg-white text-[#0E0D15] font-display text-[14px] font-medium rounded-[6px] cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-5">
              <div>
                <span className="block text-[13px] font-medium text-[#BDBCC6] mb-2.5">
                  Select Pass Tier
                </span>
                <div className="grid grid-cols-1 gap-2.5">
                  {TICKET_TIERS.map((tier) => {
                    const price = event.basePrice + tier.priceDelta;
                    const active = tierId === tier.id;
                    return (
                      <button
                        key={tier.id}
                        type="button"
                        onClick={() => setTierId(tier.id)}
                        className={`p-3.5 rounded-[6px] border text-left transition-colors cursor-pointer flex items-center justify-between gap-4 ${
                          active
                            ? 'border-[#FF785A] bg-[#FF785A]/12'
                            : 'border-white/12 bg-white/[0.03] hover:border-white/30'
                        }`}
                      >
                        <div>
                          <div className="font-display text-[15px] font-medium text-white">
                            {tier.name}
                          </div>
                          <div className="text-[12px] text-[#A4A3B0] mt-0.5">{tier.perks}</div>
                        </div>
                        <span className="font-mono-tabular text-[15px] font-medium text-white shrink-0">
                          ${price}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center justify-between gap-4 py-3 border-y border-white/10">
                <div>
                  <span className="text-[14px] font-medium text-white">Quantity</span>
                  <p className="text-[12px] text-[#8C8B96] tabular-nums">
                    {remaining} spots remaining
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    aria-label="Decrease ticket quantity"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-[5px] border border-white/20 hover:bg-white/10 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span
                    data-testid="ticket-quantity-value"
                    className="font-mono-tabular text-[16px] w-7 text-center"
                  >
                    {quantity}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase ticket quantity"
                    onClick={() => setQuantity((q) => Math.min(Math.min(8, remaining), q + 1))}
                    className="w-9 h-9 rounded-[5px] border border-white/20 hover:bg-white/10 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="ticket-name" className="block text-[13px] text-[#BDBCC6] mb-1.5">
                    Full Name
                  </label>
                  <input
                    id="ticket-name"
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Tinashe Moyo"
                    className="w-full px-3.5 py-2.5 bg-white/[0.06] border border-white/15 rounded-[5px] text-[14px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF785A]"
                  />
                  {errors.fullName && (
                    <p role="alert" className="mt-1 text-[12px] text-[#FF8F76]">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="ticket-email" className="block text-[13px] text-[#BDBCC6] mb-1.5">
                    Email Address
                  </label>
                  <input
                    id="ticket-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="tinashe@example.com"
                    className="w-full px-3.5 py-2.5 bg-white/[0.06] border border-white/15 rounded-[5px] text-[14px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF785A]"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-[12px] text-[#FF8F76]">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div className="bg-white/[0.04] rounded-[6px] p-4 space-y-1.5 text-[13px]">
                <div className="flex justify-between text-[#BDBCC6]">
                  <span>
                    {quantity}× {selectedTier.name} (${pricing.unitPrice} each)
                  </span>
                  <span className="font-mono-tabular">${pricing.subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-[#BDBCC6]">
                  <span>Venue &amp; service fee (8%)</span>
                  <span className="font-mono-tabular">${pricing.serviceFee.toFixed(2)}</span>
                </div>
                <div className="pt-2 border-t border-white/10 flex justify-between font-display text-[16px] font-medium text-white">
                  <span>Total</span>
                  <span data-testid="ticket-total-price" className="font-mono-tabular">
                    ${pricing.total.toFixed(2)}
                  </span>
                </div>
              </div>

              {errors.submit && (
                <p role="alert" className="text-[12px] text-[#FF8F76]">
                  {errors.submit}
                </p>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-[#FF785A] hover:bg-[#ff6442] disabled:opacity-60 text-white font-display text-[14px] font-medium rounded-[6px] transition-colors cursor-pointer"
              >
                {submitting
                  ? 'Confirming Reservation...'
                  : `Confirm Reservation · $${pricing.total.toFixed(2)}`}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

/* ==================== 2. ARTICLE READER & COMMENTS MODAL ==================== */
interface ArticleReaderModalProps {
  article: ReviewArticle | null;
  onClose: () => void;
  onAddComment: (articleId: string, author: string, body: string) => void;
}

export function ArticleReaderModal({
  article,
  onClose,
  onAddComment,
}: ArticleReaderModalProps) {
  const [author, setAuthor] = useState('');
  const [body, setBody] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEscapeClose(Boolean(article), onClose);

  useEffect(() => {
    setAuthor('');
    setBody('');
    setErrors({});
  }, [article?.id]);

  if (!article) return null;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = validateCommentInput(author, body);
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    onAddComment(article.id, author, body);
    setAuthor('');
    setBody('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-modal-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-[#0E0D15] text-white border border-white/15 rounded-[8px] shadow-2xl">
        <div className="relative h-56 sm:h-72 w-full overflow-hidden bg-[#1D1B2A]">
          <img
            src={article.image}
            alt={article.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0E0D15] via-[#0E0D15]/30 to-transparent" />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article"
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-[#0E0D15]/80 hover:bg-[#FF785A] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 sm:px-9 pb-9 -mt-6 relative z-10">
          <p className="font-display text-[12px] uppercase tracking-[0.14em] text-[#FF785A]">
            {article.category} · {article.date} · By {article.author}
          </p>
          <h2
            id="article-modal-title"
            className="mt-2 font-display text-[26px] sm:text-[32px] leading-[1.18] font-medium"
          >
            {article.title}
          </h2>

          <div className="mt-6 space-y-4 text-[15px] leading-[1.72] text-[#D0CFD9]">
            {article.body.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          <div className="mt-10 pt-8 border-t border-white/12">
            <h3 className="font-display text-[18px] font-medium">
              Reader Discussion ({article.comments.length})
            </h3>

            {article.comments.length === 0 ? (
              <p className="mt-3 text-[14px] text-[#8C8B96]">
                Be the first to share your thoughts on this story.
              </p>
            ) : (
              <ul className="mt-4 space-y-4">
                {article.comments.map((comment) => (
                  <li
                    key={comment.id}
                    className="p-4 rounded-[6px] bg-white/[0.04] border border-white/8"
                  >
                    <div className="flex items-center justify-between text-[13px]">
                      <span className="font-medium text-white">{comment.author}</span>
                      <span className="text-[#8C8B96]">{comment.date}</span>
                    </div>
                    <p className="mt-1.5 text-[14px] text-[#CECDD8] leading-relaxed">
                      {comment.body}
                    </p>
                  </li>
                ))}
              </ul>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-3.5">
              <div>
                <label htmlFor="comment-author" className="block text-[13px] text-[#BDBCC6] mb-1">
                  Your Name
                </label>
                <input
                  id="comment-author"
                  type="text"
                  value={author}
                  onChange={(e) => setAuthor(e.target.value)}
                  placeholder="Tendai C."
                  className="w-full px-3.5 py-2.5 bg-white/[0.06] border border-white/15 rounded-[5px] text-[14px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF785A]"
                />
                {errors.author && (
                  <p role="alert" className="mt-1 text-[12px] text-[#FF8F76]">
                    {errors.author}
                  </p>
                )}
              </div>

              <div>
                <label htmlFor="comment-body" className="block text-[13px] text-[#BDBCC6] mb-1">
                  Comment
                </label>
                <textarea
                  id="comment-body"
                  rows={3}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Share your thoughts on KSG Di Don's 2026 era..."
                  className="w-full px-3.5 py-2.5 bg-white/[0.06] border border-white/15 rounded-[5px] text-[14px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF785A]"
                />
                {errors.body && (
                  <p role="alert" className="mt-1 text-[12px] text-[#FF8F76]">
                    {errors.body}
                  </p>
                )}
              </div>

              <button
                type="submit"
                className="px-6 py-2.5 bg-[#FF785A] hover:bg-[#ff6442] text-white font-display text-[13px] font-medium rounded-[5px] transition-colors cursor-pointer"
              >
                Post Comment
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 3. CONTACT & BOOKING MODAL ==================== */
interface ContactModalProps {
  isOpen: boolean;
  defaultTopic?: string;
  onClose: () => void;
  onSubmitInquiry?: (payload: {
    name: string;
    email: string;
    inquiryType: string;
    message: string;
  }) => Promise<void> | void;
}

export function ContactModal({
  isOpen,
  defaultTopic,
  onClose,
  onSubmitInquiry,
}: ContactModalProps) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [inquiryType, setInquiryType] = useState(defaultTopic || 'Live Show Booking');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEscapeClose(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setEmail('');
      setInquiryType(defaultTopic || 'Live Show Booking');
      setMessage('');
      setErrors({});
      setSubmitting(false);
      setSubmitted(false);
    }
  }, [isOpen, defaultTopic]);

  if (!isOpen) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const res = validateContactForm({ name, email, inquiryType, message });
    if (!res.valid) {
      setErrors(res.errors);
      return;
    }
    setErrors({});
    setSubmitting(true);
    try {
      if (onSubmitInquiry) {
        await onSubmitInquiry({
          name: name.trim(),
          email: email.trim(),
          inquiryType,
          message: message.trim(),
        });
      }
      setSubmitted(true);
    } catch {
      setErrors({ submit: 'Could not send inquiry right now. Please try again shortly.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="contact-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-lg bg-[#0E0D15] text-white border border-white/15 rounded-[8px] shadow-2xl p-6 sm:p-8">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="font-display text-[12px] uppercase tracking-[0.15em] text-[#FF785A]">
              {ARTIST_INFO.email} · Harare &amp; Cape Town
            </p>
            <h2 id="contact-modal-title" className="mt-1 font-display text-[26px] font-medium">
              Book KSG Di Don / The Projuicer
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contact dialog"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-10 text-center">
            <CheckCircle2 className="w-12 h-12 text-[#4DC496] mx-auto" />
            <h3 className="mt-4 font-display text-[22px] font-medium">Booking Inquiry Sent</h3>
            <p className="mt-2 text-[14px] text-[#BDBCC6] max-w-sm mx-auto">
              Thank you, {name}. Management at <span className="text-white">{ARTIST_INFO.email}</span>{' '}
              will reply to <span className="text-white">{email}</span> within 24 hours.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-7 px-8 py-3 bg-[#F1F1F1] hover:bg-white text-[#0E0D15] font-display text-[14px] font-medium rounded-[6px] cursor-pointer"
            >
              Back to Site
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-4">
            <div>
              <label htmlFor="contact-name" className="block text-[13px] text-[#BDBCC6] mb-1.5">
                Name or Organization
              </label>
              <input
                id="contact-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Harare Live / Festival Talent"
                className="w-full px-3.5 py-2.5 bg-white/[0.06] border border-white/15 rounded-[5px] text-[14px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF785A]"
              />
              {errors.name && (
                <p role="alert" className="mt-1 text-[12px] text-[#FF8F76]">
                  {errors.name}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-email" className="block text-[13px] text-[#BDBCC6] mb-1.5">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="w-full px-3.5 py-2.5 bg-white/[0.06] border border-white/15 rounded-[5px] text-[14px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF785A]"
              />
              {errors.email && (
                <p role="alert" className="mt-1 text-[12px] text-[#FF8F76]">
                  {errors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="contact-type" className="block text-[13px] text-[#BDBCC6] mb-1.5">
                Booking Type
              </label>
              <select
                id="contact-type"
                value={inquiryType}
                onChange={(e) => setInquiryType(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#191724] border border-white/15 rounded-[5px] text-[14px] text-white focus:outline-none focus:border-[#FF785A]"
              >
                <option value="Live Show Booking">Live Set / Festival Booking</option>
                <option value="Cape Town Studio Session">
                  Cape Town Studio Session (KSG The Projuicer)
                </option>
                <option value="Vocal Mixing & Mastering">
                  Vocal Mixing &amp; Streaming Mastering (48h)
                </option>
                <option value="Guest Vocals & Features">Guest Vocals &amp; Songwriting Hook</option>
                <option value="Press & EPK">Press, Interviews &amp; Sync</option>
              </select>
            </div>

            <div>
              <label htmlFor="contact-message" className="block text-[13px] text-[#BDBCC6] mb-1.5">
                Event or Project Details
              </label>
              <textarea
                id="contact-message"
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share dates, city, live band / DJ configuration, or studio brief..."
                className="w-full px-3.5 py-2.5 bg-white/[0.06] border border-white/15 rounded-[5px] text-[14px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF785A]"
              />
              {errors.message && (
                <p role="alert" className="mt-1 text-[12px] text-[#FF8F76]">
                  {errors.message}
                </p>
              )}
            </div>

            {errors.submit && (
              <p role="alert" className="text-[12px] text-[#FF8F76]">
                {errors.submit}
              </p>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#FF785A] hover:bg-[#ff6442] disabled:opacity-60 text-white font-display text-[14px] font-medium rounded-[6px] transition-colors cursor-pointer"
            >
              {submitting ? 'Sending Inquiry...' : 'Send Booking Inquiry'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ==================== 4. 2026 PRESS KIT (EPK) MODAL ==================== */
interface EpkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBookArtist: () => void;
}

export function EpkModal({ isOpen, onClose, onBookArtist }: EpkModalProps) {
  useEscapeClose(isOpen, onClose);
  if (!isOpen) return null;

  const handleDownloadPressSheet = () => {
    const content = [
      'KSG DI DON / KSG THE PROJUICER — 2026 ELECTRONIC PRESS KIT',
      '==========================================================',
      `Full Name: ${ARTIST_INFO.fullName}`,
      `Origin: ${ARTIST_INFO.origin}`,
      `Studio Base: ${ARTIST_INFO.base}`,
      `Bookings & Press: ${ARTIST_INFO.email}`,
      '',
      'KEY METRICS:',
      '- Combined Views (Usatye & Hwahwa): 2.8M+',
      '- Official Usatye Music Video Views: 1.6M+',
      '- Writing Since: 2010 | Producing Since: 2017',
      '',
      'BIOGRAPHY:',
      ARTIST_INFO.fullBio,
      '',
      '2026 CATALOG:',
      '- Chitekete (Nov 2026, Prod. KSG The Projuicer)',
      '- Summer Time ft. KiddoTakeOver (Sep 2026)',
      '- Pedyo Neni — Birthday Drop, Live Sax by Violetta (Jul 2026)',
      '- Mamvemve ft. Rebo Dee & Teemak (Jun 2026)',
      '- Rudo (Apr 2026, Prod. Graffix & AllWhiteLord)',
      '- Zii Zii (Mar 2026, Prod. KSG The Projuicer)',
      '',
      'STAGE PLOT & LIVE SETUP:',
      ARTIST_INFO.stagePlot,
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'KSG-Di-Don-2026-Press-Sheet.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="epk-modal-title"
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="relative w-full max-w-2xl bg-[#0E0D15] text-white border border-white/15 rounded-[8px] shadow-2xl overflow-hidden my-auto">
        <div className="px-6 sm:px-8 py-5 bg-[#4F0A23] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <FileText className="w-5 h-5 text-[#FF785A]" />
            <div>
              <p className="text-[11px] uppercase tracking-[0.14em] text-[#FFB8A8]">
                Official Press Dossier
              </p>
              <h2 id="epk-modal-title" className="font-display text-[20px] font-medium">
                2026 Electronic Press Kit
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close press kit"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-3 gap-4 border-b border-white/10 pb-6">
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#8C8B96]">Combined Views</p>
              <p className="mt-1 font-display text-[28px] font-medium text-white tabular-nums">
                2.8M+
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#8C8B96]">Studio Base</p>
              <p className="mt-1 font-display text-[22px] sm:text-[26px] font-medium text-white">
                Cape Town
              </p>
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wider text-[#8C8B96]">Writing Since</p>
              <p className="mt-1 font-display text-[28px] font-medium text-white tabular-nums">
                2010
              </p>
            </div>
          </div>

          <div className="space-y-4 text-[14px] leading-[1.7] text-[#D0CFD9]">
            <p>
              <strong className="text-white">Biography:</strong> {ARTIST_INFO.tagline}{' '}
              {ARTIST_INFO.shortBio}
            </p>
            <p>
              <strong className="text-white">Stage Plot &amp; Live Setup:</strong>{' '}
              {ARTIST_INFO.stagePlot}
            </p>
            <p className="text-[#FF785A] font-medium">{ARTIST_INFO.email}</p>
          </div>

          <div className="pt-2 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleDownloadPressSheet}
              className="inline-flex items-center gap-2 px-6 py-3 bg-[#FF785A] hover:bg-[#ff6442] text-white font-display text-[13px] font-medium rounded-[6px] transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download 2026 Press Sheet (.TXT)
            </button>
            <button
              type="button"
              onClick={() => {
                onClose();
                onBookArtist();
              }}
              className="px-6 py-3 bg-white/[0.08] hover:bg-white/[0.15] text-white font-display text-[13px] font-medium rounded-[6px] transition-colors cursor-pointer"
            >
              Send Booking Inquiry
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ==================== 5. SHOPPING BAG MODAL ==================== */
export interface MerchCheckoutPayload {
  reference: string;
  customerName: string;
  customerEmail: string;
  shippingCity: string;
  itemsSummary: string;
  itemCount: number;
  subtotal: number;
}

interface ShoppingBagModalProps {
  isOpen: boolean;
  items: BagItem[];
  onClose: () => void;
  onUpdateQty: (key: string, delta: number) => void;
  onCheckoutComplete: (payload: MerchCheckoutPayload) => Promise<void> | void;
}

export function ShoppingBagModal({
  isOpen,
  items,
  onClose,
  onUpdateQty,
  onCheckoutComplete,
}: ShoppingBagModalProps) {
  const [checkedOutRef, setCheckedOutRef] = useState<string | null>(null);
  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [shippingCity, setShippingCity] = useState('');
  const [checkoutError, setCheckoutError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEscapeClose(isOpen, onClose);

  useEffect(() => {
    if (isOpen) {
      setCheckedOutRef(null);
      setCheckoutError('');
      setSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const summary = calculateBagSummary(items);

  const handleCheckout = async (e: FormEvent) => {
    e.preventDefault();
    if (customerName.trim().length < 2) {
      setCheckoutError('Enter your name for the Studio Capsule dispatch.');
      return;
    }
    if (!isValidEmail(customerEmail)) {
      setCheckoutError('Enter a valid email address for order tracking.');
      return;
    }
    if (shippingCity.trim().length < 2) {
      setCheckoutError('Enter your destination city & country (e.g. Harare, Zimbabwe).');
      return;
    }
    setCheckoutError('');
    setSubmitting(true);
    const reference = `CAPSULE-${Math.floor(10000 + Math.random() * 90000)}`;
    const itemsSummary = items
      .map((item) => `${item.quantity}x ${item.name} (${item.size})`)
      .join(', ');
    try {
      await onCheckoutComplete({
        reference,
        customerName: customerName.trim(),
        customerEmail: customerEmail.trim(),
        shippingCity: shippingCity.trim(),
        itemsSummary,
        itemCount: summary.count,
        subtotal: summary.subtotal,
      });
      setCheckedOutRef(reference);
      setCustomerName('');
      setCustomerEmail('');
      setShippingCity('');
    } catch {
      setCheckoutError('Unable to reserve your order right now. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="bag-modal-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-end"
    >
      <div className="relative w-full max-w-md h-full bg-[#0E0D15] text-white border-l border-white/15 shadow-2xl flex flex-col">
        <div className="px-6 py-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#FF785A]" />
            <h2 id="bag-modal-title" className="font-display text-[18px] font-medium">
              Studio Capsule Bag ({summary.count})
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {checkedOutRef ? (
            <div className="py-16 text-center">
              <CheckCircle2 className="w-12 h-12 text-[#4DC496] mx-auto" />
              <h3 className="mt-4 font-display text-[22px] font-medium">Order Reserved</h3>
              <p className="mt-2 font-mono-tabular text-[13px] text-[#FF785A]">
                Reference: {checkedOutRef}
              </p>
              <p className="mt-2 text-[14px] text-[#BDBCC6]">
                Thank you for supporting Don Nation. Ships worldwide from Cape Town with tracking
                sent to your inbox.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-7 px-7 py-3 bg-[#F1F1F1] text-[#0E0D15] font-display text-[13px] font-medium rounded-[6px] cursor-pointer"
              >
                Continue Exploring
              </button>
            </div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-display text-[18px] text-white/90">Your bag is empty</p>
              <p className="mt-2 text-[14px] text-[#8C8B96]">
                Add the Don Nation Tee or Versatile KSG Di Don Tee from the 2026 Studio Capsule.
              </p>
            </div>
          ) : (
            <ul className="space-y-4">
              {items.map((item) => (
                <li
                  key={item.key}
                  className="p-3.5 rounded-[6px] bg-white/[0.04] border border-white/10 flex gap-3.5"
                >
                  <img
                    src={item.image}
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    className="w-18 h-18 object-cover rounded-[4px] bg-black shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-display text-[15px] font-medium text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-[12px] text-[#A4A3B0] mt-0.5">
                      Size {item.size} · ${item.unitPrice.toFixed(2)}
                    </p>
                    <div className="mt-2.5 flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label={`Decrease quantity for ${item.name} ${item.size}`}
                        onClick={() => onUpdateQty(item.key, -1)}
                        className="w-7 h-7 rounded-[4px] border border-white/20 hover:bg-white/10 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="font-mono-tabular text-[13px] w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label={`Increase quantity for ${item.name} ${item.size}`}
                        onClick={() => onUpdateQty(item.key, 1)}
                        className="w-7 h-7 rounded-[4px] border border-white/20 hover:bg-white/10 inline-flex items-center justify-center cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {!checkedOutRef && items.length > 0 && (
          <form onSubmit={handleCheckout} noValidate className="p-6 border-t border-white/10 space-y-3">
            <div className="space-y-2.5">
              <input
                type="text"
                aria-label="Your full name"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Full Name"
                className="w-full px-3.5 py-2.5 bg-white/[0.06] border border-white/15 rounded-[5px] text-[13px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF785A]"
              />
              <input
                type="email"
                aria-label="Your email address"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="Email for tracking"
                className="w-full px-3.5 py-2.5 bg-white/[0.06] border border-white/15 rounded-[5px] text-[13px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF785A]"
              />
              <input
                type="text"
                aria-label="Shipping city and country"
                value={shippingCity}
                onChange={(e) => setShippingCity(e.target.value)}
                placeholder="Shipping City (e.g. Cape Town, ZA)"
                className="w-full px-3.5 py-2.5 bg-white/[0.06] border border-white/15 rounded-[5px] text-[13px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF785A]"
              />
            </div>

            {checkoutError && (
              <p role="alert" className="text-[12px] text-[#FF8F76]">
                {checkoutError}
              </p>
            )}

            <div className="flex items-center justify-between text-[15px] pt-1">
              <span className="text-[#BDBCC6]">Subtotal (Ships from Cape Town)</span>
              <span data-testid="bag-subtotal" className="font-mono-tabular font-medium text-white">
                ${summary.subtotal.toFixed(2)}
              </span>
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 bg-[#FF785A] hover:bg-[#ff6442] disabled:opacity-60 text-white font-display text-[14px] font-medium rounded-[6px] transition-colors cursor-pointer"
            >
              {submitting
                ? 'Reserving Order...'
                : `Reserve Merch Order · $${summary.subtotal.toFixed(2)}`}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ==================== 6. PHOTO LIGHTBOX MODAL ==================== */
interface LightboxModalProps {
  item: GalleryItem | null;
  onClose: () => void;
  onSelect: (item: GalleryItem) => void;
}

export function LightboxModal({ item, onClose, onSelect }: LightboxModalProps) {
  useEscapeClose(Boolean(item), onClose);

  if (!item) return null;

  const currentIdx = INSTAGRAM_GALLERY.findIndex((g) => g.id === item.id);
  const handlePrev = () => {
    const prevIdx = currentIdx <= 0 ? INSTAGRAM_GALLERY.length - 1 : currentIdx - 1;
    onSelect(INSTAGRAM_GALLERY[prevIdx]);
  };
  const handleNext = () => {
    const nextIdx = (currentIdx + 1) % INSTAGRAM_GALLERY.length;
    onSelect(INSTAGRAM_GALLERY[nextIdx]);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="relative max-w-3xl w-full bg-[#0E0D15] border border-white/12 rounded-[8px] overflow-hidden">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close gallery lightbox"
          className="absolute top-4 right-4 z-10 w-10 h-10 rounded-full bg-black/70 hover:bg-[#FF785A] text-white inline-flex items-center justify-center transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="relative aspect-[4/3] bg-black">
          <img
            src={item.image}
            alt={item.title}
            referrerPolicy="no-referrer"
            className="w-full h-full object-contain"
          />
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous gallery image"
            className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-[#FF785A] text-white inline-flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next gallery image"
            className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/65 hover:bg-[#FF785A] text-white inline-flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="font-display text-[18px] font-medium text-white">{item.title}</h3>
            <p className="mt-1 text-[14px] text-[#BDBCC6]">{item.caption}</p>
          </div>
          <p className="text-[12px] text-[#8C8B96] whitespace-nowrap">
            {item.location} · {item.date}
          </p>
        </div>
      </div>
    </div>
  );
}

/* ==================== 7. OFFICIAL VIDEO MODAL ==================== */
interface VideoModalProps {
  video: OfficialVideo | null;
  isPlaying: boolean;
  onTogglePreviewAudio: (trackId: string) => void;
  onClose: () => void;
}

export function VideoModal({
  video,
  isPlaying,
  onTogglePreviewAudio,
  onClose,
}: VideoModalProps) {
  useEscapeClose(Boolean(video), onClose);
  if (!video) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="video-modal-title"
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-4"
    >
      <div className="relative max-w-4xl w-full bg-[#0E0D15] border border-white/15 rounded-[8px] overflow-hidden shadow-2xl">
        <div className="px-6 py-4 flex items-center justify-between border-b border-white/10">
          <div>
            <h2 id="video-modal-title" className="font-display text-[18px] font-medium text-white">
              {video.title}
            </h2>
            <p className="text-[12px] text-[#8C8B96]">{video.meta}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close video modal"
            className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 text-white inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="relative aspect-video bg-black overflow-hidden">
          <img
            src={video.thumbnail}
            alt={video.title}
            referrerPolicy="no-referrer"
            className={`w-full h-full object-cover transition-transform duration-[4000ms] ease-out ${
              isPlaying ? 'scale-108' : 'scale-100'
            }`}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-[12px] uppercase tracking-[0.14em] text-[#FF785A] font-medium">
                  KSG Di Don · Official Visual
                </p>
                <p className="mt-1 text-[14px] text-white/85 max-w-lg">{video.meta}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => onTogglePreviewAudio(video.linkedTrackId)}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#FF785A] hover:bg-[#ff6442] text-white font-display text-[13px] font-medium rounded-[6px] transition-colors cursor-pointer"
                >
                  {isPlaying ? (
                    <>
                      <Pause className="w-4 h-4 fill-current" /> Pause Studio Audio
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 fill-current" /> Play Studio Audio
                    </>
                  )}
                </button>
                <a
                  href={video.youtubeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-5 py-3 bg-white text-[#0E0D15] hover:bg-[#F1F1F1] font-display text-[13px] font-medium rounded-[6px] transition-colors"
                >
                  Watch on YouTube
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
