import { Clock, MapPin } from 'lucide-react';
import {
  ARTIST_INFO,
  ASSETS,
  CAREER_HIGHLIGHTS,
  KEY_FIGURES,
  STUDIO_SERVICES,
  TOUR_EVENTS,
  type TourEvent,
} from '../data/artistData';

interface BurgundyStatsAndTourProps {
  shows?: TourEvent[];
  reservedCounts: Record<string, number>;
  onSelectEvent: (event: TourEvent) => void;
  onPlayLeadSingle: () => void;
  onBookStudio: () => void;
}

function PixelChainAccent({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      width="32"
      height="136"
      viewBox="0 0 32 136"
      fill="none"
      className={className}
    >
      <rect x="0" y="0" width="12" height="12" rx="2" fill="#F291B4" />
      <rect x="0" y="22" width="12" height="12" rx="2" fill="#F291B4" />
      <rect x="12" y="34" width="12" height="12" rx="2" fill="#F291B4" />
      <rect x="12" y="56" width="12" height="12" rx="2" fill="#F291B4" />
      <rect x="0" y="68" width="12" height="12" rx="2" fill="#F291B4" />
      <rect x="12" y="80" width="12" height="12" rx="2" fill="#F291B4" />
      <rect x="0" y="92" width="12" height="12" rx="2" fill="#F291B4" />
      <rect x="12" y="104" width="12" height="12" rx="2" fill="#F291B4" />
    </svg>
  );
}

