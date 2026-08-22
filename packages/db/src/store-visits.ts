import { prisma } from './index';

export type StoreVisitInput = {
  accountId: string;
  visitedAt: Date;
  planogramCompliant: boolean;
  displaysStocked: boolean;
  notes?: string;
};

export async function createStoreVisit(input: StoreVisitInput) {
  return prisma.storeVisit.create({ data: input });
}
