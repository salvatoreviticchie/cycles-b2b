import { z } from 'zod';

export const customerSchema = z.object({
  name: z.string().min(1).max(160),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  notes: z.string().max(2000).optional(),
  primaryContactId: z.string().optional(),
});

export type CustomerFormInput = z.infer<typeof customerSchema>;
