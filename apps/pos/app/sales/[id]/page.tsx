import { getRetailSale } from '@repo/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CARD: 'Card',
  CASH: 'Cash',
  WIRE_TRANSFER: 'Wire transfer',
};

export const dynamic = 'force-dynamic';

export default async function SaleDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const sale = await getRetailSale(id);

  if (!sale) notFound();

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">
          {sale.bikeAsset.bike.sku} — Serial {sale.bikeAsset.serialNumber}
        </h1>
        <p className="text-muted-foreground">{sale.createdAt.toISOString().slice(0, 10)}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Sale</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            <span className="text-muted-foreground">Boutique:</span> {sale.account.name}
          </p>
          <p>
            <span className="text-muted-foreground">Customer:</span>{' '}
            <Link href={`/customers/${sale.customer.id}`} className="underline underline-offset-4">
              {sale.customer.name}
            </Link>
          </p>
          <p>
            <span className="text-muted-foreground">Price:</span>{' '}
            {(sale.unitPriceCents / 100).toFixed(2)}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Payment</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Method</TableHead>
                <TableHead>Amount</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sale.payments.map((payment) => (
                <TableRow key={payment.id}>
                  <TableCell>{PAYMENT_METHOD_LABELS[payment.method] ?? payment.method}</TableCell>
                  <TableCell>{(payment.amountCents / 100).toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
