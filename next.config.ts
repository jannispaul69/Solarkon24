import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    /**
     * Platzhalter-Bilder werden aktuell von Unsplash geladen.
     * Vor dem Livegang durch eigene Produktfotos ersetzen und diese
     * Freigabe entfernen (siehe docs/go-live-checklist.md).
     */
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
    ],
  },
};

export default nextConfig;
