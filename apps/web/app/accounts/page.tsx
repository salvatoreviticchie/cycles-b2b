import { listAccounts } from '@repo/db';
import Link from 'next/link';
import { AccountForm } from './account-form';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

export default async function AccountsPage() {
  const accounts = await listAccounts();

  return (
    <main className="space-y-8">
      <h1 className="font-heading text-3xl">Accounts</h1>

      <Card>
        <CardHeader>
          <CardTitle>New account</CardTitle>
        </CardHeader>
        <CardContent>
          <AccountForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All accounts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Ownership</TableHead>
                <TableHead>Country</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {accounts.map((account) => (
                <TableRow key={account.id}>
                  <TableCell className="font-medium">
                    <Link href={`/accounts/${account.id}`} className="underline underline-offset-4">
                      {account.name}
                    </Link>
                  </TableCell>
                  <TableCell>{account.type}</TableCell>
                  <TableCell>
                    <Badge variant={account.ownership === 'INTERNAL' ? 'secondary' : 'outline'}>
                      {account.ownership}
                    </Badge>
                  </TableCell>
                  <TableCell>{account.country}</TableCell>
                  <TableCell>{account.status}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
