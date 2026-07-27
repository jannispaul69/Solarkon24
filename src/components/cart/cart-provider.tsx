"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

/**
 * Client cart state: only ids and quantities. Prices are ALWAYS resolved
 * server-side (src/lib/cart/pricing.ts) — the client state is never trusted.
 * Persisted in localStorage so guests keep their cart.
 */

export interface CartItem {
  productId: string;
  variantId: string | null;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  hydrated: boolean;
  count: number;
  addItem: (productId: string, variantId: string | null, quantity?: number) => void;
  setQuantity: (productId: string, variantId: string | null, quantity: number) => void;
  removeItem: (productId: string, variantId: string | null) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const STORAGE_KEY = "solarkon.cart.v1";

const sameLine = (a: CartItem, productId: string, variantId: string | null) =>
  a.productId === productId && a.variantId === variantId;

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      // One-time hydration after mount: SSR must render an empty cart, so the
      // stored state can only be applied client-side. The single extra render
      // is intentional here.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (raw) setItems(JSON.parse(raw) as CartItem[]);
    } catch {
      // Corrupt storage → start with an empty cart.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }, [items, hydrated]);

  const addItem = useCallback(
    (productId: string, variantId: string | null, quantity = 1) => {
      setItems((prev) => {
        const existing = prev.find((i) => sameLine(i, productId, variantId));
        if (existing) {
          return prev.map((i) =>
            sameLine(i, productId, variantId)
              ? { ...i, quantity: Math.min(99, i.quantity + quantity) }
              : i,
          );
        }
        return [...prev, { productId, variantId, quantity }];
      });
    },
    [],
  );

  const setQuantity = useCallback(
    (productId: string, variantId: string | null, quantity: number) => {
      setItems((prev) =>
        quantity <= 0
          ? prev.filter((i) => !sameLine(i, productId, variantId))
          : prev.map((i) =>
              sameLine(i, productId, variantId)
                ? { ...i, quantity: Math.min(99, quantity) }
                : i,
            ),
      );
    },
    [],
  );

  const removeItem = useCallback(
    (productId: string, variantId: string | null) => {
      setItems((prev) => prev.filter((i) => !sameLine(i, productId, variantId)));
    },
    [],
  );

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo(
    () => ({
      items,
      hydrated,
      count: items.reduce((s, i) => s + i.quantity, 0),
      addItem,
      setQuantity,
      removeItem,
      clear,
    }),
    [items, hydrated, addItem, setQuantity, removeItem, clear],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
