import { listAssortments } from '@repo/db';
import Link from 'next/link';
import { AssortmentForm } from './assortment-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

export default async function AssortmentsPage() {
  const assortments = await listAssortments();

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">Assortments</h1>
        <p className="text-muted-foreground">
          Curated collections of products for merchandising — e.g. a seasonal launch — not tied
          to any account or pricing.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New assortment</CardTitle>
        </CardHeader>
        <CardContent>
          <AssortmentForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All assortments</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Products</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assortments.map((assortment) => (
                <TableRow key={assortment.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/assortments/${assortment.id}`}
                      className="underline underline-offset-4"
                    >
                      {assortment.name}
                    </Link>
                  </TableCell>
                  <TableCell>{assortment.products.length}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
