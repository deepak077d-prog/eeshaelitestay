import { useState } from 'react';
import { Check, Copy, MapPin, Phone } from 'lucide-react';
import { ACCESS_POINTS, HOTEL_INFO } from '../data/hotelData';
import { GoogleMapNearby } from './GoogleMapNearby';
import { ResilientImage } from './ResilientImage';

export function LocationSection() {
  const [copiedAddress, setCopiedAddress] = useState(false);

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(`${HOTEL_INFO.name}, ${HOTEL_INFO.address}`);
      setCopiedAddress(true);
      setTimeout(() => setCopiedAddress(false), 2500);
    } catch {
      setCopiedAddress(false);
    }
  };

  return (
    <section id="location" className="border-b border-[#E6E2DA] bg-[#FAF9F6] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-6">
            <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.14em] text-[#8A641E]">
              Location &amp; Access
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[#171614] sm:text-4xl">
              Find us in Sholinganallur
            </h2>

            <div className="mt-5 flex items-start gap-3 text-base leading-relaxed text-[#171614]">
              <MapPin className="mt-1 h-5 w-5 shrink-0 text-[#8A641E]" aria-hidden="true" />
              <div>
                <p className="font-medium">{HOTEL_INFO.address}</p>
                <p className="mt-1 text-sm text-[#524E47]">{HOTEL_INFO.landmark}</p>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleCopyAddress}
                className="inline-flex items-center gap-2 rounded-md border border-[#D6D0C4] bg-white px-4 py-2.5 text-sm font-medium text-[#171614] transition-colors hover:bg-[#F3F0EA]"
              >
                {copiedAddress ? (
                  <>
                    <Check className="h-4 w-4 text-[#166534]" aria-hidden="true" />
                    Address copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 text-[#8A641E]" aria-hidden="true" />
                    Copy address
                  </>
                )}
              </button>
              <a
                href={HOTEL_INFO.phoneTelHref}
                className="inline-flex items-center gap-2 rounded-md bg-[#171614] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#8A641E]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span className="font-[family-name:var(--font-mono)] tabular-nums">
                  {HOTEL_INFO.phoneDisplay}
                </span>
              </a>
            </div>

            <dl className="mt-8 grid grid-cols-1 border-t border-[#E6E2DA] sm:grid-cols-2 sm:gap-x-8">
              {ACCESS_POINTS.map((point, index) => {
                const spanFull = ACCESS_POINTS.length % 2 === 1 && index === ACCESS_POINTS.length - 1;
                return (
                  <div
                    key={point.label}
                    className={`border-b border-[#E6E2DA] py-4 ${spanFull ? 'sm:col-span-2' : ''}`}
                  >
                    <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[#524E47]">
                      {point.label}
                    </dt>
                    <dd className="mt-1 text-sm font-semibold text-[#171614]">{point.value}</dd>
                    <p className="mt-0.5 text-xs leading-relaxed text-[#524E47]">{point.note}</p>
                  </div>
                );
              })}
            </dl>
          </div>

          <div className="lg:col-span-6">
            <figure className="overflow-hidden rounded-lg border border-[#E6E2DA] bg-white">
              <ResilientImage
                src={HOTEL_INFO.exteriorImage}
                alt={HOTEL_INFO.exteriorImageAlt}
                loading="lazy"
                className="aspect-[4/3] w-full object-cover object-[center_26%]"
                fallbackLabel="Eesha Elite Stay building exterior"
              />
              <figcaption className="border-t border-[#E6E2DA] px-4 py-3 text-xs text-[#524E47]">
                {HOTEL_INFO.name} building &middot; {HOTEL_INFO.landmark}, Sholinganallur
              </figcaption>
            </figure>
          </div>
        </div>

        <div id="map" className="mt-14 scroll-mt-24 border-t border-[#E6E2DA] pt-12">
          <div className="mb-6">
            <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.14em] text-[#8A641E]">
              Interactive Map
            </p>
            <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#171614] sm:text-3xl">
              Explore Sholinganallur &amp; OMR around us
            </h3>
          </div>
          <GoogleMapNearby />
        </div>
      </div>
    </section>
  );
}
