"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { applyPercent, volumeDiscountPercent } from "@/lib/discount";

export type CartItem = {
  // Stable line id (combination of pageId+color+size)
  lineId: string;
  pageId: string;
  slug: string;
  title: string; // already-localized
  image: string;
  unitCents: number; // in EUR cents
  color: string | null;
  size: string | null;
  quantity: number;
};

type PromoSnapshot = {
  code: string;
  percent: number;
  pageId: string | null;
};

type CartState = {
  items: CartItem[];
  promo: PromoSnapshot | null;
  add: (item: Omit<CartItem, "quantity">) => void;
  remove: (lineId: string) => void;
  setQty: (lineId: string, q: number) => void;
  clear: () => void;
  setPromo: (p: PromoSnapshot | null) => void;
};

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      promo: null,
      add: (item) =>
        set((state) => {
          const idx = state.items.findIndex((x) => x.lineId === item.lineId);
          if (idx >= 0) {
            const next = state.items.slice();
            next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
            return { items: next };
          }
          return { items: [...state.items, { ...item, quantity: 1 }] };
        }),
      remove: (lineId) =>
        set((state) => ({ items: state.items.filter((x) => x.lineId !== lineId) })),
      setQty: (lineId, q) =>
        set((state) => ({
          items: state.items
            .map((x) => (x.lineId === lineId ? { ...x, quantity: Math.max(1, q) } : x))
            .filter((x) => x.quantity > 0),
        })),
      clear: () => set({ items: [], promo: null }),
      setPromo: (promo) => set({ promo }),
    }),
    {
      name: "ss-cart-v1",
      partialize: (s) => ({ items: s.items, promo: s.promo }),
    },
  ),
);

export type CartTotals = {
  itemCount: number;
  subtotalCents: number;
  volumePercent: number;
  volumeDiscountCents: number;
  promoPercent: number;
  promoDiscountCents: number;
  totalCents: number;
};

export function computeTotals(items: CartItem[], promo: PromoSnapshot | null): CartTotals {
  const itemCount = items.reduce((acc, i) => acc + i.quantity, 0);
  const subtotalCents = items.reduce((acc, i) => acc + i.unitCents * i.quantity, 0);
  const volumePercent = volumeDiscountPercent(itemCount);
  const volumeDiscountCents = applyPercent(subtotalCents, volumePercent);

  let promoPercent = 0;
  let promoDiscountCents = 0;
  if (promo) {
    // Promo applies to subtotal of items it's bound to (or all if pageId is null)
    const eligibleSubtotal = promo.pageId
      ? items
          .filter((i) => i.pageId === promo.pageId)
          .reduce((acc, i) => acc + i.unitCents * i.quantity, 0)
      : subtotalCents;
    promoPercent = promo.percent;
    promoDiscountCents = applyPercent(eligibleSubtotal, promoPercent);
  }

  const totalCents = Math.max(0, subtotalCents - volumeDiscountCents - promoDiscountCents);
  return {
    itemCount,
    subtotalCents,
    volumePercent,
    volumeDiscountCents,
    promoPercent,
    promoDiscountCents,
    totalCents,
  };
}
