import { z } from 'zod';

export const groupsetSchema = z.object({
  reference: z.string().min(1),
  name: z.string().min(1).max(160),
  size: z.string().optional(),
  imageUrl: z.string().url().optional(),
});

export type GroupsetFormInput = z.infer<typeof groupsetSchema>;
