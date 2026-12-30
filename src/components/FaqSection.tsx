import { FAQS } from '../data/hotelData';

export function FaqSection() {
  return (
    <section id="faqs" className="border-b border-[#E6E2DA] bg-[#FAF9F6] py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div>
          <p className="font-[family-name:var(--font-mono)] text-xs font-medium uppercase tracking-[0.14em] text-[#8A641E]">
            Guest FAQs
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-display)] text-3xl font-semibold tracking-tight text-[#171614] sm:text-4xl">
            Common questions before you book
          </h2>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
          {FAQS.map((faq) => (
            <div
              key={faq.question}
              className="rounded-lg border border-[#E6E2DA] bg-white p-5 sm:p-6"
            >
              <h3 className="text-base font-semibold text-[#171614]">{faq.question}</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#524E47]">{faq.answer}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
