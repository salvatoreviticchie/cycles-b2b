import { getContract } from '@repo/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

export default async function ContractDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const contract = await getContract(id);

  if (!contract) notFound();

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">
          {contract.account.name} — {contract.priceBook.name}
        </h1>
        <p className="text-muted-foreground">
          {contract.startDate.toISOString().slice(0, 10)} —{' '}
          {contract.endDate ? contract.endDate.toISOString().slice(0, 10) : 'open'}
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>
            Account:{' '}
            <Link href={`/accounts/${contract.account.id}`} className="underline underline-offset-4">
              {contract.account.name}
            </Link>
          </p>
          <p>
            Price book:{' '}
            <Link
              href={`/price-books/${contract.priceBook.id}`}
              className="underline underline-offset-4"
            >
              {contract.priceBook.name}
            </Link>
          </p>
          <p>Committed volume: {contract.minimumVolumeUnits ?? '—'} units</p>
          <p>Actual volume: {contract.actualVolumeUnits} units</p>
          <p>
            SLA:{' '}
            <ComplianceBadge
              minimumVolumeUnits={contract.minimumVolumeUnits}
              isCompliant={contract.isCompliant}
            />
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
