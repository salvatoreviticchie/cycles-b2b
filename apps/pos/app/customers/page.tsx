import { listContacts, listCustomers } from '@repo/db';
import Link from 'next/link';
import { CustomerForm } from './customer-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

export default async function CustomersPage() {
  const [customers, contacts] = await Promise.all([listCustomers(), listContacts()]);

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">Customers</h1>
        <p className="text-muted-foreground">
          Clienteling — the people who shop with us, independent of any account or contract.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>New customer</CardTitle>
        </CardHeader>
        <CardContent>
          <CustomerForm contacts={contacts} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All customers</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Phone</TableHead>
                <TableHead>Primary associate</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {customers.map((customer) => (
                <TableRow key={customer.id}>
                  <TableCell className="font-medium">
                    <Link
                      href={`/customers/${customer.id}`}
                      className="underline underline-offset-4"
                    >
                      {customer.name}
                    </Link>
                  </TableCell>
                  <TableCell>{customer.email}</TableCell>
                  <TableCell>{customer.phone}</TableCell>
                  <TableCell>
                    {customer.primaryContact ? (
                      <>
                        {customer.primaryContact.name} — {customer.primaryContact.account.name}
                      </>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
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
