import { getCustomer } from '@repo/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

export default async function CustomerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const customer = await getCustomer(id);

  if (!customer) notFound();

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">{customer.name}</h1>
        <p className="text-muted-foreground">
          {customer.email}
          {customer.email && customer.phone ? ' · ' : ''}
          {customer.phone}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Clienteling</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          <p>
            <span className="text-muted-foreground">Primary associate:</span>{' '}
            {customer.primaryContact
              ? `${customer.primaryContact.name} — ${customer.primaryContact.account.name}`
              : 'None'}
          </p>
          <p>
            <span className="text-muted-foreground">Notes:</span>{' '}
            {customer.notes || 'None'}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Purchases</CardTitle>
        </CardHeader>
        <CardContent>
          {customer.retailSales.length === 0 ? (
            <p className="text-muted-foreground text-sm">No purchases yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Boutique</TableHead>
                  <TableHead>Bike</TableHead>
                  <TableHead>Price</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customer.retailSales.map((sale) => (
                  <TableRow key={sale.id}>
                    <TableCell className="font-medium">
                      <Link href={`/sales/${sale.id}`} className="underline underline-offset-4">
                        {sale.createdAt.toISOString().slice(0, 10)}
                      </Link>
                    </TableCell>
                    <TableCell>{sale.account.name}</TableCell>
                    <TableCell>
                      {sale.bikeAsset.bike.sku} — Serial {sale.bikeAsset.serialNumber}
                    </TableCell>
                    <TableCell>{(sale.unitPriceCents / 100).toFixed(2)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </main>
  );
}
