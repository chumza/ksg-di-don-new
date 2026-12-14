export interface AudioTrack {
  id: string;
  artist: string;
  title: string;
  subtitle: string;
  releaseDate: string;
  durationSec: number;
  coverImage: string;
  spotifyUrl: string;
  bpm: number;
  rootFreq: number;
  mood: 'boom-bap' | 'trap' | 'velvet' | 'chill' | 'anthem';
}

export interface ArchiveRelease {
  year: string;
  title: string;
  meta: string;
}

export interface ProducerCredit {
  artist: string;
  work: string;
  role: string;
}

export interface StudioService {
  name: string;
  detail: string;
}

export interface OfficialVideo {
  id: string;
  title: string;
  subtitle: string;
  meta: string;
  thumbnail: string;
  youtubeUrl: string;
  youtubeId: string;
  linkedTrackId: string;
}

export interface TourEvent {
  id: string;
  day: string;
  monthYear: string;
  title: string;
  venue: string;
  time: string;
  status: 'On Sale' | 'Early Bird' | 'VIP Only' | 'Sold Out';
  ctaLabel: string;
  basePrice: number;
  availableSeats: number;
}

export interface TicketTier {
  id: 'ga' | 'vip' | 'backstage';
  name: string;
  priceDelta: number;
  perks: string;
}

export type MerchSize = 'S' | 'M' | 'L' | 'XL';

export interface MerchProduct {
  id: string;
  name: string;
  price: number;
  description: string;
  views: {
    label: string;
    image: string;
    alt: string;
  }[];
}

export interface ArticleComment {
  id: string;
  author: string;
  date: string;
  body: string;
}

export interface ReviewArticle {
  id: string;
  category: string;
  title: string;
  excerpt: string;
  body: string[];
  date: string;
  author: string;
  image: string;
  comments: ArticleComment[];
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  location: string;
  role: string;
}

export interface GalleryItem {
  id: string;
  title: string;
  caption: string;
  image: string;
  date: string;
  location: string;
}

export const ASSETS = {
  hero: '/src/assets/images/hero_artist_custom_1797237500952.jpg',
  chiteketeCover: '/assets/ksg/chitekete-cover.webp',
  summerTimeCover: '/assets/ksg/summertime-cover.jpg',
  pedyoNeniCover: '/assets/ksg/pedyo-neni-cover.webp',
  donNationFlat: '/assets/ksg/don-nation-tee-flat.jpg',
  donNationModel: '/assets/ksg/don-nation-tee-model.webp',
  versatileFlat: '/assets/ksg/versatile-tee-flat.jpg',
  versatileGroup: '/assets/ksg/versatile-tee-group.webp',
  ytSummerTime: '/assets/ksg/yt-summertime.jpg',
  ytUsatye: '/assets/ksg/yt-usatye.jpg',
  ytShamva: '/assets/ksg/yt-shamva.jpg',
  statsCollage: '/src/assets/images/stats_collage_art_1797236526895.jpg',
  concertRedCrowd: '/src/assets/images/concert_red_crowd_1797236530287.jpg',
} as const;

export interface CareerHighlight {
  tag: string;
  title: string;
  detail: string;
}

export const ARTIST_INFO = {
  stageName: 'KSG DI DON',
  producerAlias: 'KSG The Projuicer',
  fullName: 'Shawn Sean Marshal Konikere',
  origin: 'Budiriro, Harare · Writing since 2010',
  base: 'Cape Town, South Africa',
  email: 'bookings@ksgdidon.com',
  tagline: 'Afro-Pop Vocalist. Self-Contained Producer.',
  shortBio:
    'Zimbabwean singer-songwriter and audio engineer blending Shona storytelling, live brass Afro-pop, and stripped-down roadside acoustics.',
  fullBio:
    'Raised in Budiriro, Harare, Shawn Konikere began writing lyrics in 2010 and taught himself full-stack production in 2017. Known in studio circles as a "One-Man Orchestra," he runs his independent Cape Town room as both KSG Di Don and KSG The Projuicer—serving the emotional core of every record from first chord to final master.',
  stagePlot:
    'Available as a full live horn-backed ensemble (featuring live saxophone on Pedyo Neni and Summer Time) or a compact DJ + Vocalist festival configuration.',
  socials: {
    spotify: 'https://open.spotify.com/track/6WGCCAs9rAaMBMYHJkDhdF?si=d12cf552f5824cb2',
    appleMusic: 'https://music.apple.com/',
    youtube: 'https://www.youtube.com/watch?v=Hfvlqfi_BDU',
    instagram: 'https://instagram.com/',
    tiktok: 'https://tiktok.com/',
    audiomack: 'https://audiomack.com/',
    boomplay: 'https://www.boomplay.com/',
  },
} as const;

