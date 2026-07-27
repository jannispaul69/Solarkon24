import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/components/cart/cart-provider";
import { Footer } from "@/components/layout/footer";
import { Header } from "@/components/layout/header";
import { shopConfig } from "@/config/shop";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(shopConfig.baseUrl),
  title: {
    default: `${shopConfig.name} – Balkonkraftwerke und Solar-Komplettsets`,
    template: `%s | ${shopConfig.name}`,
  },
  description:
    "Balkonkraftwerke und Photovoltaik-Komplettsets, die zu Ihrer Wohnsituation passen – mit Konfigurator, Beratung und optionaler Montagevermittlung zwischen Bremen und Hamburg.",
  openGraph: {
    siteName: shopConfig.name,
    locale: "de_DE",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="de" className={`${inter.variable} h-full antialiased`}>
      <body className="flex min-h-screen flex-col">
        <a
          href="#hauptinhalt"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-white focus:px-4 focus:py-2 focus:text-primary focus:shadow-lg"
        >
          Zum Hauptinhalt springen
        </a>
        <CartProvider>
          <Header />
          <main id="hauptinhalt" className="flex-1">
            {children}
          </main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
