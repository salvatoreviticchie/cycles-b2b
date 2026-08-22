import { listWheelsets } from '@repo/db';
import Link from 'next/link';
import { WheelsetForm } from './wheelset-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ProductImage } from '@/components/product-image';

export const dynamic = 'force-dynamic';

export default async function WheelsetsPage() {
  const wheelsets = await listWheelsets();

  return (
    <main className="space-y-8">
      <h1 className="font-heading text-3xl">Wheelsets</h1>

      <Card>
        <CardHeader>
          <CardTitle>New wheelset</CardTitle>
        </CardHeader>
        <CardContent>
          <WheelsetForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All wheelsets</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead></TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Reference</TableHead>
                <TableHead>Size</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {wheelsets.map((wheelset) => (
                <TableRow key={wheelset.id}>
                  <TableCell>
                    <ProductImage src={wheelset.imageUrl} alt={wheelset.name} />
                  </TableCell>
                  <TableCell className="font-medium">
                    <Link
                      href={`/wheelsets/${wheelset.id}`}
                      className="underline underline-offset-4"
                    >
                      {wheelset.name}
                    </Link>
                  </TableCell>
                  <TableCell>{wheelset.reference}</TableCell>
                  <TableCell>{wheelset.size}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
