import { getContact } from '@repo/db';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const dynamic = 'force-dynamic';

export default async function ContactDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const contact = await getContact(id);

  if (!contact) notFound();

  return (
    <main className="space-y-8">
      <div>
        <h1 className="font-heading text-3xl">{contact.name}</h1>
        <p className="text-muted-foreground">{contact.role}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>Email: {contact.email ?? '—'}</p>
          <p>
            Account:{' '}
            <Link href={`/accounts/${contact.account.id}`} className="underline underline-offset-4">
              {contact.account.name}
            </Link>
          </p>
        </CardContent>
      </Card>
    </main>
  );
}
