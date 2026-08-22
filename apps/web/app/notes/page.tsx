import { listNotes } from '@repo/db';
import Link from 'next/link';
import { NoteForm } from './note-form';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';

export const dynamic = 'force-dynamic';

export default async function NotesPage() {
  const notes = await listNotes();

  return (
    <main className="space-y-8">
      <h1 className="font-heading text-3xl">Notes</h1>

      <Card>
        <CardHeader>
          <CardTitle>New note</CardTitle>
        </CardHeader>
        <CardContent>
          <NoteForm />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>All notes</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Title</TableHead>
                <TableHead>Body</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {notes.map((note) => (
                <TableRow key={note.id}>
                  <TableCell className="font-medium">
                    <Link href={`/notes/${note.id}`} className="underline underline-offset-4">
                      {note.title}
                    </Link>
                  </TableCell>
                  <TableCell>{note.body}</TableCell>
                  <TableCell>{note.createdAt.toISOString()}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </main>
  );
}
