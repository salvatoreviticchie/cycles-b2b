import { getGroupset } from '@repo/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ProductImage } from '@/components/product-image';

export const dynamic = 'force-dynamic';

export default async function GroupsetDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const groupset = await getGroupset(id);

  if (!groupset) notFound();

  return (
    <main className="space-y-8">
      <div className="flex items-start gap-6">
        <ProductImage src={groupset.imageUrl} alt={groupset.name} size="lg" />
        <div>
          <h1 className="font-heading text-3xl">{groupset.name}</h1>
          <p className="text-muted-foreground">
            {groupset.reference}
            {groupset.size ? ` · ${groupset.size}` : ''}
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Assembled into</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {groupset.bikes.map((bike) => (
                <TableRow key={bike.id}>
                  <TableCell className="font-medium">
                    <Link href={`/bikes/${bike.id}`} className="underline underline-offset-4">
                      {bike.sku}
                    </Link>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Compatible with</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>SKU</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {groupset.compatibleWithBikes.map((bike) => (
                <TableRow key={bike.id}>
                  <TableCell className="font-medium">
                    <Link href={`/bikes/${bike.id}`} className="underline underline-offset-4">
                      {bike.sku}
                    </Link>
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
