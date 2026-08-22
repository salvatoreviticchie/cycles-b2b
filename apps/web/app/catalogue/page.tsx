import { listAssortments, listProducts } from '@repo/db';
import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ProductImage } from '@/components/product-image';

export const dynamic = 'force-dynamic';

const kindToPath = {
  BIKE: 'bikes',
  WHEELSET: 'wheelsets',
  GROUPSET: 'groupsets',
  FRAME: 'frames',
} as const;

export default async function CataloguePage() {
  const [products, assortments] = await Promise.all([listProducts(), listAssortments()]);

  const assortmentsByProductId = new Map<string, { id: string; name: string }[]>();
  for (const assortment of assortments) {
    for (const product of assortment.products) {
      const existing = assortmentsByProductId.get(product.id) ?? [];
      existing.push({ id: assortment.id, name: assortment.name });
      assortmentsByProductId.set(product.id, existing);
    }
  }

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">Catalogue</h1>
        <p className="text-muted-foreground">
          Every product, across Bikes, Wheelsets, Groupsets, and Frames. Not everything here
          is sellable — Frames are only ever assembled into a Bike, so they're excluded from
          pricing, ordering, and replenishment. Products are created automatically from their
          respective pages, not here.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All products</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead></TableHead>
                <TableHead>Kind</TableHead>
                <TableHead>Details</TableHead>
                <TableHead>Sellable</TableHead>
                <TableHead>Assortments</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products.map((product) => {
                const productAssortments = assortmentsByProductId.get(product.productId) ?? [];
                return (
                  <TableRow key={product.productId}>
                    <TableCell>
                      <ProductImage src={product.imageUrl} alt={product.label} />
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary">{product.kind}</Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      <Link
                        href={`/${kindToPath[product.kind]}/${product.entityId}`}
                        className="underline underline-offset-4"
                      >
                        {product.label}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {product.sellable ? (
                        <Badge
                          variant="outline"
                          className="text-emerald-700 dark:text-emerald-400"
                        >
                          Yes
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Component only</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {productAssortments.length === 0 ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                          {productAssortments.map((assortment) => (
                            <Link key={assortment.id} href={`/assortments/${assortment.id}`}>
                              <Badge variant="outline">{assortment.name}</Badge>
                            </Link>
                          ))}
                        </div>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
