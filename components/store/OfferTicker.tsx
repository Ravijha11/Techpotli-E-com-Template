import type { HomepageSection } from "@/types";

type Props = { section: HomepageSection };

export default function OfferTicker({ section }: Props) {
  const text = section.ticker_text || section.title;

  if (!text) return null;

  return (
    <section className="overflow-hidden border-y bg-slate-950 py-3 text-white">
      <div
        className="flex min-w-max gap-10 whitespace-nowrap text-sm font-semibold uppercase tracking-[0.18em]"
        style={{ animation: `offer-ticker ${section.ticker_speed || 28}s linear infinite` }}
      >
        {Array.from({ length: 6 }).map((_, index) => (
          <span key={index}>{text}</span>
        ))}
      </div>
    </section>
  );
}

OfferTicker.displayName = "OfferTicker";

