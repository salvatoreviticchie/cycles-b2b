import { listAccounts, listBoutiqueStock, listCustomers, listRetailSales } from '@repo/db';
import Link from 'next/link';
import { SaleForm } from './sale-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

export default async function SalesPage() {
  const [accounts, customers, stock, sales] = await Promise.all([
    listAccounts(),
    listCustomers(),
    listBoutiqueStock(),
    listRetailSales(),
  ]);

  const boutiques = accounts.filter(
    (account) => account.ownership === 'INTERNAL' && account.type === 'BOUTIQUE',
  );

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">Sales</h1>
        <p className="text-muted-foreground">
          In-store checkout — sells a specific serialized bike already in stock at a boutique.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New sale</CardTitle>
        </CardHeader>
        <CardContent>
          <SaleForm boutiques={boutiques} customers={customers} stock={stock} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All sales</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Boutique</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Bike</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Payment</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {sales.map((sale) => (
                <TableRow key={sale.id}>
                  <TableCell className="font-medium">
                    <Link href={`/sales/${sale.id}`} className="underline underline-offset-4">
                      {sale.createdAt.toISOString().slice(0, 10)}
                    </Link>
                  </TableCell>
                  <TableCell>{sale.account.name}</TableCell>
                  <TableCell>
                    <Link
                      href={`/customers/${sale.customer.id}`}
                      className="underline underline-offset-4"
                    >
                      {sale.customer.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {sale.bikeAsset.bike.sku} — Serial {sale.bikeAsset.serialNumber}
                  </TableCell>
                  <TableCell>{(sale.unitPriceCents / 100).toFixed(2)}</TableCell>
                  <TableCell>
                    {sale.payments.length > 1
                      ? `Split (${sale.payments.length})`
                      : (sale.payments[0]?.method ?? '—')}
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
