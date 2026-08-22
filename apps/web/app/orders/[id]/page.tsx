import { getOrder } from '@repo/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { LineFulfillment } from './line-fulfillment';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type OrderStatus = 'PENDING' | 'PARTIALLY_ALLOCATED' | 'ALLOCATED' | 'SHIPPED' | 'INVOICED';

const orderStatusLabel: Record<OrderStatus, string> = {
  PENDING: 'Pending',
  PARTIALLY_ALLOCATED: 'Partially allocated',
  ALLOCATED: 'Allocated',
  SHIPPED: 'Shipped',
  INVOICED: 'Invoiced',
};

function OrderStatusBadge({ status }: { status: OrderStatus }) {
  if (status === 'INVOICED') {
    return (
      <Badge variant="outline" className={cn('text-emerald-700 dark:text-emerald-400')}>
        {orderStatusLabel[status]}
      </Badge>
    );
  }
  if (status === 'PENDING') return <Badge variant="secondary">{orderStatusLabel[status]}</Badge>;
  return <Badge variant="outline">{orderStatusLabel[status]}</Badge>;
}

type ProductDetail = {
  bike: { sku: string } | null;
  wheelset: { name: string } | null;
  groupset: { name: string } | null;
};

function productLabel(product: ProductDetail) {
  if (product.bike) return `Bike — ${product.bike.sku}`;
  if (product.wheelset) return `Wheelset — ${product.wheelset.name}`;
  if (product.groupset) return `Groupset — ${product.groupset.name}`;
  return 'Unknown product';
}

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await getOrder(id);

  if (!order) notFound();

  return (
    <main className="space-y-8">
      <div className="space-y-2">
        <h1 className="font-heading text-3xl">{order.orderDate.toISOString().slice(0, 10)}</h1>
        <p className="text-muted-foreground">
          <Link href={`/accounts/${order.account.id}`} className="underline underline-offset-4">
            {order.account.name}
          </Link>
        </p>
        <OrderStatusBadge status={order.status} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Lines</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Fulfillment (simulated OMS)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {order.lines.map((line) => (
                <TableRow key={line.id}>
                  <TableCell className="font-medium">{productLabel(line.product)}</TableCell>
                  <TableCell>{line.quantity}</TableCell>
                  <TableCell>
                    <LineFulfillment
                      orderLineId={line.id}
                      quantity={line.quantity}
                      shipments={line.shipments}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
