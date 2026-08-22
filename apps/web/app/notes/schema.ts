import { z } from 'zod';

export const noteSchema = z.object({
  title: z.string().min(1).max(120),
  body: z.string().min(1).max(10000),
});

export type NoteFormInput = z.infer<typeof noteSchema>;
