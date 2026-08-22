import { computeEffectivePriceCents } from './promotions';
import { prisma } from './index';

export type PriceBookEntryInput = {
  priceBookId: string;
  productId: string;
  unitPriceCents: number;
};

export async function listPriceBookEntries() {
  const entries = await prisma.priceBookEntry.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      priceBook: true,
      product: {
        include: { bike: true, wheelset: true, groupset: true, promotions: true },
      },
    },
  });

  const now = new Date();
  return entries.map((entry) => ({
    ...entry,
    ...computeEffectivePriceCents(entry.unitPriceCents, entry.product.promotions, now),
  }));
}

export async function createPriceBookEntry(input: PriceBookEntryInput) {
  return prisma.priceBookEntry.create({ data: input });
}
