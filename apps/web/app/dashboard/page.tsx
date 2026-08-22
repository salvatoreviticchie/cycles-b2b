import { getDashboardData } from '@repo/db';
import Link from 'next/link';
import { CreateReorderButton } from '../accounts/[id]/create-reorder-button';
import { StatusBarChart } from '@/components/status-bar-chart';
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

function StatTile({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: 'good' | 'critical';
}) {
  const toneClassName =
    tone === 'good'
      ? 'text-emerald-700 dark:text-emerald-400'
      : tone === 'critical'
        ? 'text-destructive'
        : 'text-foreground';

  return (
    <div className="rounded-lg border bg-card p-4">
      <p className="text-xs tracking-wider text-muted-foreground uppercase">{label}</p>
      <p className={cn('font-heading mt-1 text-3xl', toneClassName)}>{value}</p>
    </div>
  );
}

function StockBar({ onHand, parLevelUnits }: { onHand: number; parLevelUnits: number }) {
  const percent = Math.min((onHand / parLevelUnits) * 100, 100);
  return (
    <div className="h-1.5 w-24 overflow-hidden rounded-full bg-muted">
      <div className="h-full rounded-full bg-destructive" style={{ width: `${percent}%` }} />
    </div>
  );
}

export default async function DashboardPage() {
  const data = await getDashboardData();

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">Dashboard</h1>
        <p className="text-muted-foreground">
          A live snapshot across every account — every number here is computed on this page load,
          nothing is cached.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Contract compliance</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <StatTile label="Total contracts" value={data.totalContracts} />
            <StatTile label="Compliant" value={data.compliantCount} tone="good" />
            <StatTile label="Breached" value={data.breachedCount} tone="critical" />
          </div>

          <StatusBarChart
            data={[
              {
                label: 'Compliant',
                value: data.compliantCount,
                barClassName: 'bg-emerald-600 dark:bg-emerald-500',
              },
              {
                label: 'Breached',
                value: data.breachedCount,
                barClassName: 'bg-destructive',
              },
              {
                label: 'No commitment',
                value: data.noCommitmentCount,
                barClassName: 'bg-muted-foreground/40',
              },
            ]}
          />

          {data.breachedContracts.length > 0 ? (
            <div>
              <h3 className="mb-2 text-sm font-medium">Contracts needing attention</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Account</TableHead>
                    <TableHead>Price book</TableHead>
                    <TableHead>Committed</TableHead>
                    <TableHead>Actual</TableHead>
                    <TableHead>Shortfall</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {data.breachedContracts.map((contract) => (
                    <TableRow key={contract.id}>
                      <TableCell className="font-medium">
                        <Link
                          href={`/accounts/${contract.account.id}`}
                          className="underline underline-offset-4"
                        >
                          {contract.account.name}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <Link
                          href={`/price-books/${contract.priceBook.id}`}
                          className="underline underline-offset-4"
                        >
                          {contract.priceBook.name}
                        </Link>
                      </TableCell>
                      <TableCell>{contract.minimumVolumeUnits}</TableCell>
                      <TableCell>{contract.actualVolumeUnits}</TableCell>
                      <TableCell className="text-destructive">
                        −{(contract.minimumVolumeUnits ?? 0) - contract.actualVolumeUnits}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">No contracts are currently breached.</p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Reorder alerts</CardTitle>
        </CardHeader>
        <CardContent>
          {data.replenishmentAlerts.length === 0 ? (
            <p className="text-muted-foreground text-sm">
              Nothing is below its par level across any account right now.
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Account</TableHead>
                  <TableHead>Product</TableHead>
                  <TableHead>Stock vs. par</TableHead>
                  <TableHead>On hand</TableHead>
                  <TableHead>Par level</TableHead>
                  <TableHead>Suggested</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data.replenishmentAlerts.map((alert) => (
                  <TableRow key={`${alert.account.id}-${alert.productId}`}>
                    <TableCell className="font-medium">
                      <Link
                        href={`/accounts/${alert.account.id}`}
                        className="underline underline-offset-4"
                      >
                        {alert.account.name}
                      </Link>
                    </TableCell>
                    <TableCell>
                      {productHref(alert.product) ? (
                        <Link
                          href={productHref(alert.product)!}
                          className="underline underline-offset-4"
                        >
                          {productLabel(alert.product)}
                        </Link>
                      ) : (
                        productLabel(alert.product)
                      )}
                    </TableCell>
                    <TableCell>
                      <StockBar onHand={alert.onHand} parLevelUnits={alert.parLevelUnits} />
                    </TableCell>
                    <TableCell>{alert.onHand}</TableCell>
                    <TableCell>{alert.parLevelUnits}</TableCell>
                    <TableCell>{alert.suggestedQuantity}</TableCell>
                    <TableCell>
                      <CreateReorderButton
                        accountId={alert.account.id}
                        productId={alert.productId}
                        quantity={alert.suggestedQuantity}
                      />
                    </TableCell>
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