export function BurgundyStatsAndTour({
  shows = TOUR_EVENTS,
  reservedCounts,
  onSelectEvent,
  onPlayLeadSingle,
  onBookStudio,
}: BurgundyStatsAndTourProps) {
  return (
    <div className="relative bg-[#4F0A23] text-white overflow-hidden">
      {/* Decorative stepped pixel blocks */}
      <PixelChainAccent className="hidden lg:block absolute left-5 top-[210px] opacity-90 pointer-events-none" />
      <PixelChainAccent className="hidden lg:block absolute right-5 bottom-[240px] opacity-90 pointer-events-none" />

      {/* Subtle architectural checker blocks on right upper edge */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden lg:grid absolute right-0 top-[96px] grid-cols-5 grid-rows-5 w-[320px] h-[320px] opacity-25"
      >
        <div />
        <div />
        <div />
        <div />
        <div className="bg-[#8E2B4E]" />
        <div />
        <div />
        <div />
        <div className="bg-[#8E2B4E]" />
        <div className="bg-[#8E2B4E]" />
        <div />
        <div className="bg-[#8E2B4E]" />
        <div className="bg-[#8E2B4E]" />
        <div className="bg-[#8E2B4E]" />
        <div />
        <div />
        <div className="bg-[#8E2B4E]" />
        <div />
        <div className="bg-[#8E2B4E]" />
        <div className="bg-[#8E2B4E]" />
        <div className="bg-[#8E2B4E]" />
        <div className="bg-[#8E2B4E]" />
        <div />
        <div />
        <div />
      </div>

      {/* Section 4: Two Names, One Studio — Key Figures & Production Services */}
      <section
        id="studio"
        className="relative z-10 max-w-[1260px] mx-auto px-5 sm:px-8 pt-24 sm:pt-32 pb-16 sm:pb-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-start">
          {/* Left Column: Kicker + Artwork + Studio Services */}
          <div className="lg:col-span-5 flex flex-col gap-10">
            <div>
              <p className="font-display text-[12px] tracking-[0.16em] uppercase text-white/80 font-medium">
                Two Names, One Studio · Cape Town
              </p>
              <p className="mt-4 text-[15px] leading-[1.68] text-white/85">
                {ARTIST_INFO.fullBio}
              </p>
            </div>

            <div className="w-full max-w-[400px] aspect-[3/4] overflow-hidden bg-[#F4D61E] shadow-2xl shadow-black/35">
              <img
                src={ASSETS.statsCollage}
                alt="KSG Di Don pop-art editorial collage"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Right Column: Headline + Oversized Tabular Stats + Studio Services & Credits */}
          <div className="lg:col-span-7 lg:pl-8">
            <h2 className="font-display text-[36px] sm:text-[48px] lg:text-[52px] leading-[1.08] font-medium tracking-[-0.03em] text-white max-w-xl [text-wrap:balance]">
              The &ldquo;One-Man Orchestra&rdquo; behind the console
            </h2>

            <div className="mt-12 divide-y divide-white/15">
              {KEY_FIGURES.map((stat) => (
                <div key={stat.label} className="py-7 first:pt-0">
                  <div className="font-display text-[54px] sm:text-[72px] lg:text-[80px] leading-none font-normal tracking-[-0.03em] text-white tabular-nums">
                    {stat.value}
                  </div>
                  <p className="mt-2.5 text-[15px] sm:text-[16px] text-white/80 font-normal">
                    {stat.label}
                  </p>
                </div>
              ))}
            </div>

            {/* Studio & Production Services + Credits */}
            <div className="mt-10 pt-8 border-t border-white/20 grid grid-cols-1 md:grid-cols-2 gap-8">
              <div>
                <h3 className="font-display text-[13px] uppercase tracking-[0.14em] text-[#FFB8A8] font-medium">
                  Studio Services · Cape Town
                </h3>
                <ul className="mt-4 divide-y divide-white/12 text-[14px]">
                  {STUDIO_SERVICES.map((svc) => (
                    <li key={svc.name} className="py-3 flex items-baseline justify-between gap-3">
                      <span className="text-white/95">{svc.name}</span>
                      <span className="text-[12px] text-white/65 whitespace-nowrap">
                        {svc.detail}
                      </span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={onBookStudio}
                  className="mt-5 px-6 py-3 bg-[#0E0D15] hover:bg-[#FF785A] text-white font-display text-[13px] font-medium rounded-[5px] transition-colors cursor-pointer"
                >
                  Book a Studio Session
                </button>
              </div>

              <div>
                <h3 className="font-display text-[13px] uppercase tracking-[0.14em] text-[#FFB8A8] font-medium">
                  Radio, Stage &amp; Acoustic Series
                </h3>
                <ul className="mt-4 divide-y divide-white/12 text-[14px]">
                  {CAREER_HIGHLIGHTS.map((item) => (
                    <li key={item.title} className="py-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display font-medium text-white">{item.title}</span>
                        <span className="text-[11px] uppercase tracking-wider text-white/65 shrink-0">
                          {item.tag}
                        </span>
                      </div>
                      <p className="mt-1 text-[13px] text-white/75">{item.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Scrolling Marquee Ribbon ("Play Chitekete") */}
      <div className="relative z-10 border-y border-white/15 py-7 sm:py-9 overflow-hidden">
        <button
          type="button"
          onClick={onPlayLeadSingle}
          aria-label="Play the new single Chitekete by KSG Di Don"
          className="w-full text-left cursor-pointer group focus-visible:outline-2 focus-visible:outline-[#FF785A]"
        >
          <div className="animate-marquee-slow items-center gap-12">
            {Array.from({ length: 8 }).map((_, idx) => (
              <span
                key={idx}
                className="font-display text-[44px] sm:text-[64px] lg:text-[78px] font-medium tracking-[-0.03em] text-white/95 group-hover:text-[#FF785A] transition-colors whitespace-nowrap flex items-center gap-12 pr-12"
              >
                <span>Play Chitekete · Don Nation</span>
                <span aria-hidden="true" className="text-white/35 text-[34px]">
                  ✦
                </span>
              </span>
            ))}
          </div>
        </button>
      </div>

      {/* Section 6: Upcoming Shows (2026-2027 Live Schedule) */}
      <section
        id="tour"
        className="relative z-10 max-w-[1260px] mx-auto px-5 sm:px-8 py-20 sm:py-28"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="font-display text-[12px] uppercase tracking-[0.16em] text-white/75 font-medium">
              Live &amp; Festivals · 2026–2027 Schedule
            </p>
            <h2 className="mt-2 font-display text-[32px] sm:text-[42px] font-medium tracking-[-0.025em] text-white">
              Upcoming Shows
            </h2>
          </div>
          <p className="text-[13px] text-white/70">Harare · Cape Town · Johannesburg</p>
        </div>

        <div className="border-t border-white/60">
          {shows.map((event) => {
            const bookedCount = reservedCounts[event.id] || 0;
            const remaining = Math.max(0, event.availableSeats - bookedCount);
            const isSoldOut = event.status === 'Sold Out' || remaining === 0;

            return (
              <div
                key={event.id}
                data-testid={`tour-row-${event.id}`}
                className="py-9 sm:py-11 border-b border-white/20 grid grid-cols-1 md:grid-cols-12 gap-6 items-center"
              >
                {/* Date column */}
                <div className="md:col-span-3 flex items-center gap-4">
                  <span className="font-display text-[42px] sm:text-[50px] leading-none font-normal text-white tabular-nums">
                    {event.day}
                  </span>
                  <span className="text-[14px] leading-snug text-white/80 max-w-[110px]">
                    {event.monthYear}
                  </span>
                </div>

                {/* Title, venue & time column */}
                <div className="md:col-span-6">
                  <h3 className="font-display text-[24px] sm:text-[29px] font-medium tracking-[-0.02em] text-white">
                    {event.title}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-5 gap-y-2 text-[13px] sm:text-[14px] text-white/80">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-white/65 shrink-0" />
                      {event.venue}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-white/65 shrink-0" />
                      {event.time}
                    </span>
                    <span className="text-[#FFB8A8] font-medium">· {event.status}</span>
                    {bookedCount > 0 ? (
                      <span className="text-[#FFD0C4] font-medium">
                        · {bookedCount} {bookedCount === 1 ? 'Ticket' : 'Tickets'} Reserved
                      </span>
                    ) : (
                      <span className="text-white/65 tabular-nums">· From ${event.basePrice}</span>
                    )}
                  </div>
                </div>

                {/* CTA button column */}
                <div className="md:col-span-3 md:flex md:justify-end">
                  <button
                    type="button"
                    disabled={isSoldOut}
                    onClick={() => onSelectEvent(event)}
                    aria-label={`${event.ctaLabel} for ${event.title}`}
                    className="w-full sm:w-auto px-8 py-3.5 bg-[#0E0D15] hover:bg-[#FF785A] disabled:opacity-50 text-white font-display text-[14px] font-medium rounded-[5px] transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                  >
                    {isSoldOut ? 'Sold Out' : event.ctaLabel}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
