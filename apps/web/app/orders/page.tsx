import { listAccounts, listOrders, listSellableProducts } from '@repo/db';
import Link from 'next/link';
import { OrderForm } from './order-form';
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
  bike: { id: string; sku: string } | null;
  wheelset: { id: string; name: string } | null;
  groupset: { id: string; name: string } | null;
};

function productLabel(product: ProductDetail) {
  if (product.bike) return `Bike — ${product.bike.sku}`;
  if (product.wheelset) return `Wheelset — ${product.wheelset.name}`;
  if (product.groupset) return `Groupset — ${product.groupset.name}`;
  return 'Unknown product';
}

function productHref(product: ProductDetail) {
  if (product.bike) return `/bikes/${product.bike.id}`;
  if (product.wheelset) return `/wheelsets/${product.wheelset.id}`;
  if (product.groupset) return `/groupsets/${product.groupset.id}`;
  return null;
}

export default async function OrdersPage() {
  const [orders, accounts, products] = await Promise.all([
    listOrders(),
    listAccounts(),
    listSellableProducts(),
  ]);

  return (
    <main className="space-y-8">
      <h1 className="font-heading text-3xl">Orders</h1>

      <Card>
        <CardHeader>
          <CardTitle>New order</CardTitle>
        </CardHeader>
        <CardContent>
          <OrderForm accounts={accounts} products={products} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead>Date</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Lines</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/accounts/${order.account.id}`}
                      className="underline underline-offset-4"
                    >
                      {order.account.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link href={`/orders/${order.id}`} className="underline underline-offset-4">
                      {order.orderDate.toISOString().slice(0, 10)}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <OrderStatusBadge status={order.status} />
                  </TableCell>
                  <TableCell>
                    {order.lines.map((line) => (
                      <div key={line.id}>
                        {productHref(line.product) ? (
                          <Link
                            href={productHref(line.product)!}
                            className="underline underline-offset-4"
                          >
                            {productLabel(line.product)}
                          </Link>
                        ) : (
                          productLabel(line.product)
                        )}{' '}
                        × {line.quantity}
                      </div>
                    ))}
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
