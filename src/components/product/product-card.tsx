import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { ProductPhoto } from "@/components/product/product-photo";
import { Price } from "@/components/product/price";
import { ShippingInfo } from "@/components/product/shipping-info";
import type { Product } from "@/types/catalog";

export function ProductCard({ product }: { product: Product }) {
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link
        href={`/shop/produkt/${product.slug}`}
        className="flex h-full flex-col"
      >
        <div className="relative">
          <ProductPhoto
            image={product.images[0]}
            category={product.categorySlug}
            fallbackAlt={product.name}
            className="aspect-[4/3] w-full"
            sizes="(min-width: 1280px) 20vw, (min-width: 640px) 45vw, 90vw"
          />
          <div className="absolute left-3 top-3 flex flex-wrap gap-1.5">
            {product.bestseller && <Badge>Bestseller</Badge>}
            {product.isNew && <Badge variant="info">Neu</Badge>}
            {product.isDemo && <Badge variant="demo">Demo-Artikel</Badge>}
          </div>
        </div>
        <div className="flex flex-1 flex-col gap-2 p-4">
          <p className="text-xs text-muted">{product.brand}</p>
          <h3 className="text-sm font-medium text-heading group-hover:text-primary">
            {product.name}
          </h3>
          <p className="line-clamp-2 text-xs text-muted">
            {product.shortDescription}
          </p>
          <div className="mt-auto space-y-2 pt-2">
            <Price cents={product.priceCents} compareAtCents={product.compareAtPriceCents} size="sm" />
            <ShippingInfo shipping={product.shipping} compact />
          </div>
        </div>
      </Link>
    </Card>
  );
}
