"use client";

// ============================================
// FILE: components/store/Carousel.tsx
// PURPOSE: Draggable + auto-advancing hero banners carousel
// USED IN: Homepage
// INTERN NOTE: Adjust auto-advance timing by editing the interval.
// ============================================

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import type { Banner } from "@/types";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = { banners: Banner[] };

/**
 * Carousel
 * Horizontal drag carousel with dots and auto-advance.
 */
export default function Carousel({ banners }: Props) {
  const [index, setIndex] = React.useState(0);
  const [paused, setPaused] = React.useState(false);

  const clampIndex = React.useCallback(
    (next: number) => {
      if (banners.length <= 0) return 0;
      return ((next % banners.length) + banners.length) % banners.length;
    },
    [banners.length],
  );

  React.useEffect(() => {
    if (banners.length <= 1) return;
    if (paused) return;

    const id = window.setInterval(() => {
      setIndex((prev) => clampIndex(prev + 1));
    }, 4000);
    return () => window.clearInterval(id);
  }, [banners.length, clampIndex, paused]);

  if (banners.length === 0) return null;

  const current = banners[Math.min(index, banners.length - 1)];

  return (
    <section
      className="w-full"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setPaused(false)}
    >
      <div className="relative w-full">
        <div className="relative h-[62vw] min-h-[210px] max-h-[520px] w-full overflow-hidden bg-muted sm:h-[46vw] sm:min-h-[280px] lg:h-[420px]">
          {current.click_url ? (
            <Link href={current.click_url} className="block h-full w-full">
              <Image
                src={current.image_url}
                alt={current.title ?? `Banner ${index + 1}`}
                fill
                priority
                sizes="100vw"
                className="object-cover"
              />
            </Link>
          ) : (
            <Image
              src={current.image_url}
              alt={current.title ?? `Banner ${index + 1}`}
              fill
              priority
              sizes="100vw"
              className="object-cover"
            />
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-transparent" />

          {(current.title || current.subtitle || (current.cta_text && current.click_url)) && (
            <div className="container-pad absolute bottom-4 left-0 right-0 sm:bottom-6">
              <div className="max-w-xl space-y-1.5 text-white sm:space-y-2">
                {current.title && (
                  <div className="text-[var(--text-subheading)] font-semibold leading-tight">
                    {current.title}
                  </div>
                )}
                {current.subtitle && (
                  <div className="line-clamp-2 text-xs text-white/90 sm:text-base">
                    {current.subtitle}
                  </div>
                )}
                {current.cta_text && current.click_url && (
                  <Button
                    asChild
                    className="mt-2 h-10 bg-white text-black hover:bg-white/90"
                  >
                    <Link href={current.click_url}>{current.cta_text}</Link>
                  </Button>
                )}
              </div>
            </div>
          )}

          {banners.length > 1 && (
            <>
              <button
                type="button"
                aria-label="Previous banner"
                onClick={() => setIndex((i) => clampIndex(i - 1))}
                className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-1.5 text-white backdrop-blur hover:bg-black/45 sm:left-3 sm:p-2"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                aria-label="Next banner"
                onClick={() => setIndex((i) => clampIndex(i + 1))}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-black/35 p-1.5 text-white backdrop-blur hover:bg-black/45 sm:right-3 sm:p-2"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>

      {banners.length > 1 && (
        <div className="mt-3 flex items-center justify-center gap-2">
          {banners.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2 w-2 rounded-full transition-opacity ${
                i === index ? "bg-foreground opacity-100" : "bg-foreground/40 opacity-60"
              }`}
            />
          ))}
        </div>
      )}
      </div>
    </section>
  );
}

Carousel.displayName = "Carousel";

