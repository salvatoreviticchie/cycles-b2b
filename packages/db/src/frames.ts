import { ProductKind } from './generated/prisma/enums';
import { prisma } from './index';

export type FrameInput = {
  reference: string;
  name: string;
  imageUrl?: string;
};

export async function listFrames() {
  return prisma.frame.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function createFrame(input: FrameInput) {
  return prisma.$transaction(async (tx) => {
    // Never independently sellable — assembled into a Bike only. It still
    // gets a Product row so it can appear in the Catalogue and join
    // Assortments; sellable: false keeps it out of pricing/ordering/
    // replenishment pickers, which filter on that flag.
    const product = await tx.product.create({
      data: { kind: ProductKind.FRAME, sellable: false },
    });
    return tx.frame.create({ data: { ...input, productId: product.id } });
  });
}

export async function getFrame(id: string) {
  return prisma.frame.findUnique({
    where: { id },
    include: { bikes: { orderBy: { createdAt: 'desc' } } },
  });
}
