import { MessageCircle, Phone } from 'lucide-react';
import { HOTEL_INFO } from '../data/hotelData';

export function MobileStickyBar() {
  return (
    <div
      className="fixed inset-x-0 bottom-0 z-40 border-t border-[#E6E2DA] bg-white/95 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-4px_20px_rgba(23,22,20,0.08)] backdrop-blur-sm md:hidden"
      role="region"
      aria-label="Quick contact actions"
    >
      <div className="mx-auto grid max-w-md grid-cols-2 gap-3">
        <a
          href={HOTEL_INFO.phoneTelHref}
          aria-label={`Call Now ${HOTEL_INFO.phoneDisplay}`}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#171614] px-3 py-2.5 text-sm font-semibold text-white transition-colors active:bg-[#8A641E]"
        >
          <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Call Now</span>
        </a>
        <a
          href={HOTEL_INFO.whatsappBaseHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`WhatsApp Us on ${HOTEL_INFO.phoneDisplay}`}
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-md bg-[#166534] px-3 py-2.5 text-sm font-semibold text-white transition-colors active:bg-[#14532d]"
        >
          <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>WhatsApp Us</span>
        </a>
      </div>
    </div>
  );
}
