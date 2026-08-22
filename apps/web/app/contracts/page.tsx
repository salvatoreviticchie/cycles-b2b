import { listAccounts, listContracts, listPriceBooks } from '@repo/db';
import Link from 'next/link';
import { ContractForm } from './contract-form';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';

export const dynamic = 'force-dynamic';

function ComplianceBadge({
  minimumVolumeUnits,
  isCompliant,
}: {
  minimumVolumeUnits: number | null;
  isCompliant: boolean | null;
}) {
  if (minimumVolumeUnits == null || isCompliant == null) {
    return <Badge variant="secondary">No commitment</Badge>;
  }
  if (isCompliant) {
    return (
      <Badge variant="outline" className={cn('text-emerald-700 dark:text-emerald-400')}>
        Compliant
      </Badge>
    );
  }
  return <Badge variant="destructive">Breached</Badge>;
}

export default async function ContractsPage() {
  const [contracts, accounts, priceBooks] = await Promise.all([
    listContracts(),
    listAccounts(),
    listPriceBooks(),
  ]);

  return (
    <main className="space-y-8">
      <h1 className="font-heading text-3xl">Contracts</h1>

      <Card>
        <CardHeader>
          <CardTitle>New contract</CardTitle>
        </CardHeader>
        <CardContent>
          <ContractForm accounts={accounts} priceBooks={priceBooks} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All contracts</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Account</TableHead>
                <TableHead>Price book</TableHead>
                <TableHead>Dates</TableHead>
                <TableHead>Committed</TableHead>
                <TableHead>Actual</TableHead>
                <TableHead>SLA</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {contracts.map((contract) => (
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
                  <TableCell>
                    <Link href={`/contracts/${contract.id}`} className="underline underline-offset-4">
                      {contract.startDate.toISOString().slice(0, 10)} —{' '}
                      {contract.endDate ? contract.endDate.toISOString().slice(0, 10) : 'open'}
                    </Link>
                  </TableCell>
                  <TableCell>{contract.minimumVolumeUnits ?? '—'}</TableCell>
                  <TableCell>{contract.actualVolumeUnits}</TableCell>
                  <TableCell>
                    <ComplianceBadge
                      minimumVolumeUnits={contract.minimumVolumeUnits}
                      isCompliant={contract.isCompliant}
                    />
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
