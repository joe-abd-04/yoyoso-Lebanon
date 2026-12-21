import { getImageProps } from "next/image";
import type { Picture } from "@/data/categoryImages";

interface ResponsivePictureProps {
  /** Shown on phones (below Tailwind's `sm`, 640px). */
  phone: Picture;
  phoneSizes: string;
  /** Shown from 640px up. */
  desktop: Picture;
  desktopSizes: string;
  alt?: string;
  /** Load straight away — for pictures visible without scrolling. */
  eager?: boolean;
  className?: string;
}

/**
 * Two differently shaped pictures for phone and computer. Uses <picture> so
 * the browser downloads only the one that fits the screen, still going through
 * Next's image optimizer.
 */
export default function ResponsivePicture({
  phone,
  phoneSizes,
  desktop,
  desktopSizes,
  alt = "",
  eager = false,
  className,
}: ResponsivePictureProps) {
  const { props: wide } = getImageProps({
    ...desktop,
    alt,
    sizes: desktopSizes,
  });
  const { props: img } = getImageProps({
    ...phone,
    alt,
    sizes: phoneSizes,
    loading: eager ? "eager" : "lazy",
    fetchPriority: eager ? "high" : undefined,
  });

  return (
    <picture>
      <source
        media="(min-width: 640px)"
        srcSet={wide.srcSet}
        sizes={wide.sizes}
        width={desktop.width}
        height={desktop.height}
      />
      {/* eslint-disable-next-line jsx-a11y/alt-text -- alt is in img props */}
      <img {...img} draggable={false} className={className} />
    </picture>
  );
}
