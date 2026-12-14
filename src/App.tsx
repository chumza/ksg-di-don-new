import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ALBUM_TRACKS,
  ASSETS,
  FEATURED_SINGLES,
  INITIAL_REVIEWS,
  MERCH_PRODUCTS,
  ROADSIDE_MELODIES,
  TOUR_EVENTS,
  type AudioTrack,
  type GalleryItem,
  type MerchProduct,
  type MerchSize,
  type OfficialVideo,
  type ReviewArticle,
  type TourEvent,
} from './data/artistData';
import { synthEngine } from './utils/audioEngine';
import {
  addCommentToArticle,
  addItemToBag,
  calculateBagSummary,
  updateBagItemQuantity,
  type BagItem,
} from './utils/storeLogic';
import {
  managedArticleToPublicArticle,
  managedMerchToPublicProduct,
  type ManagedTrack,
} from './utils/adminLogic';
import {
  fetchArticleComments,
  fetchPublicActiveMerch,
  fetchPublicPublishedArticles,
  fetchPublicShows,
  fetchPublicTracks,
  submitArticleComment,
  submitBookingInquiry,
  submitDispatchSubscriber,
  submitMerchOrder,
  submitTicketOrder,
} from './lib/cmsService';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { FeaturedSingleCard } from './components/AudioPlayerCard';
import { BurgundyStatsAndTour } from './components/BurgundyStatsAndTour';
import { NewAlbumSection } from './components/NewAlbumSection';
import { DarkEditorialAndFooter } from './components/DarkEditorialAndFooter';
import { AdminConsole } from './components/admin/AdminConsole';
import {
  ArticleReaderModal,
  ContactModal,
  EpkModal,
  LightboxModal,
  ShoppingBagModal,
  TicketBookingModal,
  VideoModal,
  type MerchCheckoutPayload,
  type TicketOrderPayload,
} from './components/Modals';

function isAdminLocation(): boolean {
  if (typeof window === 'undefined') return false;
  const hash = window.location.hash.toLowerCase();
  const params = new URLSearchParams(window.location.search);
  return hash === '#admin' || hash.startsWith('#admin/') || params.get('admin') === '1';
}

