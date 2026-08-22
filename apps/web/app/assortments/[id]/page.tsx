import { getAssortment, listAccounts, listProducts } from '@repo/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { AddAccountForm } from './add-account-form';
import { AddProductForm } from './add-product-form';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

type ProductDetail = {
  bike: { id: string; sku: string } | null;
  wheelset: { id: string; name: string } | null;
  groupset: { id: string; name: string } | null;
  frame: { id: string; name: string } | null;
};

function productLabel(product: ProductDetail) {
  if (product.bike) return `Bike — ${product.bike.sku}`;
  if (product.wheelset) return `Wheelset — ${product.wheelset.name}`;
  if (product.groupset) return `Groupset — ${product.groupset.name}`;
  if (product.frame) return `Bike frame — ${product.frame.name}`;
  return 'Unknown product';
}

function productHref(product: ProductDetail) {
  if (product.bike) return `/bikes/${product.bike.id}`;
  if (product.wheelset) return `/wheelsets/${product.wheelset.id}`;
  if (product.groupset) return `/groupsets/${product.groupset.id}`;
  if (product.frame) return `/frames/${product.frame.id}`;
  return null;
}

export default async function AssortmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const assortment = await getAssortment(id);

  if (!assortment) notFound();

  const [products, accounts] = await Promise.all([listProducts(), listAccounts()]);
  const memberProductIds = new Set(assortment.products.map((product) => product.id));
  const availableProducts = products.filter((product) => !memberProductIds.has(product.productId));

  const activeAccountIds = new Set(
    assortment.accounts.filter((link) => link.status === 'ACTIVE').map((link) => link.accountId),
  );
  const availableAccounts = accounts.filter((account) => !activeAccountIds.has(account.id));

  return (
    <main className="space-y-8">
      <h1 className="font-heading text-3xl">{assortment.name}</h1>

      <Card>
        <CardHeader>
          <CardTitle>Products</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Product</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assortment.products.map((product) => (
                <TableRow key={product.id}>
                  <TableCell className="font-medium">
                    {productHref(product) ? (
                      <Link href={productHref(product)!} className="underline underline-offset-4">
                        {productLabel(product)}
                      </Link>
                    ) : (
                      productLabel(product)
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
          <CardTitle>Add product</CardTitle>
        </CardHeader>
        <CardContent>
          <AddProductForm assortmentId={assortment.id} products={availableProducts} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Accounts</CardTitle>
        </CardHeader>
        <CardContent>
          {assortment.accounts.length === 0 ? (
            <p className="text-muted-foreground text-sm">No account has carried this yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {assortment.accounts.map((link) => (
                  <TableRow key={link.id}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/accounts/${link.account.id}`}
                        className="underline underline-offset-4"
                      >
                        {link.account.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {link.status === 'ACTIVE' ? (
                        <Badge variant="secondary">Active</Badge>
                      ) : (
                        <Badge variant="ghost">Inactive</Badge>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <p className="text-muted-foreground mt-3 text-xs">
            Only one assortment can be active per account — activating it here deactivates
            whichever assortment currently holds that slot for the chosen account.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Activate for account</CardTitle>
        </CardHeader>
        <CardContent>
          <AddAccountForm assortmentId={assortment.id} accounts={availableAccounts} />
        </CardContent>
      </Card>
    </main>
  );
}
