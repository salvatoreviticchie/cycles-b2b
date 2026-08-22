import { getPriceBook, listSellableProducts } from '@repo/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddEntryForm } from './add-entry-form';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

function productLabel(product: {
  bike: { sku: string } | null;
  wheelset: { name: string } | null;
  groupset: { name: string } | null;
}) {
  if (product.bike) return `Bike — ${product.bike.sku}`;
  if (product.wheelset) return `Wheelset — ${product.wheelset.name}`;
  if (product.groupset) return `Groupset — ${product.groupset.name}`;
  return 'Unknown product';
}

export default async function PriceBookDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const priceBook = await getPriceBook(id);

  if (!priceBook) notFound();

  const products = await listSellableProducts();
  const pricedProductIds = new Set(priceBook.entries.map((entry) => entry.productId));
  const unpricedProducts = products.filter((product) => !pricedProductIds.has(product.productId));

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">{priceBook.name}</h1>
        <Badge variant={priceBook.isStandard ? 'secondary' : 'outline'}>
          {priceBook.isStandard ? 'Standard' : 'Custom'}
        </Badge>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Entries</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Unit price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {priceBook.entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell className="font-medium">{productLabel(entry.product)}</TableCell>
                  <TableCell>{(entry.unitPriceCents / 100).toFixed(2)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Add entry</CardTitle>
        </CardHeader>
        <CardContent>
          <AddEntryForm priceBookId={priceBook.id} products={unpricedProducts} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contracts using this price book</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead>Dates</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {priceBook.contracts.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/contracts/${contract.id}`}
                      className="underline underline-offset-4"
                    >
                      {contract.account.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {contract.startDate.toISOString().slice(0, 10)} —{' '}
                    {contract.endDate ? contract.endDate.toISOString().slice(0, 10) : 'open'}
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
