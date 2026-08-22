import { listWheelsets, listGroupsets, listFrames, listBikes } from '@repo/db';
import Link from 'next/link';
import { BikeForm } from './bike-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ProductImage } from '@/components/product-image';

export const dynamic = 'force-dynamic';

export default async function BikesPage() {
  const [bikes, frames, wheelsets, groupsets] = await Promise.all([
    listBikes(),
    listFrames(),
    listWheelsets(),
    listGroupsets(),
  ]);

  return (
    <main className="space-y-8">
      <h1 className="font-heading text-3xl">Bikes</h1>

      <Card>
        <CardHeader>
          <CardTitle>New bike</CardTitle>
        </CardHeader>
        <CardContent>
          <BikeForm frames={frames} wheelsets={wheelsets} groupsets={groupsets} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All bikes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead></TableHead>
                <TableHead>SKU</TableHead>
                <TableHead>Frame</TableHead>
                <TableHead>Wheelset</TableHead>
                <TableHead>Groupset</TableHead>
                <TableHead>Compatible wheelsets</TableHead>
                <TableHead>Compatible groupsets</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {bikes.map((bike) => (
                <TableRow key={bike.id}>
                  <TableCell>
                    <ProductImage src={bike.imageUrl} alt={bike.sku} />
                  </TableCell>
                  <TableCell className="font-medium">
                    <Link href={`/bikes/${bike.id}`} className="underline underline-offset-4">
                      {bike.sku}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/frames/${bike.frame.id}`}
                      className="underline underline-offset-4"
                    >
                      {bike.frame.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/wheelsets/${bike.wheelset.id}`}
                      className="underline underline-offset-4"
                    >
                      {bike.wheelset.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/groupsets/${bike.groupset.id}`}
                      className="underline underline-offset-4"
                    >
                      {bike.groupset.name}
                    </Link>
                  </TableCell>
                  <TableCell>
                    {bike.compatibleWheelsets.map((wheelset) => wheelset.name).join(', ')}
                  </TableCell>
                  <TableCell>
                    {bike.compatibleGroupsets.map((groupset) => groupset.name).join(', ')}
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
