import { ShipmentStatus } from './generated/prisma/enums';
import { prisma } from './index';

export type OrderStatus = 'PENDING' | 'PARTIALLY_ALLOCATED' | 'ALLOCATED' | 'SHIPPED' | 'INVOICED';

const shipmentStatusRank: Record<ShipmentStatus, number> = {
  ALLOCATED: 0,
  SHIPPED: 1,
  INVOICED: 2,
};

function computeOrderStatus(
  lines: { quantity: number; shipments: { quantity: number; status: ShipmentStatus }[] }[],
): OrderStatus {
  const totalQuantity = lines.reduce((sum, line) => sum + line.quantity, 0);
  const shipments = lines.flatMap((line) => line.shipments);
  const allocatedQuantity = shipments.reduce((sum, shipment) => sum + shipment.quantity, 0);

  if (shipments.length === 0) return 'PENDING';
  if (allocatedQuantity < totalQuantity) return 'PARTIALLY_ALLOCATED';

  const minRank = Math.min(...shipments.map((shipment) => shipmentStatusRank[shipment.status]));
  if (minRank === shipmentStatusRank.ALLOCATED) return 'ALLOCATED';
  if (minRank === shipmentStatusRank.SHIPPED) return 'SHIPPED';
  return 'INVOICED';
}

export type OrderLineInput = {
  productId: string;
  quantity: number;
};

export type OrderInput = {
  accountId: string;
  orderDate: Date;
  lines: OrderLineInput[];
};

const lineInclude = {
  product: { include: { bike: true, wheelset: true, groupset: true } },
  shipments: { orderBy: { createdAt: 'asc' as const }, include: { assets: true } },
} as const;

export async function createOrder(input: OrderInput) {
  const { accountId, orderDate, lines } = input;

  const order = await prisma.order.create({
    data: {
      accountId,
      orderDate,
      lines: {
        create: lines.map((line) => ({
          productId: line.productId,
          quantity: line.quantity,
        })),
      },
    },
    include: { account: true, lines: { include: lineInclude } },
  });

  return { ...order, status: computeOrderStatus(order.lines) };
}

export async function listOrders() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: 'desc' },
    include: { account: true, lines: { include: lineInclude } },
  });

  return orders.map((order) => ({ ...order, status: computeOrderStatus(order.lines) }));
}

export async function getOrder(id: string) {
  const order = await prisma.order.findUnique({
    where: { id },
    include: { account: true, lines: { include: lineInclude } },
  });

  return order ? { ...order, status: computeOrderStatus(order.lines) } : null;
}
