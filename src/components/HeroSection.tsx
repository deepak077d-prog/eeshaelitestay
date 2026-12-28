import { MessageCircle, Phone } from 'lucide-react';
import { HOTEL_INFO, KEY_FACTS } from '../data/hotelData';
import { ResilientImage } from './ResilientImage';

export function HeroSection() {
  return (
    <section id="top" className="border-b border-[#E6E2DA] bg-[#FAF9F6]">
      <div className="mx-auto max-w-6xl px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-14 lg:pb-20 lg:pt-16">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.14em] text-[#8A641E]">
              {HOTEL_INFO.shortLocation} &middot; {HOTEL_INFO.landmark}
            </p>
            <h1 className="mt-4 font-[family-name:var(--font-display)] text-4xl font-semibold leading-[1.1] tracking-tight text-[#171614] sm:text-5xl lg:text-[3.25rem]">
              Calm, well-kept stays on Chennai’s IT corridor.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#524E47] sm:text-lg">
              Welcome to{' '}
              <strong className="font-[family-name:var(--font-brand)] text-[1.12em] font-bold uppercase tracking-[0.03em] text-[#111111]">
                {HOTEL_INFO.name}
              </strong>{' '}
              — 33 air-conditioned rooms in Sholinganallur with free Wi-Fi, on-site parking, lift
              access, power backup, and round-the-clock front desk support for business and family
              stays.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a
                href="#booking"
                className="inline-flex items-center justify-center gap-2 rounded-md bg-[#166534] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#14532D]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                Book via WhatsApp
              </a>
              <a
                href={HOTEL_INFO.phoneTelHref}
                className="inline-flex items-center gap-2 border-b border-transparent px-1 py-2 text-sm font-medium text-[#171614] transition-colors hover:border-[#8A641E] hover:text-[#8A641E]"
              >
                <Phone className="h-4 w-4 text-[#8A641E]" aria-hidden="true" />
                <span className="font-[family-name:var(--font-mono)] tabular-nums">
                  Call {HOTEL_INFO.phoneDisplay}
                </span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-lg border border-[#E6E2DA] bg-white">
              <ResilientImage
                src={HOTEL_INFO.heroImage}
                alt={HOTEL_INFO.heroImageAlt}
                loading="eager"
                fetchPriority="high"
                className="aspect-[4/3] w-full object-cover object-center"
                fallbackLabel="Eesha Elite Stay guest room"
              />
            </div>
          </div>
        </div>

        <dl className="mt-12 grid grid-cols-2 gap-x-6 gap-y-6 border-t border-[#E6E2DA] pt-8 sm:grid-cols-4 lg:mt-16">
          {KEY_FACTS.map((fact) => (
            <div key={fact.label}>
              <dt className="text-xs font-medium uppercase tracking-[0.08em] text-[#524E47]">
                {fact.label}
              </dt>
              <dd className="mt-1.5 font-[family-name:var(--font-mono)] text-xl font-medium tracking-tight text-[#171614] tabular-nums sm:text-2xl">
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
