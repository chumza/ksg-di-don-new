import { useEffect, useState, type FormEvent } from 'react';
import { Trash2, X } from 'lucide-react';
import { ASSETS, type ArticleComment } from '../../data/artistData';
import {
  validateArticleInput,
  validateMerchInput,
  validateShowInput,
  validateTrackInput,
  type ManagedArticle,
  type ManagedMerchItem,
  type ManagedShow,
  type ManagedTrack,
  type ShowStatus,
  type TrackCategory,
} from '../../utils/adminLogic';
import { deleteArticleComment, fetchArticleComments } from '../../lib/cmsService';

const IMAGE_PRESETS = [
  { label: 'Chitekete', url: ASSETS.chiteketeCover },
  { label: 'Summer Time', url: ASSETS.summerTimeCover },
  { label: 'Pedyo Neni', url: ASSETS.pedyoNeniCover },
  { label: 'Don Nation Flat', url: ASSETS.donNationFlat },
  { label: 'Don Nation Model', url: ASSETS.donNationModel },
  { label: 'Versatile Flat', url: ASSETS.versatileFlat },
  { label: 'Versatile Crew', url: ASSETS.versatileGroup },
  { label: 'Shamva Live', url: ASSETS.ytShamva },
  { label: 'Usatye Visual', url: ASSETS.ytUsatye },
  { label: 'Crowd Red', url: ASSETS.concertRedCrowd },
];

const inputClass =
  'w-full px-3.5 py-2.5 bg-[#0E0D15] border border-white/12 rounded-[5px] text-[14px] text-white placeholder:text-white/35 focus:outline-none focus:border-[#FF785A]';
const labelClass = 'block text-[12px] font-medium text-[#BDBCC6] mb-1.5';

/* ==================== TRACK EDITOR MODAL ==================== */

interface TrackEditorModalProps {
  initial: ManagedTrack | null;
  defaultOrderIndex: number;
  onClose: () => void;
  onSave: (track: Omit<ManagedTrack, 'id'> & { id?: string }) => Promise<void>;
}

