"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronLeft, ChevronRight } from "lucide-react";
import { useCategories } from "@/components/shared/CategoriesProvider";
import ResponsivePicture from "@/components/shared/ResponsivePicture";
import {
  CATEGORY_IMAGES,
  HERO_IMAGE,
  type CategoryImages,
} from "@/data/categoryImages";
import { cn } from "@/lib/utils";

const ROTATE_MS = 5000;

const PHONE_SIZES = "calc(100vw - 32px)";
const DESKTOP_SIZES = "(min-width: 1280px) 1216px, calc(100vw - 64px)";

/** Button text where "Shop <category name>" would read oddly. */
const CTA_OVERRIDES: Record<string, string> = {
  "on-sale": "Shop the Sale",
  "new-arrivals": "See New Arrivals",
};

/**
 * Homepage slider: the main product collage, then one slide per category that
 * has artwork. Phones get the square pictures in a square frame; from 640px up
 * the wide pictures are used in a 3:1 frame.
 */
export default function HeroSection() {
  const categories = useCategories();
  const slides = useMemo(
    () =>
      categories.flatMap((c) => {
        const images = CATEGORY_IMAGES[c.slug];
        return images ? [{ slug: c.slug, name: c.name, images }] : [];
      }),
    [categories],
  );
  const count = slides.length + 1; // + the collage slide

  // `prev` stays mounted so it can fade out under the incoming slide.
  const [{ index, prev }, setPosition] = useState({ index: 0, prev: 0 });
  const [paused, setPaused] = useState(false);

  const step = useCallback(
    (delta: number) =>
      setPosition((p) => ({
        index: (p.index + delta + count) % count,
        prev: p.index,
      })),
    [count],
  );

  // Auto-rotate. Re-armed on every slide change, so a tap or swipe always
  // gives the new slide its full time. Off for people who prefer less motion.
  useEffect(() => {
    if (paused || count < 2) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => step(1), ROTATE_MS);
    return () => clearTimeout(t);
  }, [index, paused, count, step]);

  // Horizontal swipe. `touch-action: pan-y` keeps vertical page scrolling
  // working while we own horizontal drags.
  const swipeStart = useRef<{ x: number; y: number } | null>(null);
  const swiped = useRef(false);
  const onPointerDown = (e: React.PointerEvent) => {
    swiped.current = false;
    swipeStart.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      swiped.current = true;
      step(dx < 0 ? 1 : -1);
    }
  };
  // The slides are links: a swipe must not also open the category.
  const onClickCapture = (e: React.MouseEvent) => {
    if (!swiped.current) return;
    swiped.current = false;
    e.preventDefault();
    e.stopPropagation();
  };

  // Only the visible slide, the one fading out and the next one (so its
  // picture is ready) are rendered. The collage stays: it holds the page's h1.
  const isMounted = (i: number) =>
    i === 0 || i === index || i === prev || i === (index + 1) % count;

  const layer = (i: number) => ({
    inert: i !== index,
    className: cn(
      "absolute inset-0 transition-opacity duration-500 ease-out",
      i === index ? "z-10 opacity-100" : "z-0 opacity-0",
    ),
  });

  return (
    <section
      aria-label="Featured"
      className="mx-auto w-full max-w-7xl px-4 pb-6 pt-6 sm:px-8"
    >
      <div
        className="relative aspect-square select-none overflow-hidden rounded-3xl bg-[#E9D5F5] shadow-card sm:aspect-[3/1]"
        style={{ touchAction: "pan-y" }}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          swipeStart.current = null;
        }}
        onClickCapture={onClickCapture}
        onPointerEnter={(e) => e.pointerType === "mouse" && setPaused(true)}
        onPointerLeave={() => setPaused(false)}
      >
        <div {...layer(0)}>
          <CollageSlide />
        </div>
        {slides.map(
          (slide, i) =>
            isMounted(i + 1) && (
              <div key={slide.slug} {...layer(i + 1)}>
                <CategorySlide {...slide} />
              </div>
            ),
        )}

        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous slide"
          className="absolute left-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-sm transition-colors hover:bg-black/45 sm:flex"
        >
          <ChevronLeft size={20} />
        </button>
        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next slide"
          className="absolute right-3 top-1/2 z-20 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/25 text-white backdrop-blur-sm transition-colors hover:bg-black/45 sm:flex"
        >
          <ChevronRight size={20} />
        </button>

        <span
          aria-hidden="true"
          className="pointer-events-none absolute bottom-4 right-4 z-20 rounded-full bg-black/35 px-2.5 py-1 text-xs font-semibold tabular-nums text-white backdrop-blur-sm"
        >
          {index + 1} / {count}
        </span>
      </div>
    </section>
  );
}

