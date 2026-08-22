import type { AssetStatus, ShipmentStatus } from './generated/prisma/enums';

export type StockProduct = {
  bike: { id: string; sku: string } | null;
  wheelset: { id: string; name: string } | null;
  groupset: { id: string; name: string } | null;
};

type StockShipment = {
  quantity: number;
  status: ShipmentStatus;
  assets: { status: AssetStatus }[];
};

type StockLine = {
  productId: string;
  product: StockProduct;
  shipments: StockShipment[];
};

type StockOrder = {
  lines: StockLine[];
};

export type AccountStockRow = {
  productId: string;
  product: StockProduct;
  receivedQuantity: number;
  soldOutQuantity: number;
  onHand: number;
};

/**
 * On-hand stock at an account, derived entirely from already-recorded Shipments —
 * no separate ledger. "Received" only counts shipments actually SHIPPED/INVOICED
 * (ALLOCATED just means earmarked, not yet physically sent). "Sold out" only has a
 * signal for serialized Bike assets (via warranty activation); Wheelsets/Groupsets
 * have no sell-out tracking yet, so their on-hand figure is cumulative units shipped.
 */
export function computeAccountStock(orders: StockOrder[]): AccountStockRow[] {
  const rows = new Map<string, AccountStockRow>();

  for (const order of orders) {
    for (const line of order.lines) {
      for (const shipment of line.shipments) {
        if (shipment.status === 'ALLOCATED') continue;

        const row = rows.get(line.productId) ?? {
          productId: line.productId,
          product: line.product,
          receivedQuantity: 0,
          soldOutQuantity: 0,
          onHand: 0,
        };

        row.receivedQuantity += shipment.quantity;
        row.soldOutQuantity += shipment.assets.filter((asset) => asset.status === 'SOLD_OUT').length;
        rows.set(line.productId, row);
      }
    }
  }

  for (const row of rows.values()) {
    row.onHand = row.receivedQuantity - row.soldOutQuantity;
  }

  return Array.from(rows.values()).sort((a, b) => b.onHand - a.onHand);
}