export function TrackEditorModal({
  initial,
  defaultOrderIndex,
  onClose,
  onSave,
}: TrackEditorModalProps) {
  const [title, setTitle] = useState(initial?.title || '');
  const [artist, setArtist] = useState(initial?.artist || 'KSG Di Don · Prod. KSG The Projuicer');
  const [subtitle, setSubtitle] = useState(initial?.subtitle || '');
  const [releaseDate, setReleaseDate] = useState(initial?.releaseDate || 'Dec 2026');
  const [durationSec, setDurationSec] = useState(String(initial?.durationSec ?? 204));
  const [bpm, setBpm] = useState(String(initial?.bpm ?? 102));
  const [rootFreq, setRootFreq] = useState(String(initial?.rootFreq ?? 65.41));
  const [mood, setMood] = useState<ManagedTrack['mood']>(initial?.mood || 'velvet');
  const [category, setCategory] = useState<TrackCategory>(initial?.category || 'single');
  const [featured, setFeatured] = useState(initial?.featured ?? true);
  const [orderIndex, setOrderIndex] = useState(String(initial?.orderIndex ?? defaultOrderIndex));
  const [coverImage, setCoverImage] = useState(initial?.coverImage || ASSETS.chiteketeCover);
  const [spotifyUrl, setSpotifyUrl] = useState(
    initial?.spotifyUrl || 'https://open.spotify.com/'
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const parsedDuration = Number(durationSec);
    const parsedBpm = Number(bpm);
    const validation = validateTrackInput({
      title,
      artist,
      subtitle,
      releaseDate,
      durationSec: parsedDuration,
      coverImage,
      spotifyUrl,
      bpm: parsedBpm,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await onSave({
        id: initial?.id,
        title,
        artist,
        subtitle,
        releaseDate,
        durationSec: parsedDuration,
        bpm: parsedBpm,
        rootFreq: Number(rootFreq) || 65.41,
        mood,
        category,
        featured,
        orderIndex: Number(orderIndex) || 0,
        coverImage,
        spotifyUrl,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="track-editor-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-[#151420] border border-white/12 rounded-[8px] my-auto overflow-hidden">
        <div className="px-6 py-4 bg-[#1B1929] border-b border-white/10 flex items-center justify-between">
          <h2 id="track-editor-title" className="font-display text-[18px] font-medium text-white">
            {initial ? `Edit Track · ${initial.title}` : 'Add New Release or Session'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close track editor"
            className="w-8 h-8 rounded-[5px] hover:bg-white/10 inline-flex items-center justify-center text-[#BDBCC6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="tr-title" className={labelClass}>
                Track Title
              </label>
              <input
                id="tr-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Chitekete"
                className={inputClass}
              />
              {errors.title && <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.title}</p>}
            </div>
            <div>
              <label htmlFor="tr-artist" className={labelClass}>
                Artist &amp; Production Credits
              </label>
              <input
                id="tr-artist"
                value={artist}
                onChange={(e) => setArtist(e.target.value)}
                className={inputClass}
              />
              {errors.artist && <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.artist}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="tr-subtitle" className={labelClass}>
              Liner Note / Short Description
            </label>
            <input
              id="tr-subtitle"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="Written, mixed, and mastered in Cape Town."
              className={inputClass}
            />
            {errors.subtitle && <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.subtitle}</p>}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label htmlFor="tr-date" className={labelClass}>
                Release Label
              </label>
              <input
                id="tr-date"
                value={releaseDate}
                onChange={(e) => setReleaseDate(e.target.value)}
                placeholder="Nov 2026"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="tr-dur" className={labelClass}>
                Duration (sec)
              </label>
              <input
                id="tr-dur"
                type="number"
                value={durationSec}
                onChange={(e) => setDurationSec(e.target.value)}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
            <div>
              <label htmlFor="tr-bpm" className={labelClass}>
                BPM
              </label>
              <input
                id="tr-bpm"
                type="number"
                value={bpm}
                onChange={(e) => setBpm(e.target.value)}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
            <div>
              <label htmlFor="tr-order" className={labelClass}>
                Sort Order
              </label>
              <input
                id="tr-order"
                type="number"
                value={orderIndex}
                onChange={(e) => setOrderIndex(e.target.value)}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="tr-cat" className={labelClass}>
                Section Category
              </label>
              <select
                id="tr-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value as TrackCategory)}
                className={inputClass}
              >
                <option value="single">2026 Single</option>
                <option value="catalog">2026 Catalog</option>
                <option value="roadside">Road-Side Melodies</option>
              </select>
            </div>
            <div>
              <label htmlFor="tr-mood" className={labelClass}>
                Audio Preview Groove
              </label>
              <select
                id="tr-mood"
                value={mood}
                onChange={(e) => setMood(e.target.value as ManagedTrack['mood'])}
                className={inputClass}
              >
                <option value="velvet">Velvet Afro-Pop</option>
                <option value="anthem">Festival Anthem</option>
                <option value="chill">Acoustic / Chill</option>
                <option value="boom-bap">Percussive Groove</option>
                <option value="trap">Up-Tempo Bounce</option>
              </select>
            </div>
            <div>
              <label htmlFor="tr-freq" className={labelClass}>
                Root Pitch (Hz)
              </label>
              <input
                id="tr-freq"
                type="number"
                step="0.01"
                value={rootFreq}
                onChange={(e) => setRootFreq(e.target.value)}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="tr-cover" className={labelClass}>
              Cover Artwork URL or Local Asset Path
            </label>
            <input
              id="tr-cover"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              className={inputClass}
            />
            <div className="mt-2 flex flex-wrap gap-1.5">
              {IMAGE_PRESETS.slice(0, 5).map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCoverImage(preset.url)}
                  className="px-2.5 py-1 text-[11px] bg-white/[0.06] hover:bg-white/[0.12] rounded-[4px] text-[#BDBCC6] cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="tr-url" className={labelClass}>
              Spotify / YouTube Streaming URL
            </label>
            <input
              id="tr-url"
              value={spotifyUrl}
              onChange={(e) => setSpotifyUrl(e.target.value)}
              className={inputClass}
            />
          </div>

          <label className="flex items-center gap-2.5 text-[13px] text-white cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={featured}
              onChange={(e) => setFeatured(e.target.checked)}
              className="w-4 h-4 accent-[#FF785A]"
            />
            Pin to top Featured Singles cards on public homepage
          </label>

          <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-white/[0.07] hover:bg-white/[0.12] text-white text-[13px] font-medium rounded-[5px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#FF785A] hover:bg-[#ff6442] disabled:opacity-60 text-white font-display text-[13px] font-medium rounded-[5px] cursor-pointer"
            >
              {saving ? 'Saving...' : initial ? 'Save Changes' : 'Create Track'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ==================== SHOW EDITOR MODAL ==================== */

interface ShowEditorModalProps {
  initial: ManagedShow | null;
  defaultOrderIndex: number;
  onClose: () => void;
  onSave: (show: Omit<ManagedShow, 'id'> & { id?: string }) => Promise<void>;
}

export function ShowEditorModal({
  initial,
  defaultOrderIndex,
  onClose,
  onSave,
}: ShowEditorModalProps) {
  const [day, setDay] = useState(initial?.day || '22');
  const [monthYear, setMonthYear] = useState(initial?.monthYear || 'March, 2027');
  const [title, setTitle] = useState(initial?.title || '');
  const [venue, setVenue] = useState(initial?.venue || '');
  const [time, setTime] = useState(initial?.time || 'Doors 19:00');
  const [status, setStatus] = useState<ShowStatus>(initial?.status || 'On Sale');
  const [ctaLabel, setCtaLabel] = useState(initial?.ctaLabel || 'Get Tickets');
  const [basePrice, setBasePrice] = useState(String(initial?.basePrice ?? 30));
  const [availableSeats, setAvailableSeats] = useState(String(initial?.availableSeats ?? 80));
  const [orderIndex, setOrderIndex] = useState(String(initial?.orderIndex ?? defaultOrderIndex));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateShowInput({
      day,
      monthYear,
      title,
      venue,
      time,
      basePrice: Number(basePrice),
      availableSeats: Number(availableSeats),
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await onSave({
        id: initial?.id,
        day,
        monthYear,
        title,
        venue,
        time,
        status,
        ctaLabel,
        basePrice: Number(basePrice),
        availableSeats: Number(availableSeats),
        orderIndex: Number(orderIndex) || 0,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="show-editor-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl bg-[#151420] border border-white/12 rounded-[8px] my-auto overflow-hidden">
        <div className="px-6 py-4 bg-[#1B1929] border-b border-white/10 flex items-center justify-between">
          <h2 id="show-editor-title" className="font-display text-[18px] font-medium text-white">
            {initial ? `Edit Show · ${initial.title}` : 'Add Upcoming Live Show'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close show editor"
            className="w-8 h-8 rounded-[5px] hover:bg-white/10 inline-flex items-center justify-center text-[#BDBCC6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="sh-day" className={labelClass}>
                Day
              </label>
              <input
                id="sh-day"
                value={day}
                onChange={(e) => setDay(e.target.value)}
                placeholder="19"
                className={`${inputClass} font-mono-tabular`}
              />
              {errors.day && <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.day}</p>}
            </div>
            <div className="col-span-2">
              <label htmlFor="sh-month" className={labelClass}>
                Month &amp; Year
              </label>
              <input
                id="sh-month"
                value={monthYear}
                onChange={(e) => setMonthYear(e.target.value)}
                placeholder="December, 2026"
                className={inputClass}
              />
              {errors.monthYear && (
                <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.monthYear}</p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="sh-title" className={labelClass}>
              Show Headline
            </label>
            <input
              id="sh-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Bulawayo Afrosounds Live"
              className={inputClass}
            />
            {errors.title && <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="sh-venue" className={labelClass}>
              Venue &amp; City
            </label>
            <input
              id="sh-venue"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="Harare Gardens · Harare, Zimbabwe"
              className={inputClass}
            />
            {errors.venue && <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.venue}</p>}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="sh-time" className={labelClass}>
                Doors Time
              </label>
              <input
                id="sh-time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="sh-status" className={labelClass}>
                Availability
              </label>
              <select
                id="sh-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as ShowStatus)}
                className={inputClass}
              >
                <option value="On Sale">On Sale</option>
                <option value="Early Bird">Early Bird</option>
                <option value="VIP Only">VIP Only</option>
                <option value="Sold Out">Sold Out</option>
              </select>
            </div>
            <div>
              <label htmlFor="sh-cta" className={labelClass}>
                Button Label
              </label>
              <input
                id="sh-cta"
                value={ctaLabel}
                onChange={(e) => setCtaLabel(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label htmlFor="sh-price" className={labelClass}>
                Base Price ($)
              </label>
              <input
                id="sh-price"
                type="number"
                value={basePrice}
                onChange={(e) => setBasePrice(e.target.value)}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
            <div>
              <label htmlFor="sh-seats" className={labelClass}>
                Seat Capacity
              </label>
              <input
                id="sh-seats"
                type="number"
                value={availableSeats}
                onChange={(e) => setAvailableSeats(e.target.value)}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
            <div>
              <label htmlFor="sh-order" className={labelClass}>
                Sort Order
              </label>
              <input
                id="sh-order"
                type="number"
                value={orderIndex}
                onChange={(e) => setOrderIndex(e.target.value)}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-white/[0.07] hover:bg-white/[0.12] text-white text-[13px] font-medium rounded-[5px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#FF785A] hover:bg-[#ff6442] disabled:opacity-60 text-white font-display text-[13px] font-medium rounded-[5px] cursor-pointer"
            >
              {saving ? 'Saving...' : initial ? 'Save Changes' : 'Publish Show'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ==================== MERCH EDITOR MODAL ==================== */

interface MerchEditorModalProps {
  initial: ManagedMerchItem | null;
  onClose: () => void;
  onSave: (item: Omit<ManagedMerchItem, 'id'> & { id?: string }) => Promise<void>;
}

export function MerchEditorModal({ initial, onClose, onSave }: MerchEditorModalProps) {
  const [name, setName] = useState(initial?.name || '');
  const [price, setPrice] = useState(String(initial?.price ?? 55));
  const [stockCount, setStockCount] = useState(String(initial?.stockCount ?? 35));
  const [description, setDescription] = useState(initial?.description || '');
  const [active, setActive] = useState(initial?.active ?? true);
  const [primaryImage, setPrimaryImage] = useState(initial?.primaryImage || ASSETS.donNationFlat);
  const [primaryLabel, setPrimaryLabel] = useState(initial?.primaryLabel || 'Flat-Lay');
  const [secondaryImage, setSecondaryImage] = useState(
    initial?.secondaryImage || ASSETS.donNationModel
  );
  const [secondaryLabel, setSecondaryLabel] = useState(initial?.secondaryLabel || 'On-Model Fit');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateMerchInput({
      name,
      price: Number(price),
      description,
      stockCount: Number(stockCount),
      primaryImage,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await onSave({
        id: initial?.id,
        name,
        price: Number(price),
        stockCount: Number(stockCount),
        description,
        active,
        primaryImage,
        primaryLabel,
        primaryAlt: `${name} ${primaryLabel}`,
        secondaryImage: secondaryImage || primaryImage,
        secondaryLabel: secondaryLabel || 'Detail',
        secondaryAlt: `${name} ${secondaryLabel}`,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="merch-editor-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-xl bg-[#151420] border border-white/12 rounded-[8px] my-auto overflow-hidden">
        <div className="px-6 py-4 bg-[#1B1929] border-b border-white/10 flex items-center justify-between">
          <h2 id="merch-editor-title" className="font-display text-[18px] font-medium text-white">
            {initial ? `Edit Merch · ${initial.name}` : 'Add Studio Capsule Piece'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close merch editor"
            className="w-8 h-8 rounded-[5px] hover:bg-white/10 inline-flex items-center justify-center text-[#BDBCC6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label htmlFor="m-name" className={labelClass}>
              Product Name
            </label>
            <input
              id="m-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Don Nation Heavyweight Hoodie"
              className={inputClass}
            />
            {errors.name && <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.name}</p>}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="m-price" className={labelClass}>
                Price (USD)
              </label>
              <input
                id="m-price"
                type="number"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={`${inputClass} font-mono-tabular`}
              />
              {errors.price && <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.price}</p>}
            </div>
            <div>
              <label htmlFor="m-stock" className={labelClass}>
                Stock Count
              </label>
              <input
                id="m-stock"
                type="number"
                value={stockCount}
                onChange={(e) => setStockCount(e.target.value)}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="m-desc" className={labelClass}>
              Product Description
            </label>
            <textarea
              id="m-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={inputClass}
            />
            {errors.description && (
              <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.description}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="m-img1" className={labelClass}>
                Primary Image URL
              </label>
              <input
                id="m-img1"
                value={primaryImage}
                onChange={(e) => setPrimaryImage(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="m-lbl1" className={labelClass}>
                Primary View Label
              </label>
              <input
                id="m-lbl1"
                value={primaryLabel}
                onChange={(e) => setPrimaryLabel(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="m-img2" className={labelClass}>
                Secondary Lookbook Image URL
              </label>
              <input
                id="m-img2"
                value={secondaryImage}
                onChange={(e) => setSecondaryImage(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="m-lbl2" className={labelClass}>
                Secondary View Label
              </label>
              <input
                id="m-lbl2"
                value={secondaryLabel}
                onChange={(e) => setSecondaryLabel(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {IMAGE_PRESETS.slice(3, 7).map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setPrimaryImage(preset.url)}
                className="px-2.5 py-1 text-[11px] bg-white/[0.06] hover:bg-white/[0.12] rounded-[4px] text-[#BDBCC6] cursor-pointer"
              >
                Use {preset.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2.5 text-[13px] text-white cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="w-4 h-4 accent-[#FF785A]"
            />
            Visible in public 2026 Studio Capsule storefront
          </label>

          <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-white/[0.07] hover:bg-white/[0.12] text-white text-[13px] font-medium rounded-[5px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#FF785A] hover:bg-[#ff6442] disabled:opacity-60 text-white font-display text-[13px] font-medium rounded-[5px] cursor-pointer"
            >
              {saving ? 'Saving...' : initial ? 'Save Changes' : 'Add Piece'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ==================== ARTICLE EDITOR & COMMENT MODERATION MODAL ==================== */

interface ArticleEditorModalProps {
  initial: ManagedArticle | null;
  defaultOrderIndex: number;
  onClose: () => void;
  onSave: (article: Omit<ManagedArticle, 'id'> & { id?: string }) => Promise<void>;
}

export function ArticleEditorModal({
  initial,
  defaultOrderIndex,
  onClose,
  onSave,
}: ArticleEditorModalProps) {
  const [category, setCategory] = useState(initial?.category || 'Radio & Press');
  const [title, setTitle] = useState(initial?.title || '');
  const [excerpt, setExcerpt] = useState(initial?.excerpt || '');
  const [bodyText, setBodyText] = useState(initial?.bodyText || '');
  const [date, setDate] = useState(initial?.date || 'Dec 2026');
  const [author, setAuthor] = useState(initial?.author || 'KSG Studio Desk');
  const [image, setImage] = useState(initial?.image || ASSETS.ytShamva);
  const [published, setPublished] = useState(initial?.published ?? true);
  const [orderIndex, setOrderIndex] = useState(String(initial?.orderIndex ?? defaultOrderIndex));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [comments, setComments] = useState<ArticleComment[]>([]);
  const [loadingComments, setLoadingComments] = useState(false);

  useEffect(() => {
    if (!initial?.id) return;
    setLoadingComments(true);
    void fetchArticleComments(initial.id)
      .then(setComments)
      .finally(() => setLoadingComments(false));
  }, [initial?.id]);

  const handleRemoveComment = async (commentId: string) => {
    if (!initial?.id) return;
    await deleteArticleComment(initial.id, commentId);
    setComments((prev) => prev.filter((c) => c.id !== commentId));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const validation = validateArticleInput({
      category,
      title,
      excerpt,
      bodyText,
      date,
      author,
      image,
    });
    if (!validation.valid) {
      setErrors(validation.errors);
      return;
    }
    setErrors({});
    setSaving(true);
    try {
      await onSave({
        id: initial?.id,
        category,
        title,
        excerpt,
        bodyText,
        date,
        author,
        image,
        published,
        orderIndex: Number(orderIndex) || 0,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="article-editor-title"
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
    >
      <div className="w-full max-w-2xl bg-[#151420] border border-white/12 rounded-[8px] my-auto overflow-hidden">
        <div className="px-6 py-4 bg-[#1B1929] border-b border-white/10 flex items-center justify-between">
          <h2 id="article-editor-title" className="font-display text-[18px] font-medium text-white">
            {initial ? 'Edit Story & Comments' : 'Publish New Press Story'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close article editor"
            className="w-8 h-8 rounded-[5px] hover:bg-white/10 inline-flex items-center justify-center text-[#BDBCC6] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor="ar-cat" className={labelClass}>
                Category
              </label>
              <input
                id="ar-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ar-date" className={labelClass}>
                Date Label
              </label>
              <input
                id="ar-date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ar-author" className={labelClass}>
                Desk / Author
              </label>
              <input
                id="ar-author"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label htmlFor="ar-title" className={labelClass}>
              Headline
            </label>
            <input
              id="ar-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
            {errors.title && <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.title}</p>}
          </div>

          <div>
            <label htmlFor="ar-excerpt" className={labelClass}>
              Summary Excerpt
            </label>
            <textarea
              id="ar-excerpt"
              rows={2}
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              className={inputClass}
            />
            {errors.excerpt && <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.excerpt}</p>}
          </div>

          <div>
            <label htmlFor="ar-body" className={labelClass}>
              Full Story (separate paragraphs with a blank line)
            </label>
            <textarea
              id="ar-body"
              rows={6}
              value={bodyText}
              onChange={(e) => setBodyText(e.target.value)}
              className={inputClass}
            />
            {errors.bodyText && (
              <p className="mt-1 text-[12px] text-[#FF8F76]">{errors.bodyText}</p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <div className="sm:col-span-3">
              <label htmlFor="ar-img" className={labelClass}>
                Hero Image URL
              </label>
              <input
                id="ar-img"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor="ar-order" className={labelClass}>
                Sort Order
              </label>
              <input
                id="ar-order"
                type="number"
                value={orderIndex}
                onChange={(e) => setOrderIndex(e.target.value)}
                className={`${inputClass} font-mono-tabular`}
              />
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {IMAGE_PRESETS.slice(7).map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setImage(preset.url)}
                className="px-2.5 py-1 text-[11px] bg-white/[0.06] hover:bg-white/[0.12] rounded-[4px] text-[#BDBCC6] cursor-pointer"
              >
                Use {preset.label}
              </button>
            ))}
          </div>

          <label className="flex items-center gap-2.5 text-[13px] text-white cursor-pointer">
            <input
              type="checkbox"
              checked={published}
              onChange={(e) => setPublished(e.target.checked)}
              className="w-4 h-4 accent-[#FF785A]"
            />
            Published on public site (uncheck to keep as private draft)
          </label>

          {initial?.id && (
            <div className="pt-4 border-t border-white/10">
              <h3 className="font-display text-[13px] uppercase tracking-[0.12em] text-[#BDBCC6]">
                Reader Comments ({comments.length})
              </h3>
              {loadingComments ? (
                <p className="mt-2 text-[12px] text-[#8C8B96]">Loading comments...</p>
              ) : comments.length === 0 ? (
                <p className="mt-2 text-[12px] text-[#8C8B96]">
                  No reader comments stored for this story yet.
                </p>
              ) : (
                <ul className="mt-3 space-y-2">
                  {comments.map((c) => (
                    <li
                      key={c.id}
                      className="p-3 bg-[#0E0D15] border border-white/[0.08] rounded-[5px] flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[12px] font-medium text-white">
                          {c.author} <span className="text-[#8C8B96] font-normal">· {c.date}</span>
                        </p>
                        <p className="mt-1 text-[13px] text-[#BDBCC6]">{c.body}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveComment(c.id)}
                        aria-label={`Delete comment by ${c.author}`}
                        className="p-1.5 text-[#8C8B96] hover:text-[#FF785A] cursor-pointer shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="pt-4 border-t border-white/10 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-white/[0.07] hover:bg-white/[0.12] text-white text-[13px] font-medium rounded-[5px] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#FF785A] hover:bg-[#ff6442] disabled:opacity-60 text-white font-display text-[13px] font-medium rounded-[5px] cursor-pointer"
            >
              {saving ? 'Saving...' : initial ? 'Save Changes' : 'Publish Story'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
