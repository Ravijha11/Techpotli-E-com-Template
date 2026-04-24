import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/types";

type Props = { categories: Category[] };

export default function CategoryStrip({ categories }: Props) {
  if (!categories || categories.length === 0) return null;

  return (
    <section className="bg-white">
      <div className="container-pad">
        <div className="flex gap-2 overflow-x-auto py-3 scrollbar-hide">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/category/${cat.slug}`}
              className="group flex w-[88px] flex-shrink-0 flex-col items-center gap-2 rounded-md px-2 py-2 hover:bg-muted"
            >
              <div className="relative h-14 w-14 overflow-hidden rounded-full bg-muted">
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

