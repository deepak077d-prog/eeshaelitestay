import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Mail, MessageCircle, Phone } from 'lucide-react';
import { HOTEL_INFO, ROOM_CATEGORIES, type RoomId } from '../data/hotelData';
import {
  buildWhatsAppBookingUrl,
  calculateNights,
  calculateStayEstimate,
  getDefaultBookingDates,
  getRoomById,
  isHoneypotTriggered,
  validateBookingForm,
  type BookingFormInput,
} from '../utils/bookingLogic';

interface BookingSectionProps {
  selectedRoomId: RoomId;
  onRoomChange: (roomId: RoomId) => void;
}

export function BookingSection({ selectedRoomId, onRoomChange }: BookingSectionProps) {
  const defaultDates = useMemo(() => getDefaultBookingDates(), []);

  const [form, setForm] = useState<BookingFormInput>({
    guestName: '',
    phone: '',
    roomId: selectedRoomId,
    roomsCount: 1,
    checkIn: defaultDates.checkIn,
    checkOut: defaultDates.checkOut,
    adults: 2,
    kids: 0,
    notes: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof BookingFormInput, string>>>({});
  const [honeypot, setHoneypot] = useState('');

  useEffect(() => {
    setForm((prev) => (prev.roomId === selectedRoomId ? prev : { ...prev, roomId: selectedRoomId }));
  }, [selectedRoomId]);

  const activeRoom = useMemo(() => getRoomById(form.roomId), [form.roomId]);
  const nights = useMemo(
    () => calculateNights(form.checkIn, form.checkOut),
    [form.checkIn, form.checkOut]
  );
  const estimate = useMemo(
    () => calculateStayEstimate(form.roomId, nights, form.roomsCount),
    [form.roomId, nights, form.roomsCount]
  );

  const updateField = <K extends keyof BookingFormInput>(key: K, value: BookingFormInput[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
    if (key === 'roomId') {
      onRoomChange(value as RoomId);
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isHoneypotTriggered(honeypot)) {
      setHoneypot('');
      return;
    }
    const validation = validateBookingForm(form);
    if (!validation.isValid) {
      setErrors(validation.errors);
      return;
    }

    const room = getRoomById(form.roomId);
    const stayNights = calculateNights(form.checkIn, form.checkOut);
    const stayEstimate = calculateStayEstimate(form.roomId, stayNights, form.roomsCount);
    const url = buildWhatsAppBookingUrl(form, room, stayEstimate);

    setErrors({});

    const whatsappLink = document.createElement('a');
    whatsappLink.href = url;
    whatsappLink.target = '_blank';
    whatsappLink.rel = 'noopener noreferrer';
    document.body.appendChild(whatsappLink);
    whatsappLink.click();
    whatsappLink.remove();
  };

  return (
    <section id="booking" className="border-b border-[#E6E2DA] bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="max-w-2xl">
          <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.14em] text-[#8A641E]">
            Direct Reservation
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[#171614] sm:text-4xl">
            Request a booking via WhatsApp
          </h2>
          <p className="mt-3 text-base leading-relaxed text-[#524E47]">
            Fill in your stay details below to send your booking request directly to{' '}
            <span className="font-[family-name:var(--font-mono)] font-medium text-[#171614] tabular-nums">
              {HOTEL_INFO.phoneDisplay}
            </span>{' '}
            on WhatsApp, or call us directly to check immediate availability.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="rounded-lg border border-[#E6E2DA] bg-[#FAF9F6] p-6 sm:p-8"
            >
              {/* Off-screen honeypot field to catch automated spam bots */}
              <div className="sr-only" aria-hidden="true">
                <label htmlFor="booking-website">Website</label>
                <input
                  id="booking-website"
                  name="website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(event) => setHoneypot(event.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="booking-name"
                    className="block text-sm font-medium text-[#171614]"
                  >
                    Full name
                  </label>
                  <input
                    id="booking-name"
                    name="guestName"
                    type="text"
                    required
                    maxLength={80}
                    autoComplete="name"
                    placeholder="e.g., Arjun Kumar"
                    value={form.guestName}
                    onChange={(event) => updateField('guestName', event.target.value)}
                    aria-invalid={Boolean(errors.guestName)}
                    className="mt-1.5 w-full rounded-md border border-[#D6D0C4] bg-white px-3.5 py-2.5 text-sm text-[#171614] placeholder:text-[#78716C] focus:border-[#8A641E] focus:bg-white focus:outline-none"
                  />
                  {errors.guestName && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#991B1B]">
                      {errors.guestName}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-phone"
                    className="block text-sm font-medium text-[#171614]"
                  >
                    Mobile number
                  </label>
                  <input
                    id="booking-phone"
                    name="phone"
                    type="tel"
                    inputMode="tel"
                    required
                    maxLength={16}
                    autoComplete="tel"
                    placeholder="10-digit mobile number"
                    value={form.phone}
                    onChange={(event) => updateField('phone', event.target.value)}
                    aria-invalid={Boolean(errors.phone)}
                    className="mt-1.5 w-full rounded-md border border-[#D6D0C4] bg-white px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-sm text-[#171614] tabular-nums placeholder:font-[family-name:var(--font-sans)] placeholder:text-[#78716C] focus:border-[#8A641E] focus:bg-white focus:outline-none"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#991B1B]">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-room"
                    className="block text-sm font-medium text-[#171614]"
                  >
                    Room category
                  </label>
                  <select
                    id="booking-room"
                    name="roomId"
                    value={form.roomId}
                    onChange={(event) => updateField('roomId', event.target.value as RoomId)}
                    className="mt-1.5 w-full rounded-md border border-[#D6D0C4] bg-white px-3.5 py-2.5 pr-8 text-sm text-[#171614] focus:border-[#8A641E] focus:bg-white focus:outline-none"
                  >
                    {ROOM_CATEGORIES.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.shortName} ({room.rateLabel})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="booking-rooms-count"
                    className="block text-sm font-medium text-[#171614]"
                  >
                    Number of rooms
                  </label>
                  <input
                    id="booking-rooms-count"
                    name="roomsCount"
                    type="number"
                    min={1}
                    max={HOTEL_INFO.totalRooms}
                    value={form.roomsCount}
                    onChange={(event) =>
                      updateField('roomsCount', Math.max(1, Number(event.target.value) || 1))
                    }
                    aria-invalid={Boolean(errors.roomsCount)}
                    className="mt-1.5 w-full rounded-md border border-[#D6D0C4] bg-white px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-sm text-[#171614] tabular-nums focus:border-[#8A641E] focus:bg-white focus:outline-none"
                  />
                  {errors.roomsCount && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#991B1B]">
                      {errors.roomsCount}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-checkin"
                    className="block text-sm font-medium text-[#171614]"
                  >
                    Check-in date ({HOTEL_INFO.checkInTime})
                  </label>
                  <input
                    id="booking-checkin"
                    name="checkIn"
                    type="date"
                    value={form.checkIn}
                    onChange={(event) => updateField('checkIn', event.target.value)}
                    aria-invalid={Boolean(errors.checkIn)}
                    className="mt-1.5 w-full rounded-md border border-[#D6D0C4] bg-white px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-sm text-[#171614] tabular-nums focus:border-[#8A641E] focus:bg-white focus:outline-none"
                  />
                  {errors.checkIn && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#991B1B]">
                      {errors.checkIn}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-checkout"
                    className="block text-sm font-medium text-[#171614]"
                  >
                    Check-out date ({HOTEL_INFO.checkOutTime})
                  </label>
                  <input
                    id="booking-checkout"
                    name="checkOut"
                    type="date"
                    value={form.checkOut}
                    onChange={(event) => updateField('checkOut', event.target.value)}
                    aria-invalid={Boolean(errors.checkOut)}
                    className="mt-1.5 w-full rounded-md border border-[#D6D0C4] bg-white px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-sm text-[#171614] tabular-nums focus:border-[#8A641E] focus:bg-white focus:outline-none"
                  />
                  {errors.checkOut && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#991B1B]">
                      {errors.checkOut}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-adults"
                    className="block text-sm font-medium text-[#171614]"
                  >
                    Adults (max {activeRoom.maxAdults} per room)
                  </label>
                  <input
                    id="booking-adults"
                    name="adults"
                    type="number"
                    min={1}
                    max={form.roomsCount * activeRoom.maxAdults}
                    value={form.adults}
                    onChange={(event) => updateField('adults', Number(event.target.value))}
                    aria-invalid={Boolean(errors.adults)}
                    className="mt-1.5 w-full rounded-md border border-[#D6D0C4] bg-white px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-sm text-[#171614] tabular-nums focus:border-[#8A641E] focus:bg-white focus:outline-none"
                  />
                  {errors.adults && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#991B1B]">
                      {errors.adults}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="booking-kids"
                    className="block text-sm font-medium text-[#171614]"
                  >
                    Kids (max {activeRoom.maxKids} per room)
                  </label>
                  <input
                    id="booking-kids"
                    name="kids"
                    type="number"
                    min={0}
                    max={form.roomsCount * activeRoom.maxKids}
                    value={form.kids}
                    onChange={(event) => updateField('kids', Number(event.target.value))}
                    aria-invalid={Boolean(errors.kids)}
                    className="mt-1.5 w-full rounded-md border border-[#D6D0C4] bg-white px-3.5 py-2.5 font-[family-name:var(--font-mono)] text-sm text-[#171614] tabular-nums focus:border-[#8A641E] focus:bg-white focus:outline-none"
                  />
                  {errors.kids && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#991B1B]">
                      {errors.kids}
                    </p>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label
                    htmlFor="booking-notes"
                    className="block text-sm font-medium text-[#171614]"
                  >
                    Arrival time or special requests (optional)
                  </label>
                  <textarea
                    id="booking-notes"
                    name="notes"
                    rows={3}
                    maxLength={400}
                    placeholder="e.g., Late evening arrival or parking needed"
                    value={form.notes}
                    onChange={(event) => updateField('notes', event.target.value)}
                    aria-invalid={Boolean(errors.notes)}
                    className="mt-1.5 w-full resize-none rounded-md border border-[#D6D0C4] bg-white px-3.5 py-2.5 text-sm text-[#171614] placeholder:text-[#78716C] focus:border-[#8A641E] focus:bg-white focus:outline-none"
                  />
                  {errors.notes && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#991B1B]">
                      {errors.notes}
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-6 flex flex-col gap-4 border-t border-[#E6E2DA] pt-6 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.08em] text-[#524E47]">
                    Estimated Tariff ({nights > 0 ? `${nights} ${nights === 1 ? 'night' : 'nights'}` : 'select dates'} &middot; {estimate.roomsCount} {estimate.roomsCount === 1 ? 'room' : 'rooms'})
                  </p>
                  <p className="mt-1 font-[family-name:var(--font-mono)] text-xl font-medium text-[#171614] tabular-nums">
                    {estimate.formattedRange}
                  </p>
                </div>

                <button
                  type="submit"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-md bg-[#166534] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#14532D]"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Send Booking on WhatsApp
                </button>
              </div>
            </form>
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-lg border border-[#E6E2DA] bg-[#FAF9F6] p-6 sm:p-7">
              <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.14em] text-[#8A641E]">
                Front Desk Contact
              </p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold text-[#171614]">
                Call or message directly
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#524E47]">
                Prefer to confirm by phone or send a quick message? Our reception team handles
                reservations and room availability directly.
              </p>

              <div className="mt-6 flex flex-col gap-3">
                <a
                  href={HOTEL_INFO.phoneTelHref}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-[#171614] px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-[#8A641E]"
                >
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <span className="font-[family-name:var(--font-mono)] tabular-nums">
                    Call {HOTEL_INFO.phoneDisplay}
                  </span>
                </a>
                <a
                  href={HOTEL_INFO.whatsappBaseHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#166534] bg-white px-4 py-3 text-sm font-medium text-[#166534] transition-colors hover:bg-[#166534]/5"
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  Chat on WhatsApp
                </a>
              </div>

              <dl className="mt-6 divide-y divide-[#E6E2DA] border-t border-[#E6E2DA] text-sm">
                <div className="py-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[#524E47]">
                    Phone / WhatsApp
                  </dt>
                  <dd className="mt-1 font-[family-name:var(--font-mono)] font-medium text-[#171614] tabular-nums">
                    <a href={HOTEL_INFO.phoneTelHref} className="hover:text-[#8A641E]">
                      {HOTEL_INFO.phoneIntlDisplay}
                    </a>
                  </dd>
                </div>
                <div className="py-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[#524E47]">
                    Email
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={`mailto:${HOTEL_INFO.email}`}
                      className="inline-flex items-center gap-1.5 break-all font-medium text-[#171614] hover:text-[#8A641E]"
                    >
                      <Mail className="h-3.5 w-3.5 shrink-0 text-[#8A641E]" aria-hidden="true" />
                      {HOTEL_INFO.email}
                    </a>
                  </dd>
                </div>
                <div className="pt-4">
                  <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[#524E47]">
                    Check-in / Check-out
                  </dt>
                  <dd className="mt-1 font-[family-name:var(--font-mono)] text-[#171614] tabular-nums">
                    {HOTEL_INFO.checkInTime} – {HOTEL_INFO.checkOutTime}
                  </dd>
                </div>
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
