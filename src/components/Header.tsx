import { useEffect, useState } from 'react';
import { Menu, MessageCircle, Phone, X } from 'lucide-react';
import { HOTEL_INFO } from '../data/hotelData';

const NAV_LINKS = [
  { label: 'Rooms', href: '#rooms' },
  { label: 'Amenities', href: '#amenities' },
  { label: 'Location', href: '#location' },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E6E2DA] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[76px] max-w-6xl items-center justify-between gap-3 px-4 sm:h-[92px] sm:gap-6 sm:px-8">
        {/* Zone 1: Brand Emblem + Wordmark */}
        <a
          href="#top"
          className="flex shrink-0 items-center gap-2 whitespace-nowrap text-[#111111] transition-opacity hover:opacity-85 sm:gap-3"
        >
          <img
            src={HOTEL_INFO.logo}
            alt={HOTEL_INFO.logoAlt}
            decoding="async"
            className="h-11 w-11 shrink-0 object-contain sm:h-14 sm:w-14"
          />
          <span className="font-[family-name:var(--font-display)] text-[1.2rem] font-bold uppercase tracking-[0.03em] text-[#111111] sm:text-[1.75rem] lg:text-[2rem]">
            {HOTEL_INFO.name}
          </span>
        </a>

        {/* Zone 2: Concise Navigation */}
        <nav aria-label="Primary" className="hidden items-center gap-8 md:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="whitespace-nowrap shrink-0 text-sm font-medium text-[#524E47] transition-colors hover:text-[#171614]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary CTA */}
        <div className="hidden shrink-0 items-center md:flex">
          <a
            href="#booking"
            className="whitespace-nowrap shrink-0 rounded-md bg-[#171614] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#8A641E]"
          >
            Book Now
          </a>
        </div>

        {/* Mobile Drawer Trigger */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="mobile-navigation"
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-md border border-[#E6E2DA] text-[#171614] transition-colors hover:bg-[#F3F0EA] md:hidden"
        >
          {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {/* Mobile Navigation Drawer */}
      {menuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile"
          className="border-t border-[#E6E2DA] bg-white px-5 pb-6 pt-4 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="rounded-md px-3 py-2.5 text-base font-medium text-[#171614] transition-colors hover:bg-[#F3F0EA]"
              >
                {link.label}
              </a>
            ))}
          </div>
          <div className="mt-4 flex flex-col gap-2.5 border-t border-[#E6E2DA] pt-4">
            <a
              href="#booking"
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-md bg-[#166534] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#14532D]"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Book via WhatsApp
            </a>
            <a
              href={HOTEL_INFO.phoneTelHref}
              onClick={() => setMenuOpen(false)}
              className="inline-flex items-center justify-center gap-2 rounded-md border border-[#D6D0C4] bg-white px-4 py-2.5 text-sm font-medium text-[#171614] transition-colors hover:bg-[#F3F0EA]"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Call {HOTEL_INFO.phoneDisplay}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
