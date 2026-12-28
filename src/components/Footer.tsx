import { HOTEL_INFO } from '../data/hotelData';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-white pt-12 pb-24 sm:pt-14 md:pb-14">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-8 border-b border-[#E6E2DA] pb-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <a href="#top" className="inline-flex items-center gap-3 text-[#111111]">
              <img
                src={HOTEL_INFO.logo}
                alt={HOTEL_INFO.logoAlt}
                loading="lazy"
                decoding="async"
                className="h-11 w-11 shrink-0 object-contain"
              />
              <span className="font-[family-name:var(--font-display)] text-xl font-bold uppercase tracking-[0.04em] text-[#111111]">
                {HOTEL_INFO.name}
              </span>
            </a>
            <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#524E47]">
              {HOTEL_INFO.address}
            </p>
            <p className="mt-1 text-xs text-[#524E47]">{HOTEL_INFO.landmark}</p>
          </div>

          <div className="lg:col-span-3">
            <h2 className="font-[family-name:var(--font-sans)] text-xs font-semibold uppercase tracking-[0.12em] text-[#171614]">
              Explore
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#524E47]">
              <li>
                <a href="#rooms" className="hover:text-[#171614]">
                  Rooms &amp; Rates
                </a>
              </li>
              <li>
                <a href="#amenities" className="hover:text-[#171614]">
                  Amenities &amp; Policies
                </a>
              </li>
              <li>
                <a href="#booking" className="hover:text-[#171614]">
                  WhatsApp Booking
                </a>
              </li>
              <li>
                <a href="#location" className="hover:text-[#171614]">
                  Location
                </a>
              </li>
            </ul>
          </div>

          <div className="lg:col-span-4">
            <h2 className="font-[family-name:var(--font-sans)] text-xs font-semibold uppercase tracking-[0.12em] text-[#171614]">
              Reservations
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-[#524E47]">
              <li>
                <a
                  href={HOTEL_INFO.phoneTelHref}
                  className="font-[family-name:var(--font-mono)] text-[#171614] tabular-nums hover:text-[#8A641E]"
                >
                  {HOTEL_INFO.phoneIntlDisplay}
                </a>
              </li>
              <li>
                <a
                  href={HOTEL_INFO.whatsappBaseHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#166534]"
                >
                  WhatsApp Booking ({HOTEL_INFO.phoneDisplay})
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${HOTEL_INFO.email}`}
                  className="break-all hover:text-[#171614]"
                >
                  {HOTEL_INFO.email}
                </a>
              </li>
              <li className="pt-1 text-xs">
                Check-in {HOTEL_INFO.checkInTime} &middot; Check-out {HOTEL_INFO.checkOutTime}
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 pt-6 text-xs text-[#524E47] sm:flex-row sm:items-center">
          <p>
            &copy; {year} {HOTEL_INFO.name}. All rights reserved.
          </p>
          <p>{HOTEL_INFO.shortLocation} &middot; {HOTEL_INFO.totalRooms} Air-Conditioned Rooms</p>
        </div>
      </div>
    </footer>
  );
}