export default function App() {
  const [adminMode, setAdminMode] = useState<boolean>(() => isAdminLocation());

  // Live CMS-backed state with built-in KSG Di Don defaults
  const [cmsTracks, setCmsTracks] = useState<ManagedTrack[]>([]);
  const [shows, setShows] = useState<TourEvent[]>(TOUR_EVENTS);
  const [merchProducts, setMerchProducts] = useState<MerchProduct[]>(MERCH_PRODUCTS);
  const [articles, setArticles] = useState<ReviewArticle[]>(INITIAL_REVIEWS);

  const featuredSingles = useMemo<AudioTrack[]>(() => {
    const pinned = cmsTracks.filter((t) => t.featured);
    if (pinned.length > 0) return pinned;
    const singles = cmsTracks.filter((t) => t.category === 'single');
    return singles.length > 0 ? singles.slice(0, 3) : FEATURED_SINGLES;
  }, [cmsTracks]);

  const albumTracks = useMemo<AudioTrack[]>(() => {
    const nonRoadside = cmsTracks.filter((t) => t.category !== 'roadside');
    return nonRoadside.length > 0 ? nonRoadside : ALBUM_TRACKS;
  }, [cmsTracks]);

  const roadsideTracks = useMemo<AudioTrack[]>(() => {
    const acoustic = cmsTracks.filter((t) => t.category === 'roadside');
    return acoustic.length > 0 ? acoustic : ROADSIDE_MELODIES;
  }, [cmsTracks]);

  const allTracks = useMemo(
    () => [...albumTracks, ...roadsideTracks],
    [albumTracks, roadsideTracks]
  );

  // Unified Audio Playback State (single active track across entire site)
  const [activeTrackId, setActiveTrackId] = useState<string>(ALBUM_TRACKS[0].id);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [trackTimes, setTrackTimes] = useState<Record<string, number>>({});
  const [volume, setVolume] = useState<number>(0.78);
  const [isMuted, setIsMuted] = useState<boolean>(false);

  // Interactive Business State (Shows, Merch Bag, EPK, Reviews & Comments, Modals)
  const [reservedCounts, setReservedCounts] = useState<Record<string, number>>({});
  const [bagItems, setBagItems] = useState<BagItem[]>([]);
  const [bagOpen, setBagOpen] = useState<boolean>(false);
  const [selectedEvent, setSelectedEvent] = useState<TourEvent | null>(null);
  const [selectedArticleId, setSelectedArticleId] = useState<string | null>(null);
  const [contactOpen, setContactOpen] = useState<boolean>(false);
  const [contactTopic, setContactTopic] = useState<string>('Live Show Booking');
  const [epkOpen, setEpkOpen] = useState<boolean>(false);
  const [lightboxItem, setLightboxItem] = useState<GalleryItem | null>(null);
  const [selectedVideo, setSelectedVideo] = useState<OfficialVideo | null>(null);

  // Sync admin mode with browser hash navigation
  useEffect(() => {
    const onHashChange = () => {
      setAdminMode(isAdminLocation());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Load live Firestore CMS collections when viewing the public site
  const loadPublicCms = useCallback(async () => {
    try {
      const [liveTracks, liveShows, liveMerch, liveArticles] = await Promise.all([
        fetchPublicTracks(),
        fetchPublicShows(),
        fetchPublicActiveMerch(),
        fetchPublicPublishedArticles(),
      ]);

      if (liveTracks.length > 0) {
        setCmsTracks(liveTracks);
      }
      if (liveShows.length > 0) {
        setShows(liveShows);
      }
      if (liveMerch.length > 0) {
        setMerchProducts(liveMerch.map(managedMerchToPublicProduct));
      }
      if (liveArticles.length > 0) {
        const withComments = await Promise.all(
          liveArticles.map(async (article) => {
            const comments = await fetchArticleComments(article.id);
            return managedArticleToPublicArticle(article, comments);
          })
        );
        setArticles(withComments);
      }
    } catch {
      // Keep built-in KSG Di Don fallback catalog if offline
    }
  }, []);

  useEffect(() => {
    if (!adminMode) {
      void loadPublicCms();
    } else {
      setIsPlaying(false);
      synthEngine.stop();
    }
  }, [adminMode, loadPublicCms]);

  const enterAdmin = useCallback(() => {
    setIsPlaying(false);
    synthEngine.stop();
    window.location.hash = 'admin';
    setAdminMode(true);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const exitAdmin = useCallback(() => {
    const cleanUrl = `${window.location.pathname}`;
    window.history.replaceState(null, '', cleanUrl);
    setAdminMode(false);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const activeTrack = useMemo(
    () => allTracks.find((t) => t.id === activeTrackId) || allTracks[0] || ALBUM_TRACKS[0],
    [allTracks, activeTrackId]
  );

  const bagSummary = useMemo(() => calculateBagSummary(bagItems), [bagItems]);

  // Sync audio synthesizer with play/pause and active track
  useEffect(() => {
    synthEngine.setVolume(volume, isMuted);
  }, [volume, isMuted]);

  useEffect(() => {
    if (isPlaying && !adminMode) {
      synthEngine.start(activeTrack);
    } else {
      synthEngine.stop();
    }
    return () => {
      synthEngine.stop();
    };
  }, [isPlaying, activeTrack, adminMode]);

  // Advance playback clock cleanly while playing
  useEffect(() => {
    if (!isPlaying || adminMode) return;
    const interval = window.setInterval(() => {
      setTrackTimes((prev) => {
        const current = prev[activeTrack.id] || 0;
        if (current + 1 >= activeTrack.durationSec) {
          setIsPlaying(false);
          return { ...prev, [activeTrack.id]: 0 };
        }
        return { ...prev, [activeTrack.id]: current + 1 };
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isPlaying, activeTrack, adminMode]);

  const handleTogglePlay = useCallback(
    (track: AudioTrack) => {
      if (activeTrackId === track.id) {
        setIsPlaying((prev) => !prev);
      } else {
        setActiveTrackId(track.id);
        setIsPlaying(true);
      }
    },
    [activeTrackId]
  );

  const handleTogglePlayById = useCallback(
    (trackId: string) => {
      const target = allTracks.find((t) => t.id === trackId) || albumTracks[0];
      handleTogglePlay(target);
    },
    [allTracks, albumTracks, handleTogglePlay]
  );

  const handleSelectTrack = useCallback((track: AudioTrack, autoPlay = true) => {
    setActiveTrackId(track.id);
    if (autoPlay) {
      setIsPlaying(true);
    }
  }, []);

  const handleSeek = useCallback((track: AudioTrack, newTime: number) => {
    setTrackTimes((prev) => ({
      ...prev,
      [track.id]: Math.max(0, Math.min(track.durationSec, newTime)),
    }));
  }, []);

  const handleVolumeChange = useCallback((vol: number) => {
    setVolume(vol);
    if (vol > 0) setIsMuted(false);
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => !prev);
  }, []);

  const handlePlayLeadSingle = useCallback(() => {
    setActiveTrackId(albumTracks[0].id);
    setIsPlaying(true);
    const albumEl = document.getElementById('album');
    if (albumEl) {
      albumEl.scrollIntoView({ behavior: 'smooth' });
    }
  }, [albumTracks]);

  const handleConfirmReservation = useCallback(async (payload: TicketOrderPayload) => {
    await submitTicketOrder(payload);
    setReservedCounts((prev) => ({
      ...prev,
      [payload.showId]: (prev[payload.showId] || 0) + payload.quantity,
    }));
  }, []);

  const handleAddToBag = useCallback((product: MerchProduct, size: MerchSize) => {
    setBagItems((prev) =>
      addItemToBag(prev, {
        productId: product.id,
        name: product.name,
        size,
        unitPrice: product.price,
        image: product.views[0].image,
      })
    );
  }, []);

  const handleUpdateBagQty = useCallback((key: string, delta: number) => {
    setBagItems((prev) => updateBagItemQuantity(prev, key, delta));
  }, []);

  const handleMerchCheckout = useCallback(async (payload: MerchCheckoutPayload) => {
    await submitMerchOrder(payload);
    setBagItems([]);
  }, []);

  const handleSubmitInquiry = useCallback(
    async (payload: { name: string; email: string; inquiryType: string; message: string }) => {
      await submitBookingInquiry(payload);
    },
    []
  );

  const handleSubscribeDispatch = useCallback(async (email: string) => {
    await submitDispatchSubscriber(email, 'website-dispatch');
  }, []);

  const handleAddComment = useCallback((articleId: string, author: string, body: string) => {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: '2-digit',
      year: 'numeric',
    });
    setArticles((prev) => addCommentToArticle(prev, articleId, author, body, today));
    void submitArticleComment(articleId, author, body, today);
  }, []);

  const openBookingWithTopic = useCallback((topic: string) => {
    setContactTopic(topic);
    setContactOpen(true);
  }, []);

  const activeArticle = useMemo(
    () => articles.find((a) => a.id === selectedArticleId) || null,
    [articles, selectedArticleId]
  );

  if (adminMode) {
    return <AdminConsole onExitAdmin={exitAdmin} />;
  }

  return (
    <div className="min-h-screen bg-[#0E0D15] text-[#0E0D15]">
      <Navbar onOpenContact={() => openBookingWithTopic('Live Show Booking')} />

      <main>
        {/* Section 1: KSG DI DON Full-Bleed Hero */}
        <HeroSection onOpenEpk={() => setEpkOpen(true)} />

        {/* Section 2 & 3: Light Gallery Editorial Statement + Featured 2026 Singles */}
        <section
          id="releases"
          className="relative bg-[#F1F1F1] text-[#0E0D15] overflow-hidden pt-20 sm:pt-28 pb-24 sm:pb-32"
        >
          {/* Signature rose-pink abstract tribal edge flourish */}
          <svg
            aria-hidden="true"
            viewBox="0 0 180 360"
            fill="none"
            className="pointer-events-none hidden lg:block absolute right-0 top-[210px] w-[165px] h-[340px]"
          >
            <path
              d="M180 35C122 10 88 26 42 0C78 46 112 72 102 118C90 158 124 195 154 220C124 235 128 286 178 345C158 272 162 232 180 198Z"
              fill="#F39BB9"
              fillOpacity="0.72"
            />
          </svg>

          {/* Editorial Statement with Official Single Artwork Thumbnails */}
          <div className="relative z-10 max-w-[1080px] mx-auto px-5 sm:px-8 text-center">
            <h2 className="font-display font-medium tracking-[-0.03em] leading-[1.22] text-[clamp(2rem,4.3vw,3.65rem)] text-[#16151E]">
              <span>Mbira-warm melodies </span>
              <span className="inline-block align-middle mx-1.5 sm:mx-2.5 w-12 h-12 sm:w-16 sm:h-16 overflow-hidden rounded-[2px] shadow-sm -mt-1.5">
                <img
                  src={ASSETS.chiteketeCover}
                  alt="Chitekete single artwork"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </span>
              <span> Zimbabwean soul </span>
              <span className="inline-block align-middle mx-1.5 sm:mx-2.5 w-12 h-12 sm:w-16 sm:h-16 overflow-hidden rounded-[2px] shadow-sm -mt-1.5">
                <img
                  src={ASSETS.summerTimeCover}
                  alt="Summer Time single artwork"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </span>
              <span> horn-driven Afro-pop </span>
              <span className="inline-block align-middle mx-1.5 sm:mx-2.5 w-12 h-12 sm:w-16 sm:h-16 overflow-hidden rounded-[2px] shadow-sm -mt-1.5">
                <img
                  src={ASSETS.pedyoNeniCover}
                  alt="Pedyo Neni single artwork"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </span>
              <span className="text-[#9E9DA8]"> &amp; unscripted Road-Side Melodies</span>
            </h2>
          </div>

          {/* Featured 2026 Singles Audio Cards (Live CMS-synced) */}
          <div className="relative z-10 max-w-[1260px] mx-auto px-5 sm:px-8 mt-16 sm:mt-24 space-y-8">
            {featuredSingles.map((single) => (
              <FeaturedSingleCard
                key={single.id}
                track={single}
                isPlaying={isPlaying && activeTrackId === single.id}
                currentTime={trackTimes[single.id] || 0}
                volume={volume}
                isMuted={isMuted}
                onTogglePlay={handleTogglePlay}
                onSeek={handleSeek}
                onVolumeChange={handleVolumeChange}
                onToggleMute={handleToggleMute}
              />
            ))}
          </div>
        </section>

        {/* Sections 4, 5, 6: Burgundy Studio Stats, Production Credits & Upcoming Shows */}
        <BurgundyStatsAndTour
          shows={shows}
          reservedCounts={reservedCounts}
          onSelectEvent={(evt) => setSelectedEvent(evt)}
          onPlayLeadSingle={handlePlayLeadSingle}
          onBookStudio={() => openBookingWithTopic('Cape Town Studio Session')}
        />

        {/* Sections 7, 8, 9: Official Videos, 2026 Catalog Player & Collaborator Quotes */}
        <NewAlbumSection
          albumTracks={albumTracks}
          roadsideTracks={roadsideTracks}
          activeTrackId={activeTrackId}
          isPlaying={isPlaying}
          trackTimes={trackTimes}
          volume={volume}
          isMuted={isMuted}
          onSelectTrack={handleSelectTrack}
          onTogglePlay={handleTogglePlay}
          onSeek={handleSeek}
          onVolumeChange={handleVolumeChange}
          onToggleMute={handleToggleMute}
          onOpenVideo={(vid) => setSelectedVideo(vid)}
        />

        {/* Sections 10, 11, 12, 13: Dark Studio Capsule Merch, Stories, Collaborate/EPK & Footer */}
        <DarkEditorialAndFooter
          articles={articles}
          merchProducts={merchProducts}
          bagCount={bagSummary.count}
          onOpenArticle={(article) => setSelectedArticleId(article.id)}
          onOpenContact={() => openBookingWithTopic('Live Show Booking')}
          onOpenEpk={() => setEpkOpen(true)}
          onOpenLightbox={(item) => setLightboxItem(item)}
          onAddToBag={handleAddToBag}
          onOpenBag={() => setBagOpen(true)}
          onSubscribeDispatch={handleSubscribeDispatch}
          onOpenAdmin={enterAdmin}
        />
      </main>

      {/* Accessible Interactive Modals */}
      <TicketBookingModal
        event={selectedEvent}
        alreadyBooked={selectedEvent ? reservedCounts[selectedEvent.id] || 0 : 0}
        onClose={() => setSelectedEvent(null)}
        onConfirmReservation={handleConfirmReservation}
      />

      <ArticleReaderModal
        article={activeArticle}
        onClose={() => setSelectedArticleId(null)}
        onAddComment={handleAddComment}
      />

      <ContactModal
        isOpen={contactOpen}
        defaultTopic={contactTopic}
        onClose={() => setContactOpen(false)}
        onSubmitInquiry={handleSubmitInquiry}
      />

      <EpkModal
        isOpen={epkOpen}
        onClose={() => setEpkOpen(false)}
        onBookArtist={() => openBookingWithTopic('Press & EPK')}
      />

      <ShoppingBagModal
        isOpen={bagOpen}
        items={bagItems}
        onClose={() => setBagOpen(false)}
        onUpdateQty={handleUpdateBagQty}
        onCheckoutComplete={handleMerchCheckout}
      />

      <LightboxModal
        item={lightboxItem}
        onClose={() => setLightboxItem(null)}
        onSelect={(item) => setLightboxItem(item)}
      />

      <VideoModal
        video={selectedVideo}
        isPlaying={Boolean(
          selectedVideo && isPlaying && activeTrackId === selectedVideo.linkedTrackId
        )}
        onTogglePreviewAudio={handleTogglePlayById}
        onClose={() => setSelectedVideo(null)}
      />
    </div>
  );
}