export const FEATURED_SINGLES: AudioTrack[] = [
  {
    id: 'track-chitekete',
    artist: 'KSG Di Don · Prod. KSG The Projuicer',
    title: 'Chitekete',
    subtitle: 'Flagship late-2026 release—written, mixed, and mastered solo with visuals by Easy.',
    releaseDate: 'Nov 2026',
    durationSec: 198, // 03:18
    coverImage: ASSETS.chiteketeCover,
    spotifyUrl: 'https://open.spotify.com/track/6WGCCAs9rAaMBMYHJkDhdF?si=d12cf552f5824cb2',
    bpm: 102,
    rootFreq: 65.41,
    mood: 'velvet',
  },
  {
    id: 'track-summer-time',
    artist: 'KSG Di Don ft. KiddoTakeOver',
    title: 'Summer Time',
    subtitle: 'Premiered on Star FM 326Express with KVG before lighting up the Shamva Festival crowd.',
    releaseDate: 'Sep 2026',
    durationSec: 214, // 03:34
    coverImage: ASSETS.summerTimeCover,
    spotifyUrl: 'https://open.spotify.com/track/5a3CEy21q6rnHpx7fmNaPg?si=8be93258a7f944fe',
    bpm: 108,
    rootFreq: 73.42,
    mood: 'anthem',
  },
  {
    id: 'track-pedyo-neni',
    artist: 'KSG Di Don · Live Sax by Violetta',
    title: 'Pedyo Neni — Birthday Drop',
    subtitle: 'Co-produced with Teemak and anchored by warm live saxophone instead of programmed loops.',
    releaseDate: 'Jul 2026',
    durationSec: 228, // 03:48
    coverImage: ASSETS.pedyoNeniCover,
    spotifyUrl: 'https://open.spotify.com/track/2HLwrXmtJVcA5zWkE6HGAY?si=089350a605df4a1f',
    bpm: 96,
    rootFreq: 61.74,
    mood: 'chill',
  },
];

export const ALBUM_TRACKS: AudioTrack[] = [
  ...FEATURED_SINGLES,
  {
    id: 'track-mamvemve',
    artist: 'KSG Di Don ft. Rebo Dee & Teemak',
    title: 'Mamvemve',
    subtitle: 'High-groove Shona Afro-fusion collaboration featuring Rebo Dee & Teemak.',
    releaseDate: 'Jun 2026',
    durationSec: 209, // 03:29
    coverImage: ASSETS.chiteketeCover,
    spotifyUrl: 'https://open.spotify.com/track/6ylxaUTtGTptiCBbnZOicy?si=0961aad59a1b41e5',
    bpm: 104,
    rootFreq: 69.3,
    mood: 'boom-bap',
  },
  {
    id: 'track-rudo',
    artist: 'KSG Di Don · Prod. Graffix & AllWhiteLord',
    title: 'Rudo',
    subtitle: 'Soulful Shona love ballad crafted with producers Graffix & AllWhiteLord.',
    releaseDate: 'Apr 2026',
    durationSec: 191, // 03:11
    coverImage: ASSETS.pedyoNeniCover,
    spotifyUrl: 'https://open.spotify.com/track/1cTi858paqejDThFIF2nbI?si=eca72db009224041',
    bpm: 94,
    rootFreq: 55.0,
    mood: 'velvet',
  },
  {
    id: 'track-zii-zii',
    artist: 'KSG Di Don · Prod. KSG The Projuicer',
    title: 'Zii Zii (Official Visualizer)',
    subtitle: 'Rhythmic Afrosounds cut released alongside his Audiomack 2026 project drop.',
    releaseDate: 'Mar 2026',
    durationSec: 242, // 04:02
    coverImage: ASSETS.summerTimeCover,
    spotifyUrl: 'https://open.spotify.com/track/41XasE5306kJgLyU4GPian?si=e290865aeb5c4135',
    bpm: 112,
    rootFreq: 77.78,
    mood: 'trap',
  },
];

