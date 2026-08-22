import { getBike } from '@repo/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { RegisterAssetForm } from './register-asset-form';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { ProductImage } from '@/components/product-image';

export const dynamic = 'force-dynamic';

function StatusBadge({ status }: { status: 'AVAILABLE' | 'RESERVED' | 'SOLD' | 'SOLD_OUT' }) {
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

export default async function BikeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const bike = await getBike(id);

  if (!bike) notFound();

  return (
    <main className="space-y-8">
      <div className="flex items-start gap-6">
        <ProductImage src={bike.imageUrl} alt={bike.sku} size="lg" />
        <div>
          <h1 className="font-heading text-3xl">{bike.sku}</h1>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Serial numbers</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Serial</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Registered</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bike.assets.map((asset) => (
                <TableRow key={asset.id}>
                  <TableCell className="font-medium">{asset.serialNumber}</TableCell>
                  <TableCell>
                    <StatusBadge status={asset.status} />
                  </TableCell>
                  <TableCell>{asset.createdAt.toISOString().slice(0, 10)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <RegisterAssetForm bikeId={bike.id} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Assembled from</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            Frame:{' '}
            <Link href={`/frames/${bike.frame.id}`} className="underline underline-offset-4">
              {bike.frame.name}
            </Link>
          </p>
          <p>
            Wheelset:{' '}
            <Link href={`/wheelsets/${bike.wheelset.id}`} className="underline underline-offset-4">
              {bike.wheelset.name}
            </Link>
          </p>
          <p>
            Groupset:{' '}
            <Link href={`/groupsets/${bike.groupset.id}`} className="underline underline-offset-4">
              {bike.groupset.name}
            </Link>
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Compatible accessories</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            Wheelsets:{' '}
            {bike.compatibleWheelsets.length
              ? bike.compatibleWheelsets.map((wheelset, index) => (
                  <span key={wheelset.id}>
                    {index > 0 ? ', ' : ''}
                    <Link
                      href={`/wheelsets/${wheelset.id}`}
                      className="underline underline-offset-4"
                    >
                      {wheelset.name}
                    </Link>
                  </span>
                ))
              : '—'}
          </p>
          <p>
            Groupsets:{' '}
            {bike.compatibleGroupsets.length
              ? bike.compatibleGroupsets.map((groupset, index) => (
                  <span key={groupset.id}>
                    {index > 0 ? ', ' : ''}
                    <Link href={`/groupsets/${groupset.id}`} className="underline underline-offset-4">
                      {groupset.name}
                    </Link>
                  </span>
                ))
              : '—'}
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
