import { HOTEL_INFO, ROOM_CATEGORIES, type RoomCategory, type RoomId } from '../data/hotelData.ts';

export interface BookingFormInput {
  guestName: string;
  phone: string;
  roomId: RoomId;
  roomsCount: number;
  checkIn: string;
  checkOut: string;
  adults: number;
  kids: number;
  notes: string;
}

export interface StayEstimate {
  nights: number;
  roomsCount: number;
  minTotal: number;
  maxTotal: number;
  formattedRange: string;
}

export interface ValidationResult {
  isValid: boolean;
  errors: Partial<Record<keyof BookingFormInput, string>>;
}

export function formatINR(amount: number): string {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

export function getRoomById(roomId: RoomId): RoomCategory {
  return ROOM_CATEGORIES.find((room) => room.id === roomId) ?? ROOM_CATEGORIES[0];
}

export function parseIsoDate(dateStr: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  ) {
    return null;
  }
  return date;
}

export function calculateNights(checkIn: string, checkOut: string): number {
  const start = parseIsoDate(checkIn);
  const end = parseIsoDate(checkOut);
  if (!start || !end) return 0;
  const diffMs = end.getTime() - start.getTime();
  if (diffMs <= 0) return 0;
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

export function calculateStayEstimate(
  roomId: RoomId,
  nights: number,
  roomsCount: number
): StayEstimate {
  const room = getRoomById(roomId);
  const safeNights = Math.max(0, Math.floor(nights));
  const safeRooms = Math.max(1, Math.min(HOTEL_INFO.totalRooms, Math.floor(roomsCount || 1)));

  const minTotal = room.minRate * safeNights * safeRooms;
  const maxTotal = room.maxRate * safeNights * safeRooms;

  const formattedRange =
    safeNights > 0 ? `${formatINR(minTotal)} – ${formatINR(maxTotal)}` : `${formatINR(room.minRate)} – ${formatINR(room.maxRate)} / day`;

  return {
    nights: safeNights,
    roomsCount: safeRooms,
    minTotal,
    maxTotal,
    formattedRange,
  };
}

export function formatReadableDate(dateStr: string): string {
  const parsed = parseIsoDate(dateStr);
  if (!parsed) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function getDefaultBookingDates(now: Date = new Date()): { checkIn: string; checkOut: string } {
  const toIso = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };
  const checkInDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const checkOutDate = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return {
    checkIn: toIso(checkInDate),
    checkOut: toIso(checkOutDate),
  };
}

export function normalizeDigits(value: string): string {
  return value.replace(/\D/g, '');
}

export function isHoneypotTriggered(honeypotValue: string): boolean {
  return honeypotValue.trim().length > 0;
}

export function validateBookingForm(input: BookingFormInput): ValidationResult {
  const errors: Partial<Record<keyof BookingFormInput, string>> = {};

  const trimmedName = input.guestName.trim();
  if (!trimmedName || trimmedName.length < 2) {
    errors.guestName = 'Please enter your full name.';
  } else if (trimmedName.length > 80) {
    errors.guestName = 'Name must be 80 characters or fewer.';
  } else if (/https?:\/\/|www\./i.test(trimmedName)) {
    errors.guestName = 'Please enter a valid name without links.';
  }

  const phoneDigits = normalizeDigits(input.phone);
  if (
    phoneDigits.length < 10 ||
    phoneDigits.length > 13 ||
    /^(\d)\1+$/.test(phoneDigits)
  ) {
    errors.phone = 'Please enter a valid 10-digit mobile number.';
  }

  const checkInDate = parseIsoDate(input.checkIn);
  if (!checkInDate) {
    errors.checkIn = 'Please select a valid check-in date.';
  }

  const checkOutDate = parseIsoDate(input.checkOut);
  if (!checkOutDate) {
    errors.checkOut = 'Please select a valid check-out date.';
  } else if (checkInDate && calculateNights(input.checkIn, input.checkOut) <= 0) {
    errors.checkOut = 'Check-out date must be after check-in date.';
  }

  const roomsCount = Math.floor(input.roomsCount);
  if (!Number.isFinite(roomsCount) || roomsCount < 1 || roomsCount > HOTEL_INFO.totalRooms) {
    errors.roomsCount = `Choose between 1 and ${HOTEL_INFO.totalRooms} rooms.`;
  }

  const room = getRoomById(input.roomId);
  const maxTotalAdults = Math.max(1, roomsCount) * room.maxAdults;
  const maxTotalKids = Math.max(1, roomsCount) * room.maxKids;

  if (!Number.isFinite(input.adults) || input.adults < 1 || input.adults > maxTotalAdults) {
    errors.adults = `Maximum ${room.maxAdults} adults per room (${maxTotalAdults} total for selected rooms).`;
  }

  if (!Number.isFinite(input.kids) || input.kids < 0 || input.kids > maxTotalKids) {
    errors.kids = `Maximum ${room.maxKids} kids per room (${maxTotalKids} total for selected rooms).`;
  }

  if (input.notes.trim().length > 400) {
    errors.notes = 'Special requests must be 400 characters or fewer.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildWhatsAppBookingMessage(
  input: BookingFormInput,
  room: RoomCategory,
  estimate: StayEstimate
): string {
  const lines = [
    `Hello ${HOTEL_INFO.name}, I would like to request a room booking.`,
    '',
    `Guest Name: ${input.guestName.trim()}`,
    `Phone: ${input.phone.trim()}`,
    `Room Type: ${room.name} (${room.rateLabel}/day)`,
    `Rooms: ${estimate.roomsCount}`,
    `Check-in: ${formatReadableDate(input.checkIn)} (${HOTEL_INFO.checkInTime})`,
    `Check-out: ${formatReadableDate(input.checkOut)} (${HOTEL_INFO.checkOutTime})`,
    `Duration: ${estimate.nights} ${estimate.nights === 1 ? 'night' : 'nights'}`,
    `Guests: ${input.adults} ${input.adults === 1 ? 'adult' : 'adults'}, ${input.kids} ${input.kids === 1 ? 'kid' : 'kids'}`,
    `Estimated Total: ${estimate.formattedRange}`,
  ];

  const trimmedNotes = input.notes.trim();
  if (trimmedNotes) {
    lines.push(`Notes: ${trimmedNotes}`);
  }

  lines.push('', 'Please confirm availability and final tariff. Thank you.');
  return lines.join('\n');
}

export function buildWhatsAppBookingUrl(
  input: BookingFormInput,
  room: RoomCategory,
  estimate: StayEstimate,
  whatsappDigits: string = HOTEL_INFO.whatsappDigits
): string {
  const message = buildWhatsAppBookingMessage(input, room, estimate);
  return `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(message)}`;
}
