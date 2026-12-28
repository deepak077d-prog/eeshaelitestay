import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACCESS_POINTS,
  AMENITIES,
  HOTEL_INFO,
  POLICIES,
  ROOM_CATEGORIES,
} from '../data/hotelData.ts';
import {
  buildWhatsAppBookingMessage,
  buildWhatsAppBookingUrl,
  calculateNights,
  calculateStayEstimate,
  formatINR,
  getRoomById,
  isHoneypotTriggered,
  validateBookingForm,
  type BookingFormInput,
} from './bookingLogic.ts';

test('formatINR formats Indian rupee amounts cleanly', () => {
  assert.equal(formatINR(1300), '₹1,300');
  assert.equal(formatINR(2500), '₹2,500');
  assert.equal(formatINR(10000), '₹10,000');
});

test('calculateNights handles valid and invalid ranges', () => {
  assert.equal(calculateNights('2026-12-20', '2026-12-23'), 3);
  assert.equal(calculateNights('2026-12-20', '2026-12-21'), 1);
  assert.equal(calculateNights('2026-12-20', '2026-12-20'), 0);
  assert.equal(calculateNights('2026-12-23', '2026-12-20'), 0);
  assert.equal(calculateNights('2026-02-30', '2026-03-02'), 0);
});

test('calculateStayEstimate computes min/max INR total for nights and rooms', () => {
  const estimate = calculateStayEstimate('deluxe-large', 2, 2);
  assert.equal(estimate.nights, 2);
  assert.equal(estimate.roomsCount, 2);
  assert.equal(estimate.minTotal, 2300 * 2 * 2);
  assert.equal(estimate.maxTotal, 2500 * 2 * 2);
  assert.equal(estimate.formattedRange, '₹9,200 – ₹10,000');

  const standardOne = calculateStayEstimate('standard', 1, 1);
  assert.equal(standardOne.formattedRange, '₹1,300 – ₹1,500');
});

test('validateBookingForm catches missing fields, bad dates, and over-capacity guests', () => {
  const emptyResult = validateBookingForm({
    guestName: '',
    phone: '123',
    roomId: 'standard',
    roomsCount: 1,
    checkIn: '2026-12-22',
    checkOut: '2026-12-20',
    adults: 3,
    kids: 3,
    notes: '',
  });
  assert.equal(emptyResult.isValid, false);
  assert.ok(emptyResult.errors.guestName);
  assert.ok(emptyResult.errors.phone);
  assert.ok(emptyResult.errors.checkOut);
  assert.ok(emptyResult.errors.adults);
  assert.ok(emptyResult.errors.kids);

  const validResult = validateBookingForm({
    guestName: 'Karthik Raj',
    phone: '9876543210',
    roomId: 'double-medium',
    roomsCount: 2,
    checkIn: '2026-12-22',
    checkOut: '2026-12-24',
    adults: 4,
    kids: 2,
    notes: 'Arriving around 2 PM',
  });
  assert.equal(validResult.isValid, true);
  assert.equal(Object.keys(validResult.errors).length, 0);

  const spamResult = validateBookingForm({
    guestName: 'Visit https://spam.example',
    phone: '9999999999',
    roomId: 'standard',
    roomsCount: 1,
    checkIn: '2026-12-22',
    checkOut: '2026-12-23',
    adults: 1,
    kids: 0,
    notes: 'x'.repeat(401),
  });
  assert.equal(spamResult.isValid, false);
  assert.ok(spamResult.errors.guestName);
  assert.ok(spamResult.errors.phone);
  assert.ok(spamResult.errors.notes);
  assert.equal(isHoneypotTriggered(''), false);
  assert.equal(isHoneypotTriggered('   '), false);
  assert.equal(isHoneypotTriggered('http://bot.example'), true);
});

test('buildWhatsAppBookingUrl routes to 9500330712 with full encoded booking summary', () => {
  const input: BookingFormInput = {
    guestName: 'Priya Nair',
    phone: '9840012345',
    roomId: 'deluxe-large',
    roomsCount: 1,
    checkIn: '2026-12-25',
    checkOut: '2026-12-27',
    adults: 2,
    kids: 1,
    notes: 'Early arrival inquiry',
  };
  const room = getRoomById(input.roomId);
  const estimate = calculateStayEstimate(input.roomId, 2, 1);
  const url = buildWhatsAppBookingUrl(input, room, estimate);
  const message = buildWhatsAppBookingMessage(input, room, estimate);

  assert.ok(url.startsWith('https://wa.me/919500330712?text='));
  assert.ok(message.includes('Priya Nair'));
  assert.ok(message.includes('Deluxe Large Room'));
  assert.ok(message.includes('₹4,600 – ₹5,000'));
  assert.ok(message.includes('Early arrival inquiry'));
  assert.ok(decodeURIComponent(url.split('?text=')[1]).includes('12:00 PM'));
  assert.ok(decodeURIComponent(url.split('?text=')[1]).includes('11:00 AM'));
});

test('hotelData excludes prohibited amenities and Drive links', () => {
  const serialized = JSON.stringify({
    HOTEL_INFO,
    ROOM_CATEGORIES,
    AMENITIES,
    POLICIES,
    ACCESS_POINTS,
  }).toLowerCase();

  for (const forbidden of [
    'terrace',
    'balcony',
    'dining',
    'kitchen',
    'drive.google.com',
    'view drive',
    'more hotel photos',
  ]) {
    assert.equal(serialized.includes(forbidden), false, `Found forbidden term: ${forbidden}`);
  }
  assert.equal(HOTEL_INFO.phoneDisplay, '9500330712');
  assert.equal(HOTEL_INFO.email, 'eeshaelitestay@gmail.com');
  assert.equal(HOTEL_INFO.totalRooms, 33);
});
