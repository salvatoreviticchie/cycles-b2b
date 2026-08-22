import { prisma } from './index';

export type NoteInput = { title: string; body: string };

export async function listNotes() {
  return prisma.note.findMany({ orderBy: { createdAt: 'desc' } });
}

export async function createNote(input: NoteInput) {
  return prisma.note.create({ data: input });
}

export async function getNote(id: string) {
  return prisma.note.findUnique({ where: { id } });
}
