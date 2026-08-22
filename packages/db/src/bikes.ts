import { ProductKind } from './generated/prisma/enums';
import { prisma } from './index';

export type BikeInput = {
  sku: string;
  frameId: string;
  wheelsetId: string;
  groupsetId: string;
  compatibleWheelsetIds?: string[];
  compatibleGroupsetIds?: string[];
  imageUrl?: string;
};

export async function listBikes() {
  return prisma.bike.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      frame: true,
      wheelset: true,
      groupset: true,
      compatibleWheelsets: true,
      compatibleGroupsets: true,
    },
  });
}

export async function createBike(input: BikeInput) {
  const { compatibleWheelsetIds, compatibleGroupsetIds, ...rest } = input;

  return prisma.$transaction(async (tx) => {
    const product = await tx.product.create({ data: { kind: ProductKind.BIKE } });

    return tx.bike.create({
      data: {
        ...rest,
        productId: product.id,
        compatibleWheelsets: compatibleWheelsetIds?.length
          ? { connect: compatibleWheelsetIds.map((id) => ({ id })) }
          : undefined,
        compatibleGroupsets: compatibleGroupsetIds?.length
          ? { connect: compatibleGroupsetIds.map((id) => ({ id })) }
          : undefined,
      },
      include: {
        frame: true,
        wheelset: true,
        groupset: true,
        compatibleWheelsets: true,
        compatibleGroupsets: true,
      },
    });
  });
}

export async function getBike(id: string) {
  return prisma.bike.findUnique({
    where: { id },
    include: {
      frame: true,
      wheelset: true,
      groupset: true,
      compatibleWheelsets: true,
      compatibleGroupsets: true,
      assets: { orderBy: { createdAt: 'desc' } },
    },
  });
}