/**
 * The main picture. It only exists in a tall shape, with empty space above and
 * below the products. Phones: headline above the products, button below.
 * Computers: picture on the right, blending into a matching pink on the left
 * where the text sits.
 */
function CollageSlide() {
  return (
    <div className="absolute inset-0 bg-[linear-gradient(180deg,#FABFE3_0%,#FDCDEA_45%,#F7D7EE_100%)]">
      <div className="absolute inset-0 sm:left-1/2 sm:[mask-image:linear-gradient(to_right,transparent,black_20%)]">
        <ResponsivePicture
          phone={HERO_IMAGE}
          phoneSizes={PHONE_SIZES}
          desktop={HERO_IMAGE}
          desktopSizes="(min-width: 1280px) 608px, 50vw"
          eager
          className="h-full w-full object-cover object-[50%_28%] sm:object-[50%_45%]"
        />
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-between px-4 pb-4 pt-5 text-center sm:right-[46%] sm:items-start sm:justify-center sm:pb-0 sm:pl-16 sm:pr-0 sm:pt-0 sm:text-left">
        <div>
          <p className="mb-3 hidden text-xs font-bold uppercase tracking-widest text-text-primary/70 lg:block">
            YOYOSO Lebanon
          </p>
          <h1 className="font-heading text-lg font-extrabold leading-tight tracking-tight text-text-primary sm:text-xl md:text-2xl lg:text-4xl xl:text-5xl">
            Aesthetic. Fashionable. Affordable.
          </h1>
          <p className="text-xs text-text-primary/75 sm:hidden md:mt-1 md:block md:text-sm lg:mt-3 lg:text-lg">
            Discover beauty, home, fashion &amp; more
          </p>
        </div>
        <div className="flex gap-3 sm:mt-3 lg:mt-6">
          <Link
            href="/category"
            draggable={false}
            className="inline-flex items-center gap-2 rounded-button bg-white px-5 py-2.5 text-sm font-bold text-text-primary shadow-md transition-shadow hover:shadow-xl sm:px-4 sm:py-2 lg:px-6 lg:py-3 lg:text-base"
          >
            Shop Now
            <ArrowRight size={16} />
          </Link>
          <Link
            href="/category/new-arrivals"
            draggable={false}
            className="hidden items-center rounded-button border border-text-primary/30 px-5 py-3 text-sm font-semibold text-text-primary transition-colors hover:bg-white/40 lg:inline-flex"
          >
            New Arrivals
          </Link>
        </div>
      </div>
    </div>
  );
}

function CategorySlide({
  slug,
  name,
  images,
}: {
  slug: string;
  name: string;
  images: CategoryImages;
}) {
  return (
    <Link
      href={`/category/${slug}`}
      draggable={false}
      className="group block h-full w-full"
    >
      <ResponsivePicture
        phone={images.square}
        phoneSizes={PHONE_SIZES}
        desktop={images.heroWide ?? images.wide}
        desktopSizes={DESKTOP_SIZES}
        className="h-full w-full object-cover"
      />
      <span className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-button bg-white px-4 py-2 text-sm font-bold text-text-primary shadow-md transition-shadow group-hover:shadow-xl lg:px-5 lg:py-2.5">
        {CTA_OVERRIDES[slug] ?? `Shop ${name}`}
        <ArrowRight size={16} />
      </span>
    </Link>
  );
}
