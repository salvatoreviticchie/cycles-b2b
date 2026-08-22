import { z } from 'zod';

export const frameSchema = z.object({
  reference: z.string().min(1),
  name: z.string().min(1).max(160),
  imageUrl: z.string().url().optional(),
});

export type FrameFormInput = z.infer<typeof frameSchema>;
