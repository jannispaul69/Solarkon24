import type { Metadata } from "next";
import { CartView } from "./cart-view";

export const metadata: Metadata = {
  title: "Warenkorb",
  description: "Ihr Warenkorb bei Solarkon24.",
  robots: { index: false },
};

export default function WarenkorbPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-semibold">Warenkorb</h1>
      <div className="mt-8">
        <CartView />
      </div>
    </div>
  );
}
