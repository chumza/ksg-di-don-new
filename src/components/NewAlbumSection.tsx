import { useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Disc3, Pause, Play, Radio } from 'lucide-react';
import {
  ALBUM_TRACKS,
  ARCHIVE_EPS,
  ARTIST_INFO,
  OFFICIAL_VIDEOS,
  PRODUCER_CREDITS,
  ROADSIDE_MELODIES,
  TESTIMONIALS,
  type AudioTrack,
  type OfficialVideo,
} from '../data/artistData';
import { formatTrackDurationCompact } from '../utils/storeLogic';
import { AudioPlayerBar } from './AudioPlayerCard';

interface NewAlbumSectionProps {
  albumTracks?: AudioTrack[];
  roadsideTracks?: AudioTrack[];
  activeTrackId: string;
  isPlaying: boolean;
  trackTimes: Record<string, number>;
  volume: number;
  isMuted: boolean;
  onSelectTrack: (track: AudioTrack, autoPlay?: boolean) => void;
  onTogglePlay: (track: AudioTrack) => void;
  onSeek: (track: AudioTrack, time: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
  onOpenVideo: (video: OfficialVideo) => void;
}

type CatalogTab = 'singles' | 'archive' | 'credits';

export function NewAlbumSection({
  albumTracks = ALBUM_TRACKS,
  roadsideTracks = ROADSIDE_MELODIES,
  activeTrackId,
  isPlaying,
  trackTimes,
  volume,
  isMuted,
  onSelectTrack,
  onTogglePlay,
  onSeek,
  onVolumeChange,
  onToggleMute,
  onOpenVideo,
}: NewAlbumSectionProps) {
  const safeAlbumTracks = albumTracks.length > 0 ? albumTracks : ALBUM_TRACKS;
  const safeRoadsideTracks = roadsideTracks.length > 0 ? roadsideTracks : ROADSIDE_MELODIES;

  const [selectedAlbumTrackId, setSelectedAlbumTrackId] = useState<string>(safeAlbumTracks[0].id);
  const [selectedVideo, setSelectedVideo] = useState<OfficialVideo>(OFFICIAL_VIDEOS[0]);
  const [catalogTab, setCatalogTab] = useState<CatalogTab>('singles');
  const [testimonialIdx, setTestimonialIdx] = useState(0);

  const displayedAlbumTrack =
    safeAlbumTracks.find((t) => t.id === activeTrackId) ||
    safeAlbumTracks.find((t) => t.id === selectedAlbumTrackId) ||
    safeAlbumTracks[0];

  const isAlbumTrackPlaying = isPlaying && activeTrackId === displayedAlbumTrack.id;
  const activeTestimonial = TESTIMONIALS[testimonialIdx];

  const handleTrackRowClick = (track: AudioTrack) => {
    setSelectedAlbumTrackId(track.id);
    onSelectTrack(track, true);
  };

  const handlePrevTestimonial = () => {
    setTestimonialIdx((prev) => (prev === 0 ? TESTIMONIALS.length - 1 : prev - 1));
  };

  const handleNextTestimonial = () => {
    setTestimonialIdx((prev) => (prev + 1) % TESTIMONIALS.length);
  };

  return (
    <div className="bg-[#F1F1F1] text-[#0E0D15] overflow-hidden">
      {/* Section 7: Official Videos & Live Stage Showcase */}
      <section
        id="videos"
        className="max-w-[1260px] mx-auto px-5 sm:px-8 pt-24 sm:pt-32 pb-16 sm:pb-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left video selector & editorial intro */}
          <div className="lg:col-span-5 flex flex-col justify-between gap-6">
            <div>
              <p className="text-[12px] font-display font-medium uppercase tracking-[0.15em] text-[#6E6D7A]">
                Visuals &amp; Live Stage
              </p>
              <h2 className="mt-2 font-display text-[34px] sm:text-[42px] leading-[1.1] font-medium tracking-[-0.025em] text-[#0E0D15]">
                Official Videos
              </h2>
              <p className="mt-3 text-[15px] leading-[1.65] text-[#454450]">
                From the 1.6M+ view breakthrough <em>Usatye</em> to the sun-warmed{' '}
                <em>Summer Time</em> visuals and Shamva Festival headline stage.
              </p>
            </div>

            <div className="space-y-3" role="list" aria-label="Official videos list">
              {OFFICIAL_VIDEOS.map((vid) => {
                const active = selectedVideo.id === vid.id;
                return (
                  <div key={vid.id} role="listitem">
                    <button
                      type="button"
                      onClick={() => setSelectedVideo(vid)}
                      className={`w-full p-3 rounded-[5px] border text-left flex items-center gap-3.5 transition-colors cursor-pointer ${
                        active
                          ? 'bg-white border-[#0E0D15] shadow-sm'
                          : 'bg-white/60 border-black/[0.08] hover:bg-white'
                      }`}
                    >
                      <img
                        src={vid.thumbnail}
                        alt={vid.title}
                        referrerPolicy="no-referrer"
                        className="w-20 h-12 object-cover rounded-[3px] shrink-0 bg-[#1A1925]"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-[15px] font-medium text-[#0E0D15] truncate">
                          {vid.subtitle}
                        </p>
                        <p className="text-[12px] text-[#6E6D7A] truncate mt-0.5">{vid.meta}</p>
                      </div>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right featured video card */}
          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() => onOpenVideo(selectedVideo)}
              aria-label={`Play featured video: ${selectedVideo.title}`}
              className="group relative block w-full aspect-[16/9] overflow-hidden bg-[#14131D] text-left cursor-pointer shadow-xl shadow-black/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#FF785A]"
            >
              <img
                src={selectedVideo.thumbnail}
                alt={`${selectedVideo.title} thumbnail`}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
              <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-display text-[19px] sm:text-[22px] font-medium text-white">
                    {selectedVideo.title}
                  </p>
                  <p className="mt-1 text-[13px] text-white/80">{selectedVideo.meta}</p>
                </div>
                <span className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#0E0D15]/90 group-hover:bg-[#FF785A] text-white font-display text-[13px] font-medium rounded-[5px] transition-colors duration-150 shrink-0">
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Watch Video
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Road-Side Melodies Acoustic Video Series Strip */}
        <div className="mt-16 sm:mt-20 pt-8 border-t border-[#0E0D15]/80">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
            <div>
              <p className="text-[12px] font-display font-medium uppercase tracking-[0.15em] text-[#FF785A]">
                Unplugged Acoustic Series · Episodes 01–03
              </p>
              <h3 className="mt-1 font-display text-[24px] sm:text-[28px] font-medium tracking-[-0.02em] text-[#0E0D15]">
                Road-Side Melodies
              </h3>
            </div>
            <span className="text-[13px] font-medium text-[#6E6D7A] whitespace-nowrap">
              Raw roadside vocal takes · Click any episode to preview
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {safeRoadsideTracks.map((ep) => {
              const epPlaying = isPlaying && activeTrackId === ep.id;
              return (
                <div
                  key={ep.id}
                  className="bg-white border border-black/[0.08] p-5 flex flex-col justify-between gap-4 shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[11px] font-medium uppercase tracking-wider text-[#FF785A]">
                        {ep.releaseDate} · Acoustic
                      </span>
                      <span className="font-mono-tabular text-[12px] text-[#757482]">
                        {formatTrackDurationCompact(ep.durationSec)}
                      </span>
                    </div>
                    <h4 className="mt-2 font-display text-[18px] font-medium text-[#0E0D15]">
                      {ep.title}
                    </h4>
                    <p className="mt-1.5 text-[13px] leading-[1.55] text-[#5B5A66]">{ep.subtitle}</p>
                  </div>
                  <div className="flex items-center justify-between gap-3 pt-2 border-t border-black/[0.06]">
                    <button
                      type="button"
                      onClick={() => onTogglePlay(ep)}
                      aria-label={`${epPlaying ? 'Pause' : 'Play'} ${ep.title}`}
                      className="inline-flex items-center gap-2 px-3.5 py-2 bg-[#0E0D15] hover:bg-[#FF785A] text-white font-display text-[12px] font-medium rounded-[4px] transition-colors cursor-pointer"
                    >
                      {epPlaying ? (
                        <>
                          <Pause className="w-3.5 h-3.5 fill-current" />
                          Pause Session
                        </>
                      ) : (
                        <>
                          <Play className="w-3.5 h-3.5 fill-current" />
                          Play Session
                        </>
                      )}
                    </button>
                    <a
                      href={ep.spotifyUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[12px] font-medium text-[#0E0D15] hover:text-[#FF785A] inline-flex items-center gap-1"
                    >
                      YouTube <ArrowUpRight className="w-3.5 h-3.5" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Section 8: 2026 CATALOG Marquee & Interactive Discography Player */}
      <section id="album" className="pb-24 sm:pb-32">
        <div className="py-6 sm:py-10 overflow-hidden select-none border-y border-black/[0.08]">
          <div className="animate-marquee-medium items-center gap-12">
            {Array.from({ length: 8 }).map((_, idx) => (
              <span
                key={idx}
                className="font-display text-[56px] sm:text-[86px] lg:text-[112px] leading-none font-medium tracking-[-0.04em] text-[#0E0D15] whitespace-nowrap flex items-center gap-12 pr-12"
              >
                <span>2026 CATALOG</span>
                <span aria-hidden="true" className="text-[#FF785A] text-[36px]">
                  ●
                </span>
              </span>
            ))}
          </div>
        </div>

        <div className="max-w-[1260px] mx-auto px-5 sm:px-8 pt-16 sm:pt-24">
          {/* Discography View Tabs matching ksgdidon.com */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-10">
            <div
              role="tablist"
              aria-label="Discography views"
              className="inline-flex items-center gap-1 p-1 bg-black/[0.06] rounded-[6px]"
            >
              {(
                [
                  { id: 'singles', label: `2026 Singles (${safeAlbumTracks.length})` },
                  { id: 'archive', label: 'Essentials & EPs' },
                  { id: 'credits', label: 'Producer Credits' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={catalogTab === tab.id}
                  onClick={() => setCatalogTab(tab.id)}
                  className={`px-4 py-2 text-[13px] font-display font-medium rounded-[5px] transition-colors whitespace-nowrap cursor-pointer ${
                    catalogTab === tab.id
                      ? 'bg-white text-[#0E0D15] shadow-sm'
                      : 'text-[#5B5A66] hover:text-[#0E0D15]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-4 text-[13px] font-medium text-[#0E0D15]">
              <a
                href={ARTIST_INFO.socials.spotify}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FF785A] transition-colors inline-flex items-center gap-1"
              >
                Spotify <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={ARTIST_INFO.socials.appleMusic}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FF785A] transition-colors inline-flex items-center gap-1"
              >
                Apple Music <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={ARTIST_INFO.socials.audiomack}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FF785A] transition-colors inline-flex items-center gap-1"
              >
                Audiomack <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
              <a
                href={ARTIST_INFO.socials.boomplay}
                target="_blank"
                rel="noreferrer"
                className="hover:text-[#FF785A] transition-colors inline-flex items-center gap-1"
              >
                Boomplay <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
            {/* Left: Dynamic Square Cover Artwork */}
            <div className="lg:col-span-6">
              <div className="relative aspect-square w-full overflow-hidden bg-[#0A141E] shadow-2xl shadow-black/15">
                <img
                  src={displayedAlbumTrack.coverImage}
                  alt={`${displayedAlbumTrack.title} cover artwork by KSG Di Don`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                {isAlbumTrackPlaying && (
                  <div className="absolute bottom-4 left-4 bg-[#0E0D15]/90 text-white px-3.5 py-2 rounded-[4px] flex items-center gap-2 text-[12px] font-medium">
                    <Disc3 className="w-4 h-4 text-[#FF785A] animate-spin" />
                    <span>Now Spinning · {displayedAlbumTrack.title}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Right: Now Playing Card + Active Tab Content */}
            <div className="lg:col-span-6 flex flex-col gap-6">
              {/* White Now Playing Card */}
              <div
                data-testid="album-now-playing"
                className="bg-white p-7 sm:p-9 border border-black/[0.05] shadow-[0_8px_30px_rgba(14,13,21,0.04)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[13px] font-medium text-[#757482]">
                      {displayedAlbumTrack.artist}
                    </p>
                    <h3 className="mt-1.5 mb-5 font-display text-[26px] sm:text-[32px] font-medium text-[#0E0D15] tracking-[-0.02em]">
                      {displayedAlbumTrack.title}
                    </h3>
                  </div>
                  <a
                    href={displayedAlbumTrack.spotifyUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-[12px] font-medium text-[#0E0D15] hover:text-[#FF785A] inline-flex items-center gap-1 whitespace-nowrap shrink-0 mt-1"
                  >
                    Spotify <ArrowUpRight className="w-3.5 h-3.5" />
                  </a>
                </div>
                <AudioPlayerBar
                  track={displayedAlbumTrack}
                  isPlaying={isAlbumTrackPlaying}
                  currentTime={trackTimes[displayedAlbumTrack.id] || 0}
                  volume={volume}
                  isMuted={isMuted}
                  onTogglePlay={onTogglePlay}
                  onSeek={onSeek}
                  onVolumeChange={onVolumeChange}
                  onToggleMute={onToggleMute}
                />
              </div>

              {/* Tab Panel 1: 2026 Singles Tracklist */}
              {catalogTab === 'singles' && (
                <div
                  role="list"
                  aria-label="KSG Di Don 2026 singles tracklist"
                  className="divide-y divide-black/[0.09] px-1"
                >
                  {safeAlbumTracks.map((track, idx) => {
                    const isSelected = displayedAlbumTrack.id === track.id;
                    const isTrackCurrentlyPlaying = isPlaying && activeTrackId === track.id;

                    return (
                      <div key={track.id} role="listitem">
                        <button
                          type="button"
                          onClick={() => handleTrackRowClick(track)}
                          aria-pressed={isSelected}
                          className={`w-full py-3.5 px-2 flex items-center justify-between gap-4 text-left transition-colors cursor-pointer rounded-[4px] hover:bg-black/[0.03] focus-visible:outline-2 focus-visible:outline-[#FF785A] ${
                            isSelected ? 'text-[#757482]' : 'text-[#0E0D15]'
                          }`}
                        >
                          <span className="flex items-center gap-3 font-display text-[17px] font-medium min-w-0">
                            <span className="tabular-nums w-5 text-[#8C8B96] shrink-0">
                              {idx + 1}.
                            </span>
                            <span
                              className={`truncate ${
                                isTrackCurrentlyPlaying ? 'text-[#FF785A]' : ''
                              }`}
                            >
                              {track.title}
                            </span>
                            {isTrackCurrentlyPlaying && (
                              <span className="text-[11px] font-sans font-medium uppercase tracking-wider text-[#FF785A] shrink-0">
                                Playing
                              </span>
                            )}
                          </span>
                          <span className="flex items-center gap-4 shrink-0">
                            <span className="hidden sm:inline text-[12px] text-[#757482]">
                              {track.releaseDate}
                            </span>
                            <span className="font-mono-tabular text-[13px] text-[#757482]">
                              {formatTrackDurationCompact(track.durationSec)}
                            </span>
                          </span>
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Tab Panel 2: EPs & Breakthroughs (2023-2025) */}
              {catalogTab === 'archive' && (
                <div className="divide-y divide-black/[0.09] bg-white px-6 py-2 border border-black/[0.05]">
                  {ARCHIVE_EPS.map((item) => (
                    <div key={item.title} className="py-5 flex items-start justify-between gap-4">
                      <div>
                        <p className="font-mono-tabular text-[12px] text-[#FF785A] font-medium">
                          {item.year}
                        </p>
                        <h4 className="mt-1 font-display text-[18px] font-medium text-[#0E0D15]">
                          {item.title}
                        </h4>
                        <p className="mt-1 text-[13px] text-[#5B5A66]">{item.meta}</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Tab Panel 3: Producer Credits */}
              {catalogTab === 'credits' && (
                <div className="divide-y divide-black/[0.09] bg-white px-6 py-2 border border-black/[0.05]">
                  {PRODUCER_CREDITS.map((credit) => (
                    <div key={credit.artist} className="py-5">
                      <div className="flex items-baseline justify-between gap-3">
                        <h4 className="font-display text-[18px] font-medium text-[#0E0D15]">
                          {credit.artist}
                        </h4>
                        <span className="text-[12px] font-medium text-[#FF785A] whitespace-nowrap">
                          {credit.role}
                        </span>
                      </div>
                      <p className="mt-1 text-[14px] text-[#5B5A66]">{credit.work}</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="pt-3 flex flex-wrap items-center justify-between gap-4 border-t border-black/[0.08]">
                <span className="inline-flex items-center gap-2 text-[13px] text-[#5B5A66]">
                  <Radio className="w-4 h-4 text-[#FF785A]" />
                  Discography (2023–2026) · KSG Di Don / KSG The Projuicer
                </span>
                <button
                  type="button"
                  onClick={() => handleTrackRowClick(safeAlbumTracks[0])}
                  className="text-[13px] font-medium text-[#0E0D15] hover:text-[#FF785A] transition-colors cursor-pointer"
                >
                  Play {safeAlbumTracks[0].title}
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 9: Studio & Collaborator Testimonials */}
      <section className="max-w-[960px] mx-auto px-5 sm:px-8 pb-24 sm:pb-32 pt-4 text-center">
        <blockquote className="font-display text-[26px] sm:text-[34px] lg:text-[38px] leading-[1.28] font-medium tracking-[-0.025em] text-[#0E0D15] [text-wrap:balance]">
          “{activeTestimonial.quote}”
        </blockquote>
        <div className="mt-8">
          <p className="font-display text-[17px] font-semibold text-[#0E0D15]">
            {activeTestimonial.author}
          </p>
          <p className="mt-1 text-[14px] text-[#6E6D7A]">
            {activeTestimonial.role} · {activeTestimonial.location}
          </p>
        </div>

        <div className="mt-8 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={handlePrevTestimonial}
            aria-label="Previous testimonial"
            className="w-11 h-11 rounded-full border border-black/15 bg-white hover:bg-[#0E0D15] hover:text-white hover:border-[#0E0D15] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="font-mono-tabular text-[12px] text-[#6E6D7A] px-2">
            0{testimonialIdx + 1} / 0{TESTIMONIALS.length}
          </span>
          <button
            type="button"
            onClick={handleNextTestimonial}
            aria-label="Next testimonial"
            className="w-11 h-11 rounded-full border border-black/15 bg-white hover:bg-[#0E0D15] hover:text-white hover:border-[#0E0D15] inline-flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </section>
    </div>
  );
}
