import { ARTIST_INFO, ASSETS } from '../data/artistData';

interface HeroSectionProps {
  onOpenEpk: () => void;
}

export function HeroSection({ onOpenEpk }: HeroSectionProps) {
  return (
    <section
      id="home"
      className="relative w-full min-h-[100svh] lg:min-h-[900px] flex flex-col justify-end overflow-hidden bg-[#1A1317] pt-24 pb-4 sm:pb-5"
    >
      {/* Full-bleed custom artist portrait */}
      <img
        src={ASSETS.hero}
        alt="KSG Di Don (Shawn Sean Marshal Konikere) editorial portrait in black sunglasses and leather varsity jacket"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-[42%_12%] sm:object-[center_12%] scale-[1.01]"
      />

      {/* Measured atmospheric lighting & contrast scrims */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#5A0E20]/85 via-[#18121B]/25 to-[#0E0D15]/55"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#8A1E2B]/40 via-transparent to-[#0E0D15]/55"
      />

      {/* Signature subtle pixel-grid geometric overlay on lower-left */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden md:grid absolute left-0 bottom-0 grid-cols-5 grid-rows-4 w-[380px] h-[300px] opacity-35"
      >
        <div className="bg-[#C9363A]/35" />
        <div />
        <div />
        <div />
        <div />
        <div className="bg-[#C9363A]/45" />
        <div className="bg-[#C9363A]/30" />
        <div />
        <div />
        <div />
        <div className="bg-[#A82032]/50" />
        <div className="bg-[#FF785A]/25" />
        <div className="bg-[#A82032]/35" />
        <div />
        <div />
        <div className="bg-[#8C192C]/60" />
        <div className="bg-[#8C192C]/45" />
        <div className="bg-[#8C192C]/35" />
        <div className="bg-[#8C192C]/25" />
        <div />
      </div>

      {/* Main hero content wrapper */}
      <div className="relative z-10 max-w-[1380px] w-full mx-auto px-5 sm:px-8 flex flex-col justify-between flex-1">
        {/* Mid-right editorial statement & CTA */}
        <div className="mt-auto mb-10 sm:mb-12 md:ml-auto md:w-[44%] lg:w-[40%] lg:mr-[4%]">
          <p className="font-display text-[12px] uppercase tracking-[0.16em] text-[#FFB8A8] font-medium mb-3">
            {ARTIST_INFO.fullName} · Afro-Pop &amp; Afrosounds
          </p>
          <p className="font-display text-[20px] sm:text-[24px] lg:text-[26px] leading-[1.34] font-normal text-white drop-shadow-sm">
            {ARTIST_INFO.tagline} {ARTIST_INFO.shortBio}
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3.5">
            <a
              href="#releases"
              className="inline-flex items-center justify-center px-7 py-3.5 bg-[#F4F4F4] hover:bg-white text-[#0E0D15] font-display text-[14px] font-medium rounded-[6px] transition-all duration-150 active:scale-[0.98] shadow-lg shadow-black/25 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF785A]"
            >
              Explore 2026 Catalog
            </a>
            <button
              type="button"
              onClick={onOpenEpk}
              className="inline-flex items-center justify-center px-6 py-3.5 bg-white/10 hover:bg-white/20 text-white border border-white/25 font-display text-[14px] font-medium rounded-[6px] transition-colors duration-150 whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              2026 Press Kit (EPK)
            </button>
          </div>
        </div>

        {/* Colossal bottom-edge display headline */}
        <div className="w-full pt-1">
          <h1 className="font-display font-bold text-white tracking-[-0.04em] leading-[0.9] text-[clamp(3.15rem,13.2vw,12.8rem)] select-none text-center whitespace-nowrap">
            KSG DI DON
          </h1>
        </div>
      </div>
    </section>
  );
}
