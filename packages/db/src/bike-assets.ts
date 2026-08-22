import { AssetStatus } from './generated/prisma/enums';
import { prisma } from './index';

export type BikeAssetInput = {
  bikeId: string;
  serialNumber: string;
};

export async function createBikeAsset(input: BikeAssetInput) {
  return prisma.bikeAsset.create({ data: input });
}

export async function listBikeAssets() {
  return prisma.bikeAsset.findMany({
    orderBy: { createdAt: 'desc' },
    include: { bike: true },
  });
}

export async function getBikeAsset(id: string) {
  return prisma.bikeAsset.findUnique({ where: { id }, include: { bike: true } });
}

export async function activateWarranty(id: string, ownerName?: string) {
  const asset = await prisma.bikeAsset.findUnique({ where: { id } });
  if (!asset) throw new Error('Bike asset not found');
  if (asset.status !== AssetStatus.SOLD) {
    throw new Error('Warranty can only be activated for an asset already sold in to an account');
  }

  return prisma.bikeAsset.update({
    where: { id },
    data: {
      status: AssetStatus.SOLD_OUT,
      warrantyActivatedAt: new Date(),
      warrantyOwnerName: ownerName,
    },
  });
}
