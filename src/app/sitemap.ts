import type { MetadataRoute } from "next";
import { shopConfig } from "@/config/shop";
import { getAllProducts, loadCategories } from "@/lib/catalog";
import { ratgeberArticles } from "@/data/ratgeber";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = shopConfig.baseUrl;

  const staticPages = [
    "",
    "/shop",
    "/komplettsets",
    "/konfigurator",
    "/montage",
    "/beratung",
    "/ratgeber",
    "/ueber-solarkon24",
    "/faq",
    "/kontakt",
    "/versand",
    "/zahlungsarten",
    "/impressum",
    "/datenschutz",
    "/agb",
    "/widerruf",
  ].map((path) => ({
    url: `${base}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.7,
  }));

  const categoryPages = (await loadCategories()).map((c) => ({
    url: `${base}/shop/kategorie/${c.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const productPages = (await getAllProducts()).map((p) => ({
    url: `${base}/shop/produkt/${p.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const articlePages = ratgeberArticles.map((a) => ({
    url: `${base}/ratgeber/${a.slug}`,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticPages, ...categoryPages, ...productPages, ...articlePages];
}
