import { ProductKind } from './generated/prisma/enums';
import { prisma } from './index';

export type GroupsetInput = {
  reference: string;
  name: string;
  size?: string;
  imageUrl?: string;
};

export async function listGroupsets() {
  return prisma.groupset.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function createGroupset(input: GroupsetInput) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.create({ data: { kind: ProductKind.GROUPSET } });
    return tx.groupset.create({ data: { ...input, productId: product.id } });
  });
}

export async function getGroupset(id: string) {
  return prisma.groupset.findUnique({
    where: { id },
    include: {
      bikes: { orderBy: { createdAt: 'desc' } },
      compatibleWithBikes: { orderBy: { createdAt: 'desc' } },
    },
  });
}