export const ROADSIDE_MELODIES: AudioTrack[] = [
  {
    id: 'roadside-ep1-musharukwa',
    artist: 'Road-Side Melodies · Episode 01',
    title: 'Musharukwa (Acoustic Session)',
    subtitle: 'Unplugged roadside vocal rendition celebrating Shona cadence and raw melodic storytelling.',
    releaseDate: 'Ep. 01',
    durationSec: 174,
    coverImage: ASSETS.ytUsatye,
    spotifyUrl: 'https://www.youtube.com/results?search_query=KSG+Di+Don+Musharukwa+Road-Side+Melodies',
    bpm: 88,
    rootFreq: 65.41,
    mood: 'chill',
  },
  {
    id: 'roadside-ep2-one-request',
    artist: 'Road-Side Melodies · Episode 02',
    title: 'One Request (Acoustic Session)',
    subtitle: 'Open-air stripped-back performance putting pure vocal tone ahead of studio effects.',
    releaseDate: 'Ep. 02',
    durationSec: 186,
    coverImage: ASSETS.ytSummerTime,
    spotifyUrl: 'https://www.youtube.com/results?search_query=KSG+Di+Don+One+Request+Road-Side+Melodies',
    bpm: 92,
    rootFreq: 58.27,
    mood: 'velvet',
  },
  {
    id: 'roadside-ep3-dmlt',
    artist: 'Road-Side Melodies · Episode 03',
    title: 'DMLT — Do Me Like That (Acoustic)',
    subtitle: 'Third installment reimagining fan-favorite Afrosounds cut DMLT in an intimate live take.',
    releaseDate: 'Ep. 03',
    durationSec: 168,
    coverImage: ASSETS.ytShamva,
    spotifyUrl: 'https://www.youtube.com/results?search_query=KSG+Di+Don+DMLT+Road-Side+Melodies',
    bpm: 96,
    rootFreq: 73.42,
    mood: 'chill',
  },
];

export const ARCHIVE_EPS: ArchiveRelease[] = [
  {
    year: '2025',
    title: 'Propeller (ft. KiddoTakeOver & Madedido)',
    meta: 'High-energy Afro-pop posse cut · Prod. KSG The Projuicer',
  },
  {
    year: '2024',
    title: 'Kwenya (ft. Poptain)',
    meta: 'Heavy-hitting Zimdancehall/Afro-fusion single & video · Prod. Tony Kayz & Teemak',
  },
  {
    year: '2024',
    title: 'Hwahwa (Aug 2024)',
    meta: 'Emotional Afrosounds single & video exploring heartbreak and moving on',
  },
  {
    year: '2024',
    title: 'Usatye (Mar 2024)',
    meta: '1.6M+ YouTube views breakthrough · Prod. Teemak, Mix & Master by KSG Di Don',
  },
  {
    year: '2024',
    title: 'Ndiwe Urikudiwa (ft. Mr Oyi) & Louder (ft. Jnr Spragga)',
    meta: 'Fan-favorite collaborations charting across Spotify, Audiomack & Boomplay',
  },
  {
    year: '2023',
    title: 'LOVE DUST EP (5-Track Breakthrough Project)',
    meta: 'Featuring standout cuts Karma & Handichadzoke (ft. Crystal Rich)',
  },
  {
    year: 'Vault',
    title: 'Wachinja · Jeri · Gara · Shanje',
    meta: 'Essential catalog singles spanning Zimdancehall, Afro-soul & contemporary R&B',
  },
];

export const PRODUCER_CREDITS: ProducerCredit[] = [
  {
    artist: 'Qounfuzed & Holy Ten',
    work: 'Georgina — cross-genre Zim hip-hop & Afro-pop collaboration',
    role: 'Producer',
  },
  {
    artist: 'Qounfuzed',
    work: 'Forever, Sheka Re-Up & Shanje (UK–Zimbabwe diaspora collaborations)',
    role: 'Mix · Master · Feat',
  },
  {
    artist: 'Poptain & Tony Kayz',
    work: 'Kwenya & Zvenharo — vocal engineering & rhythmic arrangement',
    role: 'Co-Prod · Mix & Master',
  },
  {
    artist: 'Teemak & Lord Empire Music',
    work: 'Usatye, Pedyo Neni & Mamvemve — collaborative studio production',
    role: 'Mix & Mastering Engineer',
  },
  {
    artist: 'Crystal Rich · Mr Oyi · Jnr Spragga',
    work: 'Handichadzoke, Ndiwe Urikudiwa & Louder — vocal direction & finishing',
    role: 'Executive Producer',
  },
];

