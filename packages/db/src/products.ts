import { prisma } from './index';

const productInclude = {
  bike: true,
  wheelset: true,
  groupset: true,
  frame: true,
} as const;

type ProductWithRelations = {
  id: string;
  sellable: boolean;
  bike: { id: string; sku: string; imageUrl: string | null } | null;
  wheelset: { id: string; name: string; imageUrl: string | null } | null;
  groupset: { id: string; name: string; imageUrl: string | null } | null;
  frame: { id: string; name: string; imageUrl: string | null } | null;
};

function toCatalogueItem(product: ProductWithRelations) {
  if (product.bike) {
    return {
      productId: product.id,
      entityId: product.bike.id,
      kind: 'BIKE' as const,
      label: `Bike — ${product.bike.sku}`,
      imageUrl: product.bike.imageUrl,
      sellable: product.sellable,
    };
  }
  if (product.wheelset) {
    return {
      productId: product.id,
      entityId: product.wheelset.id,
      kind: 'WHEELSET' as const,
      label: `Wheelset — ${product.wheelset.name}`,
      imageUrl: product.wheelset.imageUrl,
      sellable: product.sellable,
    };
  }
  if (product.groupset) {
    return {
      productId: product.id,
      entityId: product.groupset.id,
      kind: 'GROUPSET' as const,
      label: `Groupset — ${product.groupset.name}`,
      imageUrl: product.groupset.imageUrl,
      sellable: product.sellable,
    };
  }
  if (product.frame) {
    return {
      productId: product.id,
      entityId: product.frame.id,
      kind: 'FRAME' as const,
      label: `Bike frame — ${product.frame.name}`,
      imageUrl: product.frame.imageUrl,
      sellable: product.sellable,
    };
  }
  throw new Error(`Product ${product.id} has no linked entity`);
}

/** Every product in the catalogue, sellable or not. */
export async function listProducts() {
  const products = await prisma.product.findMany({
    orderBy: { createdAt: 'desc' },
    include: productInclude,
  });
  return products.map(toCatalogueItem);
}

/** Only products that can be priced, ordered, or replenished. */
export async function listSellableProducts() {
  const products = await prisma.product.findMany({
    where: { sellable: true },
    orderBy: { createdAt: 'desc' },
    include: productInclude,
  });
  return products.map(toCatalogueItem);
}
