import {
  listPriceBookEntries,
  listPriceBooks,
  listPromotions,
  listSellableProducts,
} from '@repo/db';
import Link from 'next/link';
import { PriceBookEntryForm } from './price-book-entry-form';
import { PriceBookForm } from './price-book-form';
import { PromotionForm } from './promotion-form';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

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

export default async function PriceBooksPage() {
  const [priceBooks, entries, products, promotions] = await Promise.all([
    listPriceBooks(),
    listPriceBookEntries(),
    listSellableProducts(),
    listPromotions(),
  ]);
  const now = new Date();

  return (
    <main className="space-y-8">
      <h1 className="font-heading text-3xl">Price books</h1>

      <Card>
        <CardHeader>
          <CardTitle>New price book</CardTitle>
        </CardHeader>
        <CardContent>
          <PriceBookForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All price books</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Kind</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {priceBooks.map((priceBook) => (
                <TableRow key={priceBook.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/price-books/${priceBook.id}`}
                      className="underline underline-offset-4"
                    >
                      {priceBook.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Badge variant={priceBook.isStandard ? 'secondary' : 'outline'}>
                      {priceBook.isStandard ? 'Standard' : 'Custom'}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>New price book entry</CardTitle>
        </CardHeader>
        <CardContent>
          <PriceBookEntryForm priceBooks={priceBooks} products={products} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All price book entries</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Price book</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Unit price</TableHead>
                <TableHead>Effective price</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {entries.map((entry) => (
                <TableRow key={entry.id}>
                  <TableCell>
                    <Link
                      href={`/price-books/${entry.priceBook.id}`}
                      className="underline underline-offset-4"
                    >
                      {entry.priceBook.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {productHref(entry.product) ? (
                      <Link href={productHref(entry.product)!} className="underline underline-offset-4">
                        {productLabel(entry.product)}
                      </Link>
                    ) : (
                      productLabel(entry.product)
                    )}
                  </TableCell>
                  <TableCell>
                    {entry.activeDiscountPct != null ? (
                      <span className="text-muted-foreground line-through">
                        {(entry.unitPriceCents / 100).toFixed(2)}
                      </span>
                    ) : (
                      (entry.unitPriceCents / 100).toFixed(2)
                    )}
                  </TableCell>
                  <TableCell>
                    {entry.activeDiscountPct != null ? (
                      <Badge variant="outline" className="text-emerald-700 dark:text-emerald-400">
                        {(entry.effectivePriceCents / 100).toFixed(2)} (-{entry.activeDiscountPct}%)
                      </Badge>
                    ) : (
                      (entry.effectivePriceCents / 100).toFixed(2)
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>New promotion</CardTitle>
        </CardHeader>
        <CardContent>
          <PromotionForm products={products} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All promotions</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
                <TableHead>Discount</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Active now</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {promotions.map((promotion) => {
                const isActive = promotion.startDate <= now && now <= promotion.endDate;
                return (
                  <TableRow key={promotion.id}>
                    <TableCell className="font-medium">
                      {productHref(promotion.product) ? (
                        <Link
                          href={productHref(promotion.product)!}
                          className="underline underline-offset-4"
                        >
                          {productLabel(promotion.product)}
                        </Link>
                      ) : (
                        productLabel(promotion.product)
                      )}
                    </TableCell>
                    <TableCell>{promotion.discountPct}%</TableCell>
                    <TableCell>
                      {promotion.startDate.toISOString().slice(0, 10)} —{' '}
                      {promotion.endDate.toISOString().slice(0, 10)}
                    </TableCell>
                    <TableCell>{isActive ? '✓' : '✗'}</TableCell>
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
