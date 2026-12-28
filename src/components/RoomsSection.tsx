import { ArrowRight, Check, Users } from 'lucide-react';
import { ROOM_CATEGORIES, type RoomId } from '../data/hotelData';
import { ResilientImage } from './ResilientImage';

interface RoomsSectionProps {
  onSelectRoom: (roomId: RoomId) => void;
}

export function RoomsSection({ onSelectRoom }: RoomsSectionProps) {
  return (
    <section id="rooms" className="border-b border-[#E6E2DA] bg-white py-16 sm:py-20 lg:py-24">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.14em] text-[#8A641E]">
              Accommodation &middot; 33 Rooms
            </p>
            <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[#171614] sm:text-4xl">
              Room categories &amp; daily tariff
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-[#524E47]">
            Every room includes air conditioning, private bathroom, work desk, flat-screen TV, free
            Wi-Fi, and free toiletries.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-lg border border-[#E6E2DA] bg-[#FAF9F6] p-5">
            <p className="font-[family-name:var(--font-mono)] text-2xl font-semibold text-[#8A641E] tabular-nums">
              33
            </p>
            <h3 className="mt-1 font-[family-name:var(--font-sans)] text-sm font-semibold text-[#171614]">
              Air-Conditioned Rooms
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#524E47]">
              Well-kept guest rooms with split AC, crisp bedding, and attached private bathrooms.
            </p>
          </div>
          <div className="rounded-lg border border-[#E6E2DA] bg-[#FAF9F6] p-5">
            <p className="font-[family-name:var(--font-mono)] text-2xl font-semibold text-[#8A641E] tabular-nums">
              3 Tiers
            </p>
            <h3 className="mt-1 font-[family-name:var(--font-sans)] text-sm font-semibold text-[#171614]">
              Flexible Daily Tariff
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#524E47]">
              Standard, Double Medium, and Deluxe Large categories from ₹1,300 to ₹2,500 per day.
            </p>
          </div>
          <div className="rounded-lg border border-[#E6E2DA] bg-[#FAF9F6] p-5">
            <p className="font-[family-name:var(--font-mono)] text-2xl font-semibold text-[#8A641E] tabular-nums">
              2 + 2
            </p>
            <h3 className="mt-1 font-[family-name:var(--font-sans)] text-sm font-semibold text-[#171614]">
              Comfort for Families &amp; Work
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#524E47]">
              Up to 2 adults and 2 kids per room, with work desks, lift access, and 24/7 support.
            </p>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-8 md:grid-cols-3">
          {ROOM_CATEGORIES.map((room) => (
            <article
              key={room.id}
              className="flex h-full flex-col overflow-hidden rounded-lg border border-[#E6E2DA] bg-[#FAF9F6]"
            >
              <div className="overflow-hidden border-b border-[#E6E2DA] bg-[#F3F0EA]">
                <ResilientImage
                  src={room.image}
                  alt={room.imageAlt}
                  loading="lazy"
                  className="aspect-[4/3] w-full object-cover object-center transition-transform duration-500 hover:scale-[1.03]"
                  fallbackLabel={room.name}
                />
              </div>

              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="font-[family-name:var(--font-display)] text-xl font-semibold leading-snug text-[#171614]">
                    {room.name}
                  </h3>
                </div>

                <div className="mt-3 flex flex-wrap items-baseline gap-x-2 gap-y-1 border-b border-[#E6E2DA] pb-4">
                  <span className="font-[family-name:var(--font-mono)] text-lg font-medium text-[#171614] tabular-nums">
                    {room.rateLabel}
                  </span>
                  <span className="text-xs text-[#524E47]">per day</span>
                </div>

                <p className="mt-4 text-sm leading-relaxed text-[#524E47]">{room.summary}</p>

                <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-[#8A641E]">
                  <Users className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  {room.capacityLabel}
                </p>

                <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2 text-xs text-[#171614]">
                  {room.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-1.5 leading-snug">
                      <Check
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8A641E]"
                        aria-hidden="true"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto pt-6">
                  <button
                    type="button"
                    onClick={() => onSelectRoom(room.id)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md border border-[#171614] bg-[#171614] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:border-[#8A641E] hover:bg-[#8A641E]"
                  >
                    Select &amp; Book
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