export const STUDIO_SERVICES: StudioService[] = [
  { name: 'Custom Afro-Pop / Zim-Dancehall Beats', detail: 'Exclusive' },
  { name: 'Vocal Mixing & Streaming Mastering', detail: '48h Turnaround' },
  { name: 'Guest Vocals & Songwriting Hooks', detail: 'In-Studio / Remote' },
];

export const CAREER_HIGHLIGHTS: CareerHighlight[] = [
  {
    tag: 'Radio · Harare',
    title: 'Star FM 326Express with KVG',
    detail:
      'Live radio interview & track premiere unpacking independent artistry between Cape Town and Zimbabwe.',
  },
  {
    tag: 'Acoustic Series',
    title: 'Road-Side Melodies (Ep. 01–03)',
    detail:
      'Stripped-down outdoor vocal sessions featuring Musharukwa, One Request, and DMLT.',
  },
  {
    tag: 'Sound Ethos',
    title: 'Lord Empire & AllWhiteLord Circle',
    detail:
      'Hands-on engineering philosophy prioritizing raw emotion and real horns over studio gimmicks.',
  },
];

export const KEY_FIGURES = [
  { value: '2.8M+', label: 'Combined views across breakthrough singles Usatye & Hwahwa' },
  { value: '15+', label: 'Years of songwriting since Budiriro, Harare (Est. 2010)' },
  { value: '03', label: 'Road-Side Melodies live acoustic episodes (Musharukwa, One Request, DMLT)' },
];

export const OFFICIAL_VIDEOS: OfficialVideo[] = [
  {
    id: 'vid-summer-time',
    title: 'Summer Time (ft. KiddoTakeOver) — Official Video',
    subtitle: 'Summer Time',
    meta: 'Nov 2026 · ft. KiddoTakeOver · Official Video',
    thumbnail: ASSETS.ytSummerTime,
    youtubeUrl: 'https://www.youtube.com/watch?v=Hfvlqfi_BDU',
    youtubeId: 'Hfvlqfi_BDU',
    linkedTrackId: 'track-summer-time',
  },
  {
    id: 'vid-usatye',
    title: 'Usatye — Official Video',
    subtitle: 'Usatye',
    meta: 'Mar 2024 · 1.6M+ Views · Prod. Teemak',
    thumbnail: ASSETS.ytUsatye,
    youtubeUrl: 'https://www.youtube.com/watch?v=0JPIcGI12DI',
    youtubeId: '0JPIcGI12DI',
    linkedTrackId: 'track-chitekete',
  },
  {
    id: 'vid-shamva',
    title: 'Shamva Live Performance',
    subtitle: 'Shamva Live Performance',
    meta: 'Live Festival Stage · Shamva, Zimbabwe',
    thumbnail: ASSETS.ytShamva,
    youtubeUrl: 'https://www.youtube.com/watch?v=1tqasmCaGA8',
    youtubeId: '1tqasmCaGA8',
    linkedTrackId: 'track-pedyo-neni',
  },
];

export const TOUR_EVENTS: TourEvent[] = [
  {
    id: 'show-harare-2026',
    day: '19',
    monthYear: 'December, 2026',
    title: 'Summer Time Homecoming Live',
    venue: 'Harare Gardens · Harare, Zimbabwe',
    time: 'Doors 19:00',
    status: 'On Sale',
    ctaLabel: 'Get Tickets',
    basePrice: 25,
    availableSeats: 80,
  },
  {
    id: 'show-capetown-2027',
    day: '09',
    monthYear: 'January, 2027',
    title: 'Cape Town Afro-Pop Sessions',
    venue: 'The Assembly · Cape Town, South Africa',
    time: 'Doors 20:00',
    status: 'Early Bird',
    ctaLabel: 'Get Tickets',
    basePrice: 30,
    availableSeats: 55,
  },
  {
    id: 'show-joburg-2027',
    day: '14',
    monthYear: 'February, 2027',
    title: 'Love Dust Acoustic Night',
    venue: 'Zone 6 Venue · Johannesburg, South Africa',
    time: 'Doors 18:00',
    status: 'VIP Only',
    ctaLabel: 'Join Waitlist',
    basePrice: 45,
    availableSeats: 24,
  },
];

