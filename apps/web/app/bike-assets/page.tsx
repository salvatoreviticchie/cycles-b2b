import { listBikeAssets, listBikes } from '@repo/db';
import Link from 'next/link';
import { ActivateWarrantyForm } from './activate-warranty-form';
import { BikeAssetForm } from './bike-asset-form';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

type AssetStatus = 'AVAILABLE' | 'RESERVED' | 'SOLD' | 'SOLD_OUT';

function StatusBadge({ status }: { status: AssetStatus }) {
  if (status === 'AVAILABLE') {
    return (
      <Badge variant="outline" className={cn('text-emerald-700 dark:text-emerald-400')}>
        Available
      </Badge>
    );
  }
  if (status === 'SOLD') return <Badge variant="secondary">Sold (sell-in)</Badge>;
  if (status === 'SOLD_OUT') {
    return (
      <Badge variant="outline" className={cn('text-blue-700 dark:text-blue-400')}>
        Sold out (sell-out)
      </Badge>
    );
  }
  return <Badge variant="outline">Reserved</Badge>;
}

export default async function BikeAssetsPage() {
  const [assets, bikes] = await Promise.all([listBikeAssets(), listBikes()]);

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">Assets</h1>
        <p className="text-muted-foreground">
          Every serialized physical bike — the unit the sales process actually transacts
          against. &quot;Sold&quot; is sell-in (the brand&apos;s sale to the account);
          &quot;sold out&quot; hypothetically tracks sell-out via warranty activation.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Register serial</CardTitle>
        </CardHeader>
        <CardContent>
          <BikeAssetForm bikes={bikes} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All assets</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Serial</TableHead>
                <TableHead>Bike</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Warranty (sell-out)</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assets.map((asset) => (
                <TableRow key={asset.id}>
                  <TableCell className="font-medium">{asset.serialNumber}</TableCell>
                  <TableCell>
                    <Link href={`/bikes/${asset.bike.id}`} className="underline underline-offset-4">
                      {asset.bike.sku}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={asset.status} />
                  </TableCell>
                  <TableCell>
                    {asset.status === 'SOLD' ? <ActivateWarrantyForm assetId={asset.id} /> : null}
                    {asset.status === 'SOLD_OUT' ? (
                      <span className="text-muted-foreground text-sm">
                        {asset.warrantyActivatedAt?.toISOString().slice(0, 10)}
                        {asset.warrantyOwnerName ? ` — ${asset.warrantyOwnerName}` : ''}
                      </span>
                    ) : null}
                    {asset.status === 'AVAILABLE' || asset.status === 'RESERVED' ? (
                      <span className="text-muted-foreground text-sm">—</span>
                    ) : null}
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
