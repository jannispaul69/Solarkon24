import Image from "next/image";
import { PlaceholderImage } from "@/components/product/placeholder-image";
import { unsplashUrl } from "@/lib/images";
import { cn } from "@/lib/utils";
import type { CategorySlug, ProductImage } from "@/types/catalog";

/**
 * Rendert das Produktbild. Liegt eine Unsplash-ID vor, wird das Foto
 * geladen (Symbolbild), sonst der gebrandete Icon-Platzhalter.
 */
export function ProductPhoto({
  image,
  category,
  fallbackAlt,
  className,
  sizes = "(min-width: 1024px) 33vw, 100vw",
  priority = false,
  iconSize = 48,
}: {
  image: ProductImage | undefined;
  category: CategorySlug;
  fallbackAlt: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
  iconSize?: number;
}) {
  if (!image?.unsplashId) {
    return (
      <PlaceholderImage
        category={category}
        alt={image?.alt ?? fallbackAlt}
        className={className}
        iconSize={iconSize}
      />
    );
  }

  return (
    <div className={cn("relative overflow-hidden bg-tint-soft", className)}>
      <Image
        src={unsplashUrl(image.unsplashId, 1000)}
        alt={image.alt}
        fill
        sizes={sizes}
        priority={priority}
        className="object-cover"
      />
    </div>
  );
}