export const TICKET_TIERS: TicketTier[] = [
  {
    id: 'ga',
    name: 'General Admission',
    priceDelta: 0,
    perks: 'Main floor access & official digital show poster',
  },
  {
    id: 'vip',
    name: 'VIP Soundcheck',
    priceDelta: 35,
    perks: 'Early entry, pre-show horn soundcheck & signed Chitekete print',
  },
  {
    id: 'backstage',
    name: 'Don Nation Backstage',
    priceDelta: 85,
    perks: 'Green room access, artist meet & greet, and Don Nation Capsule tee',
  },
];

export const MERCH_PRODUCTS: MerchProduct[] = [
  {
    id: 'merch-don-nation-tee',
    name: 'Don Nation Tee',
    price: 55,
    description:
      'Boxy heavyweight jet-black combed cotton tee featuring the signature bold white Don Nation chest graphic.',
    views: [
      {
        label: 'Flat-Lay',
        image: ASSETS.donNationFlat,
        alt: 'Don Nation Tee front studio flat-lay',
      },
      {
        label: 'On-Model Fit',
        image: ASSETS.donNationModel,
        alt: 'Model wearing oversized black Don Nation Tee',
      },
    ],
  },
  {
    id: 'merch-versatile-tee',
    name: 'Versatile KSG Di Don Tee',
    price: 55,
    description:
      'Boxy heavyweight cotton tee with chest emblem and oversized purple & lime Versatile KSG Di Don back graphic.',
    views: [
      {
        label: 'Front & Back',
        image: ASSETS.versatileFlat,
        alt: 'Versatile KSG Di Don Tee front and back flat-lay',
      },
      {
        label: 'Crew Lookbook',
        image: ASSETS.versatileGroup,
        alt: 'Group lookbook wearing black and white Versatile KSG Di Don tees',
      },
    ],
  },
];

export const TESTIMONIALS: Testimonial[] = [
  {
    id: 'test-1',
    quote:
      'True independence in Southern African music means owning the melody and the console—KSG serves the emotional core of a record instead of chasing studio gimmicks.',
    author: 'AllWhiteLord / Lord Empire Desk',
    location: 'Cape Town & Harare',
    role: 'Production & Creative Network Notes',
  },
  {
    id: 'test-2',
    quote:
      'From launching Summer Time live on 326Express to packing Shamva Festival, KSG Di Don turns diaspora distance into songs Zimbabweans sing word for word.',
    author: 'Star FM 326Express Spotlight',
    location: 'Harare, Zimbabwe',
    role: 'Broadcast & Radio Feature',
  },
  {
    id: 'test-3',
    quote:
      'Whether he is trading verses with Poptain on Kwenya or stripping Musharukwa down to one microphone on Road-Side Melodies, his vocal warmth never misses.',
    author: 'Zim Afrosounds Digest',
    location: 'Johannesburg & London',
    role: 'Editorial Review · Afrosounds & Diaspora',
  },
];

