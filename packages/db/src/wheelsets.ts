import { ProductKind } from './generated/prisma/enums';
import { prisma } from './index';

export type WheelsetInput = {
  reference: string;
  name: string;
  size?: string;
  imageUrl?: string;
};

export async function listWheelsets() {
  return prisma.wheelset.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function createWheelset(input: WheelsetInput) {
  return prisma.$transaction(async (tx) => {
    const product = await tx.product.create({ data: { kind: ProductKind.WHEELSET } });
    return tx.wheelset.create({ data: { ...input, productId: product.id } });
  });
}

export async function getWheelset(id: string) {
  return prisma.wheelset.findUnique({
    where: { id },
    include: {
      bikes: { orderBy: { createdAt: 'desc' } },
      compatibleWithBikes: { orderBy: { createdAt: 'desc' } },
    },
  });
}
