import type { MetadataRoute } from "next";
import { shopConfig } from "@/config/shop";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/admin", "/api", "/warenkorb", "/kasse", "/konto"],
      },
    ],
    sitemap: `${shopConfig.baseUrl}/sitemap.xml`,
  };
}
