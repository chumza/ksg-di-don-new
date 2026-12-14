import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSubscribersCsv,
  calculateAdminKpis,
  managedArticleToPublicArticle,
  managedMerchToPublicProduct,
  slugifyDocId,
  validateArticleInput,
  validateMerchInput,
  validateShowInput,
  validateTrackInput,
  ID_PATTERN,
} from './adminLogic';

test('slugifyDocId produces Firestore-safe document IDs matching blueprint pattern', () => {
  const id = slugifyDocId('track', 'Summer Time (ft. KiddoTakeOver)!!');
  assert.ok(ID_PATTERN.test(id));
  assert.ok(id.startsWith('track-summer-time'));
  assert.ok(id.length <= 96);
});

test('validateTrackInput enforces duration, bpm, and required string boundaries', () => {
  const bad = validateTrackInput({
    title: '',
    artist: '',
    subtitle: '',
    releaseDate: 'X',
    durationSec: 5,
    coverImage: '',
    spotifyUrl: '',
    bpm: 300,
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.title);
  assert.ok(bad.errors.durationSec);
  assert.ok(bad.errors.bpm);

  const ok = validateTrackInput({
    title: 'Chitekete',
    artist: 'KSG Di Don',
    subtitle: 'Cape Town Afro-pop lead single.',
    releaseDate: 'Nov 2026',
    durationSec: 198,
    coverImage: '/assets/ksg/chitekete-cover.webp',
    spotifyUrl: 'https://open.spotify.com/track/6WGCCAs9rAaMBMYHJkDhdF',
    bpm: 102,
  });
  assert.equal(ok.valid, true);
});

test('validateShowInput, validateMerchInput, and validateArticleInput enforce blueprint constraints', () => {
  assert.equal(
    validateShowInput({
      day: '',
      monthYear: 'De',
      title: 'A',
      venue: 'X',
      time: '',
      basePrice: -5,
      availableSeats: -1,
    }).valid,
    false
  );
  assert.equal(
    validateShowInput({
      day: '19',
      monthYear: 'December, 2026',
      title: 'Harare Homecoming',
      venue: 'Harare Gardens',
      time: 'Doors 19:00',
      basePrice: 25,
      availableSeats: 80,
    }).valid,
    true
  );

  assert.equal(
    validateMerchInput({
      name: 'X',
      price: 0,
      description: 'Hi',
      stockCount: -2,
      primaryImage: '',
    }).valid,
    false
  );
  assert.equal(
    validateMerchInput({
      name: 'Don Nation Tee',
      price: 55,
      description: 'Heavyweight jet-black cotton boxy tee.',
      stockCount: 40,
      primaryImage: '/assets/ksg/don-nation-tee-flat.jpg',
    }).valid,
    true
  );

  assert.equal(
    validateArticleInput({
      category: 'A',
      title: 'Hi',
      excerpt: 'Short',
      bodyText: 'Too short',
      date: 'No',
      author: 'A',
      image: '',
    }).valid,
    false
  );
});

test('calculateAdminKpis excludes cancelled orders and computes revenue accurately', () => {
  const kpis = calculateAdminKpis({
    tracks: [
      {
        id: 't1',
        title: 'Chitekete',
        artist: 'KSG',
        subtitle: 'Single',
        releaseDate: 'Nov 2026',
        durationSec: 198,
        coverImage: '/a.jpg',
        spotifyUrl: 'https://open.spotify.com',
        bpm: 102,
        rootFreq: 65,
        mood: 'velvet',
        category: 'single',
        featured: true,
        orderIndex: 0,
      },
    ],
    shows: [
      {
        id: 's1',
        day: '19',
        monthYear: 'Dec 2026',
        title: 'Harare Live',
        venue: 'Harare Gardens',
        time: '19:00',
        status: 'On Sale',
        ctaLabel: 'Get Tickets',
        basePrice: 25,
        availableSeats: 80,
        orderIndex: 0,
      },
      {
        id: 's2',
        day: '20',
        monthYear: 'Dec 2026',
        title: 'Sold Out Show',
        venue: 'Cape Town',
        time: '20:00',
        status: 'Sold Out',
        ctaLabel: 'Sold Out',
        basePrice: 30,
        availableSeats: 0,
        orderIndex: 1,
      },
    ],
    bookings: [
      {
        id: 'b1',
        name: 'Promoter',
        email: 'a@b.com',
        inquiryType: 'Festival',
        message: 'Booking message for Harare.',
        status: 'new',
        adminNote: '',
        createdAtMs: 1000,
      },
      {
        id: 'b2',
        name: 'Old',
        email: 'c@d.com',
        inquiryType: 'Press',
        message: 'Archived interview note.',
        status: 'archived',
        adminNote: '',
        createdAtMs: 1000,
      },
    ],
    ticketOrders: [
      {
        id: 'to1',
        reference: 'KSG-19-1001',
        showId: 's1',
        showTitle: 'Harare Live',
        tierName: 'VIP',
        quantity: 2,
        totalAmount: 129.6,
        fullName: 'Tendai',
        email: 't@zw.com',
        status: 'confirmed',
        createdAtMs: 1000,
      },
      {
        id: 'to2',
        reference: 'KSG-19-1002',
        showId: 's1',
        showTitle: 'Harare Live',
        tierName: 'GA',
        quantity: 3,
        totalAmount: 81,
        fullName: 'Cancelled User',
        email: 'x@zw.com',
        status: 'cancelled',
        createdAtMs: 1000,
      },
    ],
    merchOrders: [
      {
        id: 'mo1',
        reference: 'DON-1234',
        customerName: 'Tariro',
        customerEmail: 'tariro@za.com',
        shippingCity: 'Cape Town',
        itemsSummary: 'Don Nation Tee (L) x2',
        itemCount: 2,
        subtotal: 110,
        status: 'reserved',
        createdAtMs: 1000,
      },
    ],
    subscribers: [
      { id: 'sub1', email: 'fan@ksgdidon.com', source: 'dispatch', createdAtMs: 1700000000000 },
    ],
  });

  assert.equal(kpis.totalReleases, 1);
  assert.equal(kpis.activeShows, 1);
  assert.equal(kpis.openBookings, 1);
  assert.equal(kpis.totalTicketsSold, 2);
  assert.equal(kpis.totalTicketRevenue, 129.6);
  assert.equal(kpis.totalMerchRevenue, 110);
  assert.equal(kpis.subscriberCount, 1);
});

test('public adapters and CSV builder transform records cleanly', () => {
  const product = managedMerchToPublicProduct({
    id: 'm1',
    name: 'Don Nation Tee',
    price: 55,
    description: 'Boxy cotton tee',
    stockCount: 25,
    active: true,
    primaryImage: '/a.jpg',
    primaryLabel: 'Flat-Lay',
    primaryAlt: 'Front',
    secondaryImage: '/b.jpg',
    secondaryLabel: 'On-Model',
    secondaryAlt: 'Model',
  });
  assert.equal(product.views.length, 2);
  assert.equal(product.views[1].label, 'On-Model');

  const article = managedArticleToPublicArticle({
    id: 'a1',
    category: 'Radio',
    title: 'Star FM Session',
    excerpt: 'Live interview on 326Express.',
    bodyText: 'Paragraph one.\n\nParagraph two.',
    date: 'Nov 2026',
    author: 'Desk',
    image: '/img.jpg',
    published: true,
    orderIndex: 0,
  });
  assert.deepEqual(article.body, ['Paragraph one.', 'Paragraph two.']);

  const csv = buildSubscribersCsv([
    { id: 's1', email: 'fan@ksgdidon.com', source: 'website,footer', createdAtMs: 1700000000000 },
  ]);
  assert.ok(csv.includes('"website,footer"'));
});
