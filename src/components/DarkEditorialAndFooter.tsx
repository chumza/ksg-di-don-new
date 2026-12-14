import { useState, type FormEvent } from 'react';
import { ArrowUpRight, CheckCircle2, FileText, Instagram, ShoppingBag } from 'lucide-react';
import {
  ARTIST_INFO,
  INSTAGRAM_GALLERY,
  MERCH_PRODUCTS,
  type GalleryItem,
  type MerchProduct,
  type MerchSize,
  type ReviewArticle,
} from '../data/artistData';
import { formatCommentCount, isValidEmail } from '../utils/storeLogic';

interface DarkEditorialAndFooterProps {
  articles: ReviewArticle[];
  merchProducts?: MerchProduct[];
  bagCount: number;
  onOpenArticle: (article: ReviewArticle) => void;
  onOpenContact: () => void;
  onOpenEpk: () => void;
  onOpenLightbox: (item: GalleryItem) => void;
  onAddToBag: (product: MerchProduct, size: MerchSize) => void;
  onOpenBag: () => void;
  onSubscribeDispatch?: (email: string) => Promise<void>;
  onOpenAdmin?: () => void;
}

const SIZES: MerchSize[] = ['S', 'M', 'L', 'XL'];

function MerchCard({
  product,
  onAddToBag,
}: {
  product: MerchProduct;
  onAddToBag: (product: MerchProduct, size: MerchSize) => void;
}) {
  const [viewIdx, setViewIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState<MerchSize>('L');
  const [justAdded, setJustAdded] = useState(false);

  const activeView = product.views[viewIdx] || product.views[0];

  const handleAdd = () => {
    onAddToBag(product, selectedSize);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1600);
  };

  return (
    <article
      data-testid={`merch-card-${product.id}`}
      className="bg-[#161521] border border-white/10 overflow-hidden flex flex-col justify-between"
    >
      <div>
        <div className="relative aspect-[4/3] bg-[#0B0A10] overflow-hidden">
          <img
            src={activeView.image}
            alt={activeView.alt}
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover object-top transition-transform duration-500 hover:scale-105"
          />
          <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
            <span className="text-[11px] font-mono-tabular uppercase tracking-wider bg-[#0E0D15]/85 text-white px-2.5 py-1 rounded-[3px]">
              0{viewIdx + 1} / 0{product.views.length} · {activeView.label}
            </span>
            <div className="inline-flex gap-1 bg-[#0E0D15]/85 p-1 rounded-[4px]">
              {product.views.map((v, idx) => (
                <button
                  key={v.label}
                  type="button"
                  onClick={() => setViewIdx(idx)}
                  className={`px-2.5 py-1 text-[11px] font-medium rounded-[3px] transition-colors cursor-pointer ${
                    idx === viewIdx ? 'bg-[#FF785A] text-white' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-7">
          <div className="flex items-baseline justify-between gap-4">
            <h3 className="font-display text-[22px] font-medium text-white">{product.name}</h3>
            <span className="font-mono-tabular text-[18px] font-medium text-[#FF785A] shrink-0">
              ${product.price.toFixed(2)}
            </span>
          </div>
          <p className="mt-2.5 text-[14px] leading-[1.6] text-[#BDBCC6]">{product.description}</p>
        </div>
      </div>

      <div className="px-6 sm:px-7 pb-7 pt-2 flex flex-wrap items-center justify-between gap-4">
        <div role="group" aria-label={`Select size for ${product.name}`} className="flex gap-1.5">
          {SIZES.map((size) => (
            <button
              key={size}
              type="button"
              aria-pressed={selectedSize === size}
              onClick={() => setSelectedSize(size)}
              className={`w-10 h-10 rounded-[4px] font-display text-[13px] font-medium border transition-colors cursor-pointer ${
                selectedSize === size
                  ? 'bg-white text-[#0E0D15] border-white'
                  : 'bg-transparent text-white/80 border-white/20 hover:border-white/50'
              }`}
            >
              {size}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={handleAdd}
          aria-label={`Add ${product.name} size ${selectedSize} to bag`}
          className="flex-1 sm:flex-none px-6 py-2.5 bg-[#FF785A] hover:bg-[#ff6442] text-white font-display text-[13px] font-medium rounded-[5px] transition-colors whitespace-nowrap cursor-pointer"
        >
          {justAdded ? 'Added to Bag' : 'Add to Bag'}
        </button>
      </div>
    </article>
  );
}

export function DarkEditorialAndFooter({
  articles,
  merchProducts = MERCH_PRODUCTS,
  bagCount,
  onOpenArticle,
  onOpenContact,
  onOpenEpk,
  onOpenLightbox,
  onAddToBag,
  onOpenBag,
  onSubscribeDispatch,
  onOpenAdmin,
}: DarkEditorialAndFooterProps) {
  const [featuredArticle, secondArticle, thirdArticle] = articles;
  const [dispatchEmail, setDispatchEmail] = useState('');
  const [dispatchError, setDispatchError] = useState('');
  const [dispatchJoined, setDispatchJoined] = useState(false);
  const [dispatchSubmitting, setDispatchSubmitting] = useState(false);

  const handleDispatchSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!isValidEmail(dispatchEmail)) {
      setDispatchError('Please enter a valid email address.');
      return;
    }
    setDispatchError('');
    setDispatchSubmitting(true);
    try {
      if (onSubscribeDispatch) {
        await onSubscribeDispatch(dispatchEmail.trim());
      }
      setDispatchJoined(true);
      setDispatchEmail('');
    } catch {
      setDispatchError('Unable to subscribe right now. Please try again shortly.');
    } finally {
      setDispatchSubmitting(false);
    }
  };

  return (
    <div className="bg-[#0E0D15] text-white overflow-hidden">
      {/* Official Store: 2026 Studio Capsule Merch */}
      <section id="merch" className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-24 sm:pt-32 pb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div>
            <p className="font-display text-[12px] tracking-[0.16em] uppercase text-[#A4A3B0] font-medium">
              Official Store · Ships Worldwide from Cape Town
            </p>
            <h2 className="mt-3 font-display text-[38px] sm:text-[50px] leading-[1.08] font-medium tracking-[-0.03em] text-white">
              2026 Studio Capsule
            </h2>
          </div>

          <button
            type="button"
            onClick={onOpenBag}
            data-testid="open-bag-button"
            className="inline-flex items-center gap-2.5 px-5 py-3 bg-white/[0.08] hover:bg-white/[0.15] border border-white/15 rounded-[6px] font-display text-[14px] font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
          >
            <ShoppingBag className="w-4 h-4 text-[#FF785A]" />
            <span>Shopping Bag ({bagCount})</span>
          </button>
        </div>

        <div className="mt-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {merchProducts.map((product) => (
            <MerchCard key={product.id} product={product} onAddToBag={onAddToBag} />
          ))}
        </div>
      </section>

      {/* Section 10: Studio Stories & Era Notes (Asymmetric 3-Column Editorial Grid) */}
      <section
        id="reviews"
        className="relative max-w-[1280px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-20 sm:pb-28 border-t border-white/10"
      >
        {/* Subtle dark abstract line-art flourish on upper right */}
        <svg
          aria-hidden="true"
          viewBox="0 0 220 340"
          fill="none"
          className="pointer-events-none hidden lg:block absolute right-0 top-12 w-[210px] h-[320px] opacity-25"
        >
          <path
            d="M210 10C140 52 108 118 148 168C178 205 145 268 78 320C122 252 110 210 74 176C26 130 62 56 142 18"
            stroke="#5C5A6E"
            strokeWidth="1.5"
          />
          <path
            d="M215 62C168 102 152 152 182 204C202 240 175 292 126 334"
            stroke="#5C5A6E"
            strokeWidth="1.2"
          />
        </svg>

        <div className="max-w-2xl">
          <p className="font-display text-[12px] tracking-[0.16em] uppercase text-[#A4A3B0] font-medium">
            Press, Radio &amp; Deep Dives
          </p>
          <h2 className="mt-4 font-display text-[40px] sm:text-[54px] lg:text-[60px] leading-[1.06] font-medium tracking-[-0.03em] text-white [text-wrap:balance]">
            Interviews, Acoustics &amp; Collaborations
          </h2>
        </div>

        {/* Asymmetric 3-column staggered grid */}
        <div className="mt-14 sm:mt-16 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-9 items-start">
          {/* Column 1: Large Featured Vertical Portrait Review (6 cols) */}
          {featuredArticle && (
            <article className="lg:col-span-6 group">
              <button
                type="button"
                onClick={() => onOpenArticle(featuredArticle)}
                className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF785A]"
              >
                <div className="aspect-[4/4] w-full overflow-hidden bg-[#1D1B2A]">
                  <img
                    src={featuredArticle.image}
                    alt={featuredArticle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-6">
                  <p className="font-display text-[12px] uppercase tracking-[0.14em] text-white/90 font-medium">
                    {featuredArticle.category}
                  </p>
                  <h3 className="mt-2.5 font-display text-[26px] sm:text-[30px] leading-[1.2] font-medium text-white group-hover:text-[#FF785A] transition-colors">
                    {featuredArticle.title}
                  </h3>
                  <p className="mt-3 text-[15px] leading-[1.6] text-[#A4A3B0] max-w-xl">
                    {featuredArticle.excerpt}
                  </p>
                  <p
                    data-testid={`comment-count-${featuredArticle.id}`}
                    className="mt-4 text-[13px] text-[#7E7D8B]"
                  >
                    <span>{featuredArticle.date}</span>{' '}
                    <span aria-hidden="true" className="mx-1">
                      ·
                    </span>{' '}
                    <span>{formatCommentCount(featuredArticle.comments.length)}</span>
                  </p>
                </div>
              </button>
            </article>
          )}

          {/* Column 2: Upper Square Review (3 cols) */}
          {secondArticle && (
            <article className="lg:col-span-3 group">
              <button
                type="button"
                onClick={() => onOpenArticle(secondArticle)}
                className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF785A]"
              >
                <div className="aspect-square w-full overflow-hidden bg-[#101B29]">
                  <img
                    src={secondArticle.image}
                    alt={secondArticle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-5">
                  <p className="font-display text-[11px] uppercase tracking-[0.14em] text-white/90 font-medium">
                    {secondArticle.category}
                  </p>
                  <h3 className="mt-2 font-display text-[20px] leading-[1.26] font-medium text-white group-hover:text-[#FF785A] transition-colors">
                    {secondArticle.title}
                  </h3>
                  <p
                    data-testid={`comment-count-${secondArticle.id}`}
                    className="mt-3 text-[13px] text-[#7E7D8B]"
                  >
                    <span>{secondArticle.date}</span>{' '}
                    <span aria-hidden="true" className="mx-1">
                      ·
                    </span>{' '}
                    <span>{formatCommentCount(secondArticle.comments.length)}</span>
                  </p>
                </div>
              </button>
            </article>
          )}

          {/* Column 3: Offset Lower Square Review (3 cols) */}
          {thirdArticle && (
            <article className="lg:col-span-3 lg:mt-32 group">
              <button
                type="button"
                onClick={() => onOpenArticle(thirdArticle)}
                className="w-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF785A]"
              >
                <div className="aspect-square w-full overflow-hidden bg-[#1A1925]">
                  <img
                    src={thirdArticle.image}
                    alt={thirdArticle.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-5">
                  <p className="font-display text-[11px] uppercase tracking-[0.14em] text-white/90 font-medium">
                    {thirdArticle.category}
                  </p>
                  <h3 className="mt-2 font-display text-[20px] leading-[1.26] font-medium text-white group-hover:text-[#FF785A] transition-colors">
                    {thirdArticle.title}
                  </h3>
                  <p
                    data-testid={`comment-count-${thirdArticle.id}`}
                    className="mt-3 text-[13px] text-[#7E7D8B]"
                  >
                    <span>{thirdArticle.date}</span>{' '}
                    <span aria-hidden="true" className="mx-1">
                      ·
                    </span>{' '}
                    <span>{formatCommentCount(thirdArticle.comments.length)}</span>
                  </p>
                </div>
              </button>
            </article>
          )}
        </div>
      </section>

      {/* Section 11: Gradient "Collaborate" Statement Banner + EPK + Dispatch */}
      <section id="epk" className="max-w-[1280px] mx-auto px-5 sm:px-8 py-20 sm:py-28 text-center">
        <p className="font-display text-[12px] uppercase tracking-[0.16em] text-[#FF785A] font-medium mb-4">
          Press, Bookings &amp; Management
        </p>
        <h2 className="collaborate-gradient-text font-display font-medium tracking-[-0.045em] leading-[0.95] text-[clamp(3.6rem,13.5vw,12.2rem)] select-none">
          Collaborate
        </h2>
        <p className="mt-8 mx-auto max-w-[640px] text-[15px] sm:text-[16px] leading-[1.65] text-[#BDBCC6]">
          For festival promoters, radio hosts, vocal features, and Cape Town mix/mastering
          sessions—request routing availability, stage plots, and high-res press assets directly.
        </p>

        <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onOpenContact}
            className="inline-flex items-center justify-center px-8 py-3.5 bg-[#F1F1F1] hover:bg-[#FF785A] text-[#0E0D15] hover:text-white font-display text-[14px] font-medium rounded-[6px] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Send Booking Inquiry
          </button>
          <button
            type="button"
            onClick={onOpenEpk}
            className="inline-flex items-center gap-2 px-7 py-3.5 bg-white/[0.07] hover:bg-white/[0.15] border border-white/20 text-white font-display text-[14px] font-medium rounded-[6px] transition-colors duration-150 cursor-pointer"
          >
            <FileText className="w-4 h-4 text-[#FF785A]" />
            2026 Press Kit (EPK)
          </button>
        </div>

        {/* Dispatch Newsletter Signup matching ksgdidon.com */}
        <div className="mt-12 max-w-md mx-auto">
          {dispatchJoined ? (
            <p className="inline-flex items-center gap-2 text-[14px] text-[#4DC496]">
              <CheckCircle2 className="w-4 h-4" />
              You are subscribed to the Don Nation Studio Dispatch.
            </p>
          ) : (
            <form onSubmit={handleDispatchSubmit} noValidate className="flex flex-col sm:flex-row gap-2.5">
              <label htmlFor="dispatch-email" className="sr-only">
                Email address for studio dispatch
              </label>
              <input
                id="dispatch-email"
                type="email"
                value={dispatchEmail}
                onChange={(e) => setDispatchEmail(e.target.value)}
                placeholder="you@domain.com"
                className="flex-1 px-4 py-3 bg-white/[0.06] border border-white/15 rounded-[6px] text-[14px] text-white placeholder:text-white/40 focus:outline-none focus:border-[#FF785A]"
              />
              <button
                type="submit"
                disabled={dispatchSubmitting}
                className="px-6 py-3 bg-[#FF785A] hover:bg-[#ff6442] disabled:opacity-60 text-white font-display text-[13px] font-medium rounded-[6px] transition-colors whitespace-nowrap cursor-pointer"
              >
                {dispatchSubmitting ? 'Joining...' : 'Join Dispatch'}
              </button>
            </form>
          )}
          {dispatchError && (
            <p role="alert" className="mt-2 text-[12px] text-[#FF8F76]">
              {dispatchError}
            </p>
          )}
          <p className="mt-3 text-[13px] text-[#8C8B96]">
            {ARTIST_INFO.email} · Press &amp; EPK replies within 24h.
          </p>
        </div>
      </section>

      {/* Section 12: Visual Lookbook & Social Mosaic */}
      <section id="gallery" className="max-w-[1280px] mx-auto px-5 sm:px-8 pb-24 sm:pb-32">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left: Vibrant Emerald-to-Coral Gradient Editorial Card */}
          <div className="lg:col-span-6 relative min-h-[420px] sm:min-h-[540px] p-10 sm:p-14 flex flex-col items-center justify-center text-center overflow-hidden bg-gradient-to-br from-[#F4B47B] via-[#4DC496] to-[#11423B]">
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-[radial-gradient(circle_at_22%_80%,rgba(255,98,64,0.65),transparent_55%)]"
            />
            <div className="relative z-10 flex flex-col items-center">
              <Instagram className="w-7 h-7 text-white mb-6" />
              <h3 className="font-display text-[32px] sm:text-[42px] leading-[1.15] font-medium tracking-[-0.025em] text-white max-w-md [text-wrap:balance]">
                Straight from the Cape Town studio to the world!
              </h3>
              <button
                type="button"
                onClick={() => onOpenLightbox(INSTAGRAM_GALLERY[0])}
                className="mt-7 inline-flex items-center gap-1.5 font-display text-[16px] font-medium text-white border-b border-white/70 pb-0.5 hover:border-white transition-colors cursor-pointer"
              >
                @ksgdidon
                <ArrowUpRight className="w-4 h-4" />
              </button>
              <p className="mt-12 font-display text-[12px] tracking-[0.16em] uppercase text-white/90 font-medium">
                Instagram · TikTok · YouTube · Audiomack
              </p>
            </div>
          </div>

          {/* Right: 2x2 Interactive Gallery Grid */}
          <div className="lg:col-span-6 grid grid-cols-2 gap-6">
            {INSTAGRAM_GALLERY.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onOpenLightbox(item)}
                aria-label={`View gallery photo: ${item.title}`}
                className="group relative aspect-square overflow-hidden bg-[#1A1925] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF785A]"
              >
                <img
                  src={item.image}
                  alt={item.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-4 flex flex-col justify-end">
                  <span className="font-display text-[14px] font-medium text-white">
                    {item.title}
                  </span>
                  <span className="text-[12px] text-white/75 mt-0.5">{item.location}</span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Section 13: Footer */}
      <footer className="border-t border-white/10">
        <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-10">
          {/* 3-Column Info Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-10 text-left sm:text-center items-start">
            <div className="sm:text-left">
              <p className="font-display text-[18px] font-medium text-white">
                Press, Bookings &amp; Management
              </p>
              <button
                type="button"
                onClick={onOpenContact}
                className="mt-1.5 font-display text-[18px] text-[#BDBCC6] hover:text-[#FF785A] transition-colors cursor-pointer"
              >
                {ARTIST_INFO.email}
              </button>
            </div>

            <div className="flex flex-col items-start sm:items-center gap-2 font-display text-[18px] font-medium text-white">
              <a
                href={ARTIST_INFO.socials.instagram}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FF785A] transition-colors"
              >
                Instagram
              </a>
              <a
                href={ARTIST_INFO.socials.tiktok}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FF785A] transition-colors"
              >
                TikTok
              </a>
              <a
                href={ARTIST_INFO.socials.youtube}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FF785A] transition-colors"
              >
                YouTube
              </a>
              <a
                href={ARTIST_INFO.socials.audiomack}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FF785A] transition-colors"
              >
                Audiomack
              </a>
              <a
                href={ARTIST_INFO.socials.boomplay}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FF785A] transition-colors"
              >
                Boomplay
              </a>
            </div>

            <div className="sm:text-right">
              <p className="font-display text-[18px] font-medium text-white">
                Harare &amp; Cape Town
              </p>
              <p className="mt-1.5 text-[14px] text-[#8C8B96]">
                Budiriro, Zimbabwe · Cape Town Studio
              </p>
            </div>
          </div>

          {/* Standalone Architectural Brand Wordmark Block */}
          <div className="my-14 sm:my-20 text-center">
            <p className="font-display font-semibold uppercase tracking-[-0.04em] leading-[0.88] text-[clamp(2.8rem,9.5vw,8.5rem)] text-[#242330] select-none">
              KSG THE{' '}
              <br />
              PROJUICER
            </p>
          </div>

          {/* Bottom Legal Row */}
          <div className="pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[13px] text-[#8C8B96]">
            <p>© 2026 KSG DI DON / KSG THE PROJUICER · HARARE &amp; CAPE TOWN</p>
            <p>
              <button
                type="button"
                onClick={onOpenEpk}
                className="text-white hover:text-[#FF785A] transition-colors cursor-pointer"
              >
                2026 Press Kit (EPK)
              </button>
              <span aria-hidden="true" className="mx-2">
                ·
              </span>
              <button
                type="button"
                onClick={onOpenContact}
                className="text-white hover:text-[#FF785A] transition-colors cursor-pointer"
              >
                Direct Booking
              </button>
              {onOpenAdmin && (
                <>
                  <span aria-hidden="true" className="mx-2">
                    ·
                  </span>
                  <button
                    type="button"
                    data-testid="footer-studio-admin"
                    onClick={onOpenAdmin}
                    className="text-white/80 hover:text-[#FF785A] transition-colors cursor-pointer"
                  >
                    Studio Admin
                  </button>
                </>
              )}
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
