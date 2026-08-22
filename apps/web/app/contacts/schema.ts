import { z } from 'zod';

export const contactSchema = z.object({
  accountId: z.string().min(1),
  name: z.string().min(1).max(160),
  email: z.string().email().optional(),
  role: z.string().optional(),
});

export type ContactFormInput = z.infer<typeof contactSchema>;
