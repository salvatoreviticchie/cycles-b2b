import { z } from 'zod';

export const contractSchema = z.object({
  accountId: z.string().min(1),
  priceBookId: z.string().min(1),
  startDate: z.coerce.date(),
  endDate: z.coerce.date().optional(),
  minimumVolumeUnits: z.coerce.number().int().nonnegative().optional(),
});

export type ContractFormInput = z.infer<typeof contractSchema>;
