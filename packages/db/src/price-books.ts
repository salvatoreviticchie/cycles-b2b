import { prisma } from './index';

export type PriceBookInput = {
  name: string;
  isStandard: boolean;
};

export async function listPriceBooks() {
  return prisma.priceBook.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function createPriceBook(input: PriceBookInput) {
  return prisma.priceBook.create({ data: input });
}

export async function getPriceBook(id: string) {
  return prisma.priceBook.findUnique({
    where: { id },
    include: {
      entries: {
        orderBy: { createdAt: 'desc' },
        include: { product: { include: { bike: true, wheelset: true, groupset: true } } },
      },
      contracts: { orderBy: { createdAt: 'desc' }, include: { account: true } },
    },
  });
}
