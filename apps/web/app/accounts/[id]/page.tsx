import { getAccount, listSellableProducts } from '@repo/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { CreateReorderButton } from './create-reorder-button';
import { ReplenishmentRuleForm } from './replenishment-rule-form';
import { StoreVisitForm } from './store-visit-form';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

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

function ComplianceBadge({
  minimumVolumeUnits,
  isCompliant,
}: {
  minimumVolumeUnits: number | null;
  isCompliant: boolean | null;
}) {
  if (minimumVolumeUnits == null || isCompliant == null) {
    return <Badge variant="secondary">No commitment</Badge>;
  }
  if (isCompliant) {
    return (
      <Badge variant="outline" className={cn('text-emerald-700 dark:text-emerald-400')}>
        Compliant
      </Badge>
    );
  }
  return <Badge variant="destructive">Breached</Badge>;
}

export default async function AccountDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const account = await getAccount(id);

  if (!account) notFound();

  const products = await listSellableProducts();

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">{account.name}</h1>
        <p className="text-muted-foreground">
          {account.type} · {account.ownership} · {account.country}
          {account.city ? `, ${account.city}` : ''} · {account.status}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contacts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Email</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {account.contacts.map((contact) => (
                <TableRow key={contact.id}>
                  <TableCell className="font-medium">
                    <Link href={`/contacts/${contact.id}`} className="underline underline-offset-4">
                      {contact.name}
                    </Link>
                  </TableCell>
                  <TableCell>{contact.role}</TableCell>
                  <TableCell>{contact.email}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Contracts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Price book</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>SLA</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {account.contracts.map((contract) => (
                <TableRow key={contract.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/contracts/${contract.id}`}
                      className="underline underline-offset-4"
                    >
                      {contract.priceBook.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {contract.startDate.toISOString().slice(0, 10)} —{' '}
                    {contract.endDate ? contract.endDate.toISOString().slice(0, 10) : 'open'}
                  </TableCell>
                  <TableCell>
                    <ComplianceBadge
                      minimumVolumeUnits={contract.minimumVolumeUnits}
                      isCompliant={contract.isCompliant}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assortment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="mb-2 text-sm font-medium">Active</h3>
            {account.activeAssortment ? (
              <Link href={`/assortments/${account.activeAssortment.id}`}>
                <Badge variant="secondary">{account.activeAssortment.name}</Badge>
              </Link>
            ) : (
              <p className="text-muted-foreground text-sm">
                None active — manage this from the assortment&apos;s own page.
              </p>
            )}
          </div>
          {account.assortments.filter((link) => link.status !== 'ACTIVE').length > 0 ? (
            <div>
              <h3 className="mb-2 text-sm font-medium">Previously active</h3>
              <div className="flex flex-wrap gap-1.5">
                {account.assortments
                  .filter((link) => link.status !== 'ACTIVE')
                  .map((link) => (
                    <Link key={link.id} href={`/assortments/${link.assortment.id}`}>
                      <Badge variant="ghost">{link.assortment.name}</Badge>
                    </Link>
                  ))}
              </div>
            </div>
          ) : null}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Stock position</CardTitle>
        </CardHeader>
        <CardContent>
          {account.stockPosition.length === 0 ? (
            <p className="text-muted-foreground text-sm">Nothing shipped to this account yet.</p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Received</TableHead>
                  <TableHead>Sold out</TableHead>
                  <TableHead>On hand</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {account.stockPosition.map((row) => (
                  <TableRow key={row.productId}>
                    <TableCell className="font-medium">
                      {productHref(row.product) ? (
                        <Link
                          href={productHref(row.product)!}
                          className="underline underline-offset-4"
                        >
                          {productLabel(row.product)}
                        </Link>
                      ) : (
                        productLabel(row.product)
                      )}
                    </TableCell>
                    <TableCell>{row.receivedQuantity}</TableCell>
                    <TableCell>{row.soldOutQuantity}</TableCell>
                    <TableCell>{row.onHand}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
          <p className="text-muted-foreground mt-3 text-xs">
            &quot;Sold out&quot; only tracks serialized Bikes (via warranty activation) —
            Wheelsets/Groupsets have no sell-out signal yet, so their on-hand figure is cumulative
            units shipped.
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Replenishment</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="mb-2 text-sm font-medium">Reorder suggestions</h3>
            {account.replenishmentSuggestions.length === 0 ? (
              <p className="text-muted-foreground text-sm">
                Nothing below its par level right now.
              </p>
            ) : (
              <div className="space-y-3">
                {account.replenishmentSuggestions.map((suggestion) => (
                  <div
                    key={suggestion.productId}
                    className="flex items-center justify-between gap-4 border-b pb-3 text-sm last:border-0"
                  >
                    <div>
                      <p className="font-medium">{productLabel(suggestion.product)}</p>
                      <p className="text-muted-foreground text-xs">
                        On hand {suggestion.onHand} / par {suggestion.parLevelUnits}
                      </p>
                    </div>
                    <CreateReorderButton
                      accountId={account.id}
                      productId={suggestion.productId}
                      quantity={suggestion.suggestedQuantity}
                    />
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-medium">Par levels</h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Par level</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {account.replenishmentRules.map((rule) => (
                  <TableRow key={rule.id}>
                    <TableCell className="font-medium">{productLabel(rule.product)}</TableCell>
                    <TableCell>{rule.parLevelUnits}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <div>
            <h3 className="mb-2 text-sm font-medium">Set par level</h3>
            <ReplenishmentRuleForm accountId={account.id} products={products} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Store visits</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <h3 className="mb-2 text-sm font-medium">History</h3>
            {account.storeVisits.length === 0 ? (
              <p className="text-muted-foreground text-sm">No visits logged yet.</p>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Planogram</TableHead>
                    <TableHead>Displays</TableHead>
                    <TableHead>Notes</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {account.storeVisits.map((visit) => (
                    <TableRow key={visit.id}>
                      <TableCell className="font-medium">
                        {visit.visitedAt.toISOString().slice(0, 10)}
                      </TableCell>
                      <TableCell>{visit.planogramCompliant ? '✓' : '✗'}</TableCell>
                      <TableCell>{visit.displaysStocked ? '✓' : '✗'}</TableCell>
                      <TableCell>{visit.notes}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-sm font-medium">Log visit</h3>
            <StoreVisitForm accountId={account.id} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Lines</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {account.orders.map((order) => (
                <TableRow key={order.id}>
                  <TableCell className="font-medium">
                    <Link href={`/orders/${order.id}`} className="underline underline-offset-4">
                      {order.orderDate.toISOString().slice(0, 10)}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {order.lines.map((line) => (
                      <div key={line.id}>
                        {productLabel(line.product)} × {line.quantity}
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
