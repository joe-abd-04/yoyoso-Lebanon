/**
 * Category artwork, keyed by category slug.
 *
 * - `tile`:   square image shown on the "Shop by Category" grid (homepage and
 *             /category). Every tile is 800×800.
 * - `banner`: wide banner shown at the top of /category/[slug]. Sizes vary a
 *             little per design, so each one carries its own width/height
 *             (next/image needs them to reserve space and avoid layout shift).
 *
 * Files live in public/images/categories/. A category with no entry here (for
 * example a new one added from the admin panel) falls back to its icon tile
 * and simply has no banner.
 */

export interface CategoryBanner {
  src: string;
  width: number;
  height: number;
}

export interface CategoryImages {
  tile: string;
  banner: CategoryBanner;
}

const tile = (slug: string) => `/images/categories/tiles/${slug}.webp`;
const banner = (slug: string, width = 2172, height = 724): CategoryBanner => ({
  src: `/images/categories/banners/${slug}.webp`,
  width,
  height,
});

const entry = (slug: string, b?: CategoryBanner): CategoryImages => ({
  tile: tile(slug),
  banner: b ?? banner(slug),
});

export const CATEGORY_IMAGES: Record<string, CategoryImages> = {
  "beauty": entry("beauty"),
  "fashion-accessories": entry("fashion-accessories"),
  "home-living": entry("home-living"),
  "drinkware": entry("drinkware", banner("drinkware", 1942, 809)),
  "bags-travel": entry("bags-travel"),
  "kids-baby": entry("kids-baby", banner("kids-baby", 2172, 566)),
  "stationery": entry("stationery"),
  "sports": entry("sports"),
  "pet-accessories": entry("pet-accessories"),
  "massagers": entry("massagers"),
  "blind-box": entry("blind-box"),
  "everything-175": entry("everything-175"),
  "on-sale": entry("on-sale"),
  "seasonal": entry("seasonal"),
  "new-arrivals": entry("new-arrivals"),
};

// /category/sale is a backward-compat alias for on-sale.
CATEGORY_IMAGES["sale"] = CATEGORY_IMAGES["on-sale"];

/** Homepage hero artwork (a collage of products from every category). */
export const HERO_IMAGE = {
  src: "/images/hero/yoyoso-collection.webp",
  width: 1122,
  height: 1402,
};
