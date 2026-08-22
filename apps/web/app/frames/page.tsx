import { listFrames } from '@repo/db';
import Link from 'next/link';
import { FrameForm } from './frame-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ProductImage } from '@/components/product-image';

export const dynamic = 'force-dynamic';

export default async function FramesPage() {
  const frames = await listFrames();

  return (
    <main className="space-y-8">
      <h1 className="font-heading text-3xl">Bike frames</h1>

      <Card>
        <CardHeader>
          <CardTitle>New bike frame</CardTitle>
        </CardHeader>
        <CardContent>
          <FrameForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All bike frames</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead></TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Reference</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {frames.map((frame) => (
                <TableRow key={frame.id}>
                  <TableCell>
                    <ProductImage src={frame.imageUrl} alt={frame.name} />
                  </TableCell>
                  <TableCell className="font-medium">
                    <Link
                      href={`/frames/${frame.id}`}
                      className="underline underline-offset-4"
                    >
                      {frame.name}
                    </Link>
                  </TableCell>
                  <TableCell>{frame.reference}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
