import { AssetStatus, ShipmentStatus } from './generated/prisma/enums';
import { prisma } from './index';

const nextStatus: Record<ShipmentStatus, ShipmentStatus> = {
  ALLOCATED: ShipmentStatus.SHIPPED,
  SHIPPED: ShipmentStatus.INVOICED,
  INVOICED: ShipmentStatus.INVOICED,
};

export async function simulateNextShipment(orderLineId: string, quantity: number) {
  return prisma.$transaction(async (tx) => {
    const line = await tx.orderLine.findUnique({
      where: { id: orderLineId },
      include: { shipments: true, product: { include: { bike: true } } },
    });

    if (!line) throw new Error('Order line not found');

    const alreadyAllocated = line.shipments.reduce((sum, shipment) => sum + shipment.quantity, 0);
    const remaining = line.quantity - alreadyAllocated;

    if (remaining <= 0) throw new Error('This line is already fully allocated to shipments');
    if (quantity < 1 || quantity > remaining) {
      throw new Error(`Quantity must be between 1 and ${remaining}`);
    }

    // For a bike line, fulfillment is also where the OMS picks which
    // specific serialized units cover it — the CRM/sales side never chose
    // one at order-capture time, only a SKU + quantity.
    let assetsToAssign: { id: string }[] = [];
    if (line.product.bike) {
      assetsToAssign = await tx.bikeAsset.findMany({
        where: { bikeId: line.product.bike.id, status: AssetStatus.AVAILABLE },
        orderBy: { createdAt: 'asc' },
        take: quantity,
      });
      if (assetsToAssign.length < quantity) {
        throw new Error(
          `Only ${assetsToAssign.length} serialized unit(s) available for this bike — requested ${quantity}`,
        );
      }
    }

    const shipment = await tx.shipment.create({
      data: { orderId: line.orderId, orderLineId, quantity },
    });

    if (assetsToAssign.length) {
      await tx.bikeAsset.updateMany({
        where: { id: { in: assetsToAssign.map((asset) => asset.id) } },
        data: { status: AssetStatus.SOLD, shipmentId: shipment.id },
      });
    }

    return tx.shipment.findUniqueOrThrow({ where: { id: shipment.id }, include: { assets: true } });
  });
}

export async function advanceShipmentStatus(id: string) {
  const shipment = await prisma.shipment.findUnique({ where: { id } });
  if (!shipment) throw new Error('Shipment not found');

  return prisma.shipment.update({
    where: { id },
    data: { status: nextStatus[shipment.status] },
  });
}
