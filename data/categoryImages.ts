/**
 * Category artwork, keyed by category slug. Every category has two pictures:
 *
 * - `square`: for phones (homepage slider + category page banner). Also used
 *             as the small tile in the "Shop by Category" grid.
 * - `wide`:   for tablets and computers (homepage slider + category page
 *             banner). Sizes vary a little per design, so each picture carries
 *             its own width/height to reserve space and avoid layout shift.
 *
 * <ResponsivePicture> picks the right one for the screen. Files live in
 * public/images/categories/. A category with no entry here (for example a new
 * one added from the admin panel) falls back to its icon tile, has no banner
 * and is left out of the homepage slider.
 */

export interface Picture {
  src: string;
  width: number;
  height: number;
}

export interface CategoryImages {
  square: Picture;
  wide: Picture;
  /** Homepage slider version of `wide`, when its shape isn't close to 3:1. */
  heroWide?: Picture;
}

const entry = (
  slug: string,
  wideWidth = 2172,
  wideHeight = 724,
): CategoryImages => ({
  square: {
    src: `/images/categories/square/${slug}.webp`,
    width: 1200,
    height: 1200,
  },
  wide: {
    src: `/images/categories/banners/${slug}.webp`,
    width: wideWidth,
    height: wideHeight,
  },
});

export const CATEGORY_IMAGES: Record<string, CategoryImages> = {
  "beauty": entry("beauty"),
  "fashion-accessories": entry("fashion-accessories"),
  "home-living": entry("home-living"),
  "drinkware": {
    ...entry("drinkware", 1942, 809),
    // Same picture with its background extended sideways to 3:1, so the
    // slider doesn't crop the bottles.
    heroWide: {
      src: "/images/hero/drinkware-wide.webp",
      width: 2172,
      height: 724,
    },
  },
  "bags-travel": entry("bags-travel"),
  "kids-baby": entry("kids-baby", 2172, 566),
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

/** Main homepage picture: a collage of products from every category. */
export const HERO_IMAGE: Picture = {
  src: "/images/hero/yoyoso-collection.webp",
  width: 1122,
  height: 1402,
};
