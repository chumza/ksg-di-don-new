import { ArrowUpRight, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import type { AudioTrack } from '../data/artistData';
import { formatAudioTime } from '../utils/storeLogic';

interface AudioPlayerBarProps {
  track: AudioTrack;
  isPlaying: boolean;
  currentTime: number;
  volume: number;
  isMuted: boolean;
  onTogglePlay: (track: AudioTrack) => void;
  onSeek: (track: AudioTrack, time: number) => void;
  onVolumeChange: (vol: number) => void;
  onToggleMute: () => void;
}

export function AudioPlayerBar({
  track,
  isPlaying,
  currentTime,
  volume,
  isMuted,
  onTogglePlay,
  onSeek,
  onVolumeChange,
  onToggleMute,
}: AudioPlayerBarProps) {
  const progressPct =
    track.durationSec > 0 ? Math.min(100, (currentTime / track.durationSec) * 100) : 0;
  const effectiveVolPct = isMuted ? 0 : Math.round(volume * 100);

  return (
    <div
      data-testid={`player-bar-${track.id}`}
      data-playing={isPlaying ? 'true' : 'false'}
      className="w-full bg-[#0E0D15] text-white px-4 sm:px-5 h-12 flex items-center gap-3.5 sm:gap-4 rounded-[2px]"
    >
      <button
        type="button"
        onClick={() => onTogglePlay(track)}
        aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
        className="w-8 h-8 inline-flex items-center justify-center text-white hover:text-[#FF785A] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#FF785A]"
      >
        {isPlaying ? (
          <Pause className="w-4 h-4 fill-current" />
        ) : (
          <Play className="w-4 h-4 fill-current ml-0.5" />
        )}
      </button>

      <span className="font-mono-tabular text-[11px] sm:text-[12px] text-white/85 shrink-0 w-10 text-right">
        {formatAudioTime(currentTime)}
      </span>

      {/* Interactive Progress Scrubber */}
      <div className="relative flex-1 flex items-center">
        <input
          type="range"
          min={0}
          max={track.durationSec}
          step={1}
          value={Math.floor(currentTime)}
          aria-label={`Seek ${track.title}`}
          onChange={(e) => onSeek(track, Number(e.target.value))}
          style={{
            background: `linear-gradient(to right, #FF785A 0%, #FF785A ${progressPct}%, #353342 ${progressPct}%, #353342 100%)`,
          }}
          className="muzica-range w-full h-1 rounded-full"
        />
      </div>

      <span className="font-mono-tabular text-[11px] sm:text-[12px] text-white/75 shrink-0 w-10">
        {formatAudioTime(track.durationSec)}
      </span>

      {/* Volume Control */}
      <div className="hidden sm:flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={isMuted ? `Unmute ${track.title}` : `Mute ${track.title}`}
          className="w-7 h-7 inline-flex items-center justify-center text-white/90 hover:text-[#FF785A] transition-colors cursor-pointer"
        >
          {isMuted || volume === 0 ? (
            <VolumeX className="w-4 h-4" />
          ) : (
            <Volume2 className="w-4 h-4" />
          )}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.05}
          value={isMuted ? 0 : volume}
          aria-label={`Volume for ${track.title}`}
          onChange={(e) => onVolumeChange(Number(e.target.value))}
          style={{
            background: `linear-gradient(to right, #FF785A 0%, #FF785A ${effectiveVolPct}%, #353342 ${effectiveVolPct}%, #353342 100%)`,
          }}
          className="muzica-range w-14 h-1 rounded-full"
        />
      </div>
    </div>
  );
}

interface FeaturedSingleCardProps extends AudioPlayerBarProps {}

export function FeaturedSingleCard(props: FeaturedSingleCardProps) {
  const { track, isPlaying, onTogglePlay } = props;

  return (
    <article className="bg-white grid grid-cols-1 md:grid-cols-12 items-stretch overflow-hidden border border-black/[0.05] shadow-[0_8px_30px_rgba(14,13,21,0.04)]">
      {/* Left cover artwork */}
      <div className="md:col-span-4 relative aspect-[4/3] md:aspect-auto md:min-h-[260px] bg-[#16151E] overflow-hidden group">
        <img
          src={track.coverImage}
          alt={`${track.title} official cover artwork by KSG Di Don`}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover transition-transform duration-500 ${
            isPlaying ? 'scale-105' : 'group-hover:scale-105'
          }`}
        />
        <button
          type="button"
          onClick={() => onTogglePlay(track)}
          aria-label={isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          className="absolute inset-0 bg-black/0 hover:bg-black/25 transition-colors flex items-center justify-center cursor-pointer"
        >
          <span
            className={`w-12 h-12 rounded-full bg-[#0E0D15]/85 text-white flex items-center justify-center transition-all duration-200 ${
              isPlaying ? 'opacity-100 scale-100' : 'opacity-0 group-hover:opacity-100 scale-90'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </span>
        </button>
      </div>

      {/* Right metadata & embedded dark audio bar */}
      <div className="md:col-span-8 p-6 sm:p-10 lg:px-14 flex flex-col justify-center gap-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-[13px] font-medium text-[#757482] tracking-wide">
              <span>{track.releaseDate}</span>{' '}
              <span aria-hidden="true" className="mx-1">
                ·
              </span>{' '}
              <span>{track.artist}</span>
            </p>
            <h3 className="mt-1.5 font-display text-[24px] sm:text-[28px] font-medium text-[#0E0D15] tracking-[-0.02em]">
              {track.title}
            </h3>
            <p className="mt-1.5 text-[14px] text-[#5B5A66] max-w-xl">{track.subtitle}</p>
          </div>
          <a
            href={track.spotifyUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#0E0D15] hover:text-[#FF785A] transition-colors whitespace-nowrap shrink-0"
          >
            Listen on Spotify
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
        <AudioPlayerBar {...props} />
      </div>
    </article>
  );
}