export const INITIAL_REVIEWS: ReviewArticle[] = [
  {
    id: 'rev-star-fm-326express',
    category: 'Radio & Press',
    title: 'On Air at Star FM 326Express: Building an Independent Sound Across Borders',
    excerpt:
      'Joining KVG on Zimbabwe’s flagship drive show, KSG Di Don broke down life as a Cape Town-based independent artist collaborating across borders.',
    body: [
      'When KSG Di Don sat down on Star FM’s 326Express with KVG to debut Summer Time, the conversation went far deeper than a single rollout. He spoke candidly about building a self-sustaining creative life in Cape Town while keeping his songwriting firmly anchored in Zimbabwean everyday emotion.',
      'Rather than waiting on major label budgets, Shawn operates like a self-contained "One-Man Orchestra"—sketching chord progressions, writing Shona hooks, tracking vocals, and finalizing streaming masters under one roof.',
      'That independence has made him a natural bridge between Harare, Cape Town, and the UK diaspora, allowing records launched on Zimbabwean radio to travel effortlessly to international festival stages.',
    ],
    date: 'Nov 2026',
    author: 'Harare Broadcast Desk',
    image: ASSETS.ytShamva,
    comments: [
      {
        id: 'c-1',
        author: 'Tinashe M.',
        date: 'Nov 18, 2026',
        body: 'Caught the 326Express interview live—respect how he mixes and masters his own records without cutting corners.',
      },
      {
        id: 'c-2',
        author: 'Rumbidzai K.',
        date: 'Nov 21, 2026',
        body: 'Seeing him take Summer Time straight from radio to Shamva Festival was electric.',
      },
    ],
  },
  {
    id: 'rev-roadside-melodies',
    category: 'Acoustic Series',
    title: 'Inside Road-Side Melodies: Stripping Afro-Pop Back to Voice and Melody',
    excerpt:
      'Across Episodes 1 to 3—Musharukwa, One Request, and DMLT—KSG Di Don proves his songs hit just as hard away from the mixing desk.',
    body: [
      'While KSG The Projuicer is celebrated for lush Afrosounds mixes, the Road-Side Melodies video series strips every studio layer away. Filmed outdoors with minimal accompaniment, Episodes 1 ("Musharukwa"), 2 ("One Request"), and 3 ("DMLT — Do Me Like That") spotlight pure vocal phrasing.',
      'Fans immediately gravitated toward the series because it reveals the bone structure of his songwriting: tender Shona metaphors, rhythmic cadence borrowed from Zimdancehall, and contemporary R&B vulnerability.',
      'Alongside emotional fan-favorite single Hwahwa—which tackled heartbreak and moving on in August 2024—Road-Side Melodies cemented his reputation as a vocalist who commands attention even on a quiet street corner.',
    ],
    date: 'Sep 2026',
    author: 'Afrosounds Journal',
    image: ASSETS.concertRedCrowd,
    comments: [],
  },
  {
    id: 'rev-cross-border-network',
    category: 'Collaborations',
    title: 'From Kwenya with Poptain to Georgina & Forever: Mapping the KSG Network',
    excerpt:
      'How KSG Di Don links Zimdancehall, Zim hip-hop, and UK diaspora Afro-pop through collaborations with Poptain, Qounfuzed, Holy Ten, and Crystal Rich.',
    body: [
      'Trace KSG Di Don’s discography across Spotify, Apple Music, Audiomack, and Boomplay and a rich collaborative map emerges. On the heavy-hitting single "Kwenya," he linked up with Poptain over production from Tony Kayz and Teemak, balancing street energy with effortless hooks.',
      'With UK-based Zimbabwean star Qounfuzed, the partnership spans vocal features and engineering across "Forever," "Sheka Re-Up," and "Shanje"—plus stepping behind the boards to produce "Georgina" for Qounfuzed and hip-hop heavyweight Holy Ten.',
      'From his 2023 Love Dust EP standout "Handichadzoke" (featuring Crystal Rich) to crowd favorites "Ndiwe Urikudiwa" (with Mr Oyi), "Louder" (with Jnr Spragga), "Wachinja," "Jeri," and "Gara," KSG continues to expand Zimbabwe’s modern sonic footprint.',
    ],
    date: 'Jul 2026',
    author: 'Southern Africa Music Desk',
    image: ASSETS.ytUsatye,
    comments: [],
  },
];

export const INSTAGRAM_GALLERY: GalleryItem[] = [
  {
    id: 'ig-1',
    title: 'Don Nation Capsule — On-Model',
    caption: 'Oversized jet-black combed cotton Don Nation Tee worn on set in Cape Town.',
    image: ASSETS.donNationModel,
    date: 'Nov 2026',
    location: 'Cape Town, South Africa',
  },
  {
    id: 'ig-2',
    title: 'Shamva Festival Live Stage',
    caption: 'Crowd singalong during the Shamva Festival headline set.',
    image: ASSETS.ytShamva,
    date: 'Oct 2026',
    location: 'Shamva, Zimbabwe',
  },
  {
    id: 'ig-3',
    title: 'Versatile KSG Di Don Crew Lookbook',
    caption: 'Back-graphic purple & lime Versatile KSG Di Don tees with the studio family.',
    image: ASSETS.versatileGroup,
    date: 'Nov 2026',
    location: 'Cape Town Studio',
  },
  {
    id: 'ig-4',
    title: 'Usatye Visual Archive (1.6M+ Views)',
    caption: 'Frame from the breakthrough 2024 music video that crossed 1.6 million views.',
    image: ASSETS.ytUsatye,
    date: 'Mar 2024',
    location: 'Harare & Cape Town',
  },
];

