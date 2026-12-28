import {
  ArrowUpDown,
  Bath,
  Bell,
  Briefcase,
  Car,
  Clock,
  Tv,
  Wifi,
  Wind,
  Zap,
} from 'lucide-react';
import { AMENITIES, POLICIES, type AmenityItem } from '../data/hotelData';

const ICON_MAP: Record<AmenityItem['iconKey'], typeof Wifi> = {
  wifi: Wifi,
  wind: Wind,
  car: Car,
  lift: ArrowUpDown,
  zap: Zap,
  clock: Clock,
  bell: Bell,
  tv: Tv,
  bath: Bath,
  briefcase: Briefcase,
};

export function AmenitiesPoliciesSection() {
  return (
    <section id="amenities" className="border-b border-[#E6E2DA] bg-[#FAF9F6] py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-8">
            <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.14em] text-[#8A641E]">
              Facilities &amp; Services
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[#171614] sm:text-4xl">
              Practical essentials for a smooth stay
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
              {AMENITIES.map((item) => {
                const Icon = ICON_MAP[item.iconKey];
                return (
                  <article
                    key={item.id}
                    className="flex items-start gap-4 rounded-lg border border-[#E6E2DA] bg-white p-5 transition-colors hover:border-[#D6D0C4]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#F3F0EA] text-[#8A641E]">
                      <Icon className="h-5 w-5 stroke-[1.7]" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-[family-name:var(--font-sans)] text-base font-semibold text-[#171614]">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-[#524E47]">
                        {item.description}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <aside className="lg:col-span-4">
            <div className="rounded-lg border border-[#E6E2DA] bg-white p-6 sm:p-7">
              <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.14em] text-[#8A641E]">
                House Policies
              </p>
              <h3 className="mt-2 font-[family-name:var(--font-display)] text-2xl font-semibold tracking-tight text-[#171614]">
                Good to know
              </h3>

              <dl className="mt-6 divide-y divide-[#E6E2DA] border-t border-[#E6E2DA]">
                {POLICIES.map((policy) => (
                  <div key={policy.label} className="py-4 last:pb-0">
                    <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-[#171614]">
                      {policy.label}
                    </dt>
                    <dd className="mt-1 text-sm leading-relaxed text-[#524E47]">
                      {policy.detail}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
