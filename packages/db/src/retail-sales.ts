import { AssetStatus, PaymentMethod } from './generated/prisma/enums';
import { prisma } from './index';

export type PaymentInput = {
  method: PaymentMethod;
  amountCents: number;
};

export type RetailSaleInput = {
  accountId: string;
  customerId: string;
  bikeAssetId: string;
  unitPriceCents: number;
  payments: PaymentInput[];
};

const retailSaleInclude = {
  account: true,
  customer: true,
  bikeAsset: { include: { bike: true } },
  payments: true,
} as const;

export async function listRetailSales() {
  return prisma.retailSale.findMany({
    orderBy: { createdAt: 'desc' },
    include: retailSaleInclude,
  });
}

export async function getRetailSale(id: string) {
  return prisma.retailSale.findUnique({
    where: { id },
    include: retailSaleInclude,
  });
}

/**
 * A specific serialized bike is only sellable in-store if it's already been
 * sold-in to that boutique (a SOLD BikeAsset whose Shipment went to this
 * account) — the same "what's in this boutique right now" definition
 * ACCOUNT-STOCK-SLICE.md already established. Returned flat, across every
 * boutique, so the checkout form can filter client-side once a boutique is
 * picked — same pattern as every other cross-entity picker in this repo.
 */
export async function listBoutiqueStock() {
  const assets = await prisma.bikeAsset.findMany({
    where: { status: AssetStatus.SOLD, shipment: { isNot: null } },
    orderBy: { createdAt: 'asc' },
    include: {
      bike: true,
      shipment: { include: { order: { include: { account: true } } } },
    },
  });

  return assets
    .filter((asset) => asset.shipment?.order.account != null)
    .map((asset) => ({
      bikeAssetId: asset.id,
      serialNumber: asset.serialNumber,
      sku: asset.bike.sku,
      accountId: asset.shipment!.order.account.id,
      accountName: asset.shipment!.order.account.name,
    }));
}

export async function createRetailSale(input: RetailSaleInput) {
  return prisma.$transaction(async (tx) => {
    const asset = await tx.bikeAsset.findUnique({
      where: { id: input.bikeAssetId },
      include: { shipment: { include: { order: true } } },
    });

    if (!asset) throw new Error('Bike asset not found');
    if (asset.status !== AssetStatus.SOLD) {
      throw new Error('This bike is not currently in stock at any boutique');
    }
    if (asset.shipment?.order.accountId !== input.accountId) {
      throw new Error('This bike is not in stock at the selected boutique');
    }

    await tx.bikeAsset.update({
      where: { id: input.bikeAssetId },
      data: { status: AssetStatus.SOLD_OUT },
    });

    const { payments, ...retailSaleData } = input;

    return tx.retailSale.create({
      data: { ...retailSaleData, payments: { create: payments } },
      include: retailSaleInclude,
    });
  });
}
