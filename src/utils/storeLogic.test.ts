import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatAudioTime,
  formatTrackDurationCompact,
  calculateTicketPricing,
  validateTicketForm,
  validateContactForm,
  validateCommentInput,
  addCommentToArticle,
  formatCommentCount,
  addItemToBag,
  updateBagItemQuantity,
  calculateBagSummary,
  isValidEmail,
} from './storeLogic';
import { INITIAL_REVIEWS } from '../data/artistData';

test('formatAudioTime formats seconds cleanly and clamps invalid input', () => {
  assert.equal(formatAudioTime(0), '00:00');
  assert.equal(formatAudioTime(198), '03:18');
  assert.equal(formatAudioTime(228), '03:48');
  assert.equal(formatAudioTime(-10), '00:00');
  assert.equal(formatAudioTime(Number.NaN), '00:00');
});

test('formatTrackDurationCompact formats compact durations for tracklists', () => {
  assert.equal(formatTrackDurationCompact(198), '3:18');
  assert.equal(formatTrackDurationCompact(9), '0:09');
});

test('calculateTicketPricing computes unit price, subtotal, fee, and total accurately', () => {
  const summary = calculateTicketPricing(25, 35, 2, 0.08);
  assert.equal(summary.unitPrice, 60);
  assert.equal(summary.subtotal, 120);
  assert.equal(summary.serviceFee, 9.6);
  assert.equal(summary.total, 129.6);
});

test('validateTicketForm rejects empty or invalid fields and accepts valid input', () => {
  const invalid = validateTicketForm({
    fullName: '',
    email: 'bad-email',
    quantity: 0,
    maxAvailable: 10,
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.fullName);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.quantity);

  const valid = validateTicketForm({
    fullName: 'Tinashe Moyo',
    email: 'tinashe@example.com',
    quantity: 2,
    maxAvailable: 10,
  });
  assert.equal(valid.valid, true);
  assert.deepEqual(valid.errors, {});
});

test('validateContactForm enforces name, email, and minimum message length', () => {
  const invalid = validateContactForm({
    name: 'A',
    email: 'nope',
    inquiryType: 'Live Show',
    message: 'Hi',
  });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name);
  assert.ok(invalid.errors.email);
  assert.ok(invalid.errors.message);

  const valid = validateContactForm({
    name: 'Harare Live Promoter',
    email: 'events@harare.co.zw',
    inquiryType: 'Live Tour Booking',
    message: 'Booking KSG Di Don with full live sax ensemble for December festival.',
  });
  assert.equal(valid.valid, true);
  assert.equal(isValidEmail('bookings@ksgdidon.com'), true);
});

test('validateCommentInput and addCommentToArticle append comments immutably', () => {
  assert.equal(validateCommentInput('', 'Nice').valid, false);
  assert.equal(validateCommentInput('Maya', 'Loved Chitekete!').valid, true);

  const targetId = INITIAL_REVIEWS[0].id;
  const beforeCount = INITIAL_REVIEWS[0].comments.length;
  const updated = addCommentToArticle(
    INITIAL_REVIEWS,
    targetId,
    'Tendai C.',
    'Live horns on Pedyo Neni hit differently.',
    'Dec 01, 2026'
  );
  const updatedArticle = updated.find((a) => a.id === targetId);
  assert.equal(updatedArticle?.comments.length, beforeCount + 1);
  assert.equal(updatedArticle?.comments.at(-1)?.author, 'Tendai C.');
  assert.equal(formatCommentCount(0), 'No Comments');
  assert.equal(formatCommentCount(1), '1 Comment');
  assert.equal(formatCommentCount(3), '3 Comments');
});

test('merch shopping bag adds, merges by size, increments, decrements, and totals correctly', () => {
  let bag = addItemToBag([], {
    productId: 'merch-don-nation-tee',
    name: 'Don Nation Tee',
    size: 'L',
    unitPrice: 55,
    image: '/assets/ksg/don-nation-tee-flat.jpg',
  });
  bag = addItemToBag(bag, {
    productId: 'merch-don-nation-tee',
    name: 'Don Nation Tee',
    size: 'L',
    unitPrice: 55,
    image: '/assets/ksg/don-nation-tee-flat.jpg',
  });
  bag = addItemToBag(bag, {
    productId: 'merch-versatile-tee',
    name: 'Versatile KSG Di Don Tee',
    size: 'M',
    unitPrice: 55,
    image: '/assets/ksg/versatile-tee-flat.jpg',
  });

  assert.equal(bag.length, 2);
  assert.deepEqual(calculateBagSummary(bag), { count: 3, subtotal: 165 });

  bag = updateBagItemQuantity(bag, 'merch-versatile-tee::M', -1);
  assert.equal(bag.length, 1);
  assert.deepEqual(calculateBagSummary(bag), { count: 2, subtotal: 110 });
});
