import { listGroupsets } from '@repo/db';
import Link from 'next/link';
import { GroupsetForm } from './groupset-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { ProductImage } from '@/components/product-image';

export const dynamic = 'force-dynamic';

export default async function GroupsetsPage() {
  const groupsets = await listGroupsets();

  return (
    <main className="space-y-8">
      <h1 className="font-heading text-3xl">Groupsets</h1>

      <Card>
        <CardHeader>
          <CardTitle>New groupset</CardTitle>
        </CardHeader>
        <CardContent>
          <GroupsetForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All groupsets</CardTitle>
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
              {groupsets.map((groupset) => (
                <TableRow key={groupset.id}>
                  <TableCell>
                    <ProductImage src={groupset.imageUrl} alt={groupset.name} />
                  </TableCell>
                  <TableCell className="font-medium">
                    <Link href={`/groupsets/${groupset.id}`} className="underline underline-offset-4">
                      {groupset.name}
                    </Link>
                  </TableCell>
                  <TableCell>{groupset.reference}</TableCell>
                  <TableCell>{groupset.size}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
