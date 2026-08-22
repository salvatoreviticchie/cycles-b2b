import { prisma } from './index';

export type AssortmentInput = {
  name: string;
};

const productInclude = {
  bike: true,
  wheelset: true,
  groupset: true,
  frame: true,
} as const;

export async function listAssortments() {
  return prisma.assortment.findMany({
    orderBy: { createdAt: 'desc' },
    include: { products: { include: productInclude } },
  });
}

export async function getAssortment(id: string) {
  return prisma.assortment.findUnique({
    where: { id },
    include: {
      products: { include: productInclude },
      accounts: {
        orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
        include: { account: true },
      },
    },
  });
}

export async function createAssortment(input: AssortmentInput) {
  return prisma.assortment.create({ data: input });
}

export async function addProductToAssortment(assortmentId: string, productId: string) {
  return prisma.assortment.update({
    where: { id: assortmentId },
    data: { products: { connect: { id: productId } } },
    include: { products: { include: productInclude } },
  });
}

/**
 * Only one assortment can be ACTIVE per account at a time. Activating one here
 * deactivates whichever other assortment currently holds that slot, atomically —
 * the account's full membership history is kept (rows just flip to INACTIVE,
 * never deleted).
 */
export async function activateAssortmentForAccount(assortmentId: string, accountId: string) {
  return prisma.$transaction(async (tx) => {
    await tx.accountAssortment.updateMany({
      where: { accountId, status: 'ACTIVE', NOT: { assortmentId } },
      data: { status: 'INACTIVE' },
    });

    return tx.accountAssortment.upsert({
      where: { accountId_assortmentId: { accountId, assortmentId } },
      update: { status: 'ACTIVE' },
      create: { accountId, assortmentId, status: 'ACTIVE' },
      include: { account: true },
    });
  });
}
