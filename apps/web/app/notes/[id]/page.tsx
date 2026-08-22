import { getNote } from '@repo/db';
import { notFound } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export const dynamic = 'force-dynamic';

export default async function NoteDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const note = await getNote(id);

  if (!note) notFound();

  return (
    <main className="space-y-8">
      <h1 className="font-heading text-3xl">{note.title}</h1>

      <Card>
        <CardHeader>
          <CardTitle>Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm">
          <p>{note.body}</p>
          <p className="text-muted-foreground">{note.createdAt.toISOString()}</p>
        </CardContent>
      </Card>
    </main>
  );
}
