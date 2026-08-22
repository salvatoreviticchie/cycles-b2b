import { prisma } from './index';

export type PromotionInput = {
  productId: string;
  discountPct: number;
  startDate: Date;
  endDate: Date;
};

export async function createPromotion(input: PromotionInput) {
  return prisma.promotion.create({ data: input });
}

export async function listPromotions() {
  return prisma.promotion.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      product: { include: { bike: true, wheelset: true, groupset: true, frame: true } },
    },
  });
}

export type EffectivePrice = {
  effectivePriceCents: number;
  activeDiscountPct: number | null;
};

type Promo = { discountPct: number; startDate: Date; endDate: Date };

/**
 * Computed live, never stored — same "recompute on every page load" approach
 * REPLENISHMENT-SLICE.md uses for reorder suggestions. Picks the single
 * most-generous promotion whose date range contains `asOfDate`; overlapping
 * promotions on the same product aren't otherwise reconciled.
 */
export function computeEffectivePriceCents(
  unitPriceCents: number,
  promotions: Promo[],
  asOfDate: Date,
): EffectivePrice {
  const active = promotions.filter(
    (promotion) => promotion.startDate <= asOfDate && asOfDate <= promotion.endDate,
  );

  if (active.length === 0) {
    return { effectivePriceCents: unitPriceCents, activeDiscountPct: null };
  }

  const bestDiscountPct = Math.max(...active.map((promotion) => promotion.discountPct));
  const effectivePriceCents = Math.round(unitPriceCents * (1 - bestDiscountPct / 100));
  return { effectivePriceCents, activeDiscountPct: bestDiscountPct };
}
