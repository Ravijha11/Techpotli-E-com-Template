import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types";

type Props = { categories: Category[] };

export default function CategoryStrip({ categories }: Props) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="border-b border-blue-100 bg-gradient-to-r from-blue-50 via-rose-50 to-amber-50">
      <div className="container-pad">
        <div className="flex gap-2 overflow-x-auto py-3 scrollbar-hide sm:gap-3">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group flex w-[82px] flex-shrink-0 flex-col items-center gap-2 rounded-sm px-2 py-2 transition-all hover:-translate-y-0.5 hover:bg-white/80 hover:shadow-sm sm:w-[96px]"
            >
              <div className="relative h-12 w-12 overflow-hidden rounded-full bg-white ring-2 ring-white shadow-sm sm:h-14 sm:w-14">
                {cat.image_url ? (
                  <Image
                    src={cat.image_url}
                    alt={cat.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                ) : (
                  <div className="grid h-full w-full place-items-center text-2xl">
                    {cat.icon_emoji ?? "🛍️"}
                  </div>
                )}
              </div>
              <div className="line-clamp-2 text-center text-xs font-medium text-foreground group-hover:text-[var(--brand-primary)]">
                {cat.name}
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

CategoryStrip.displayName = "CategoryStrip";

