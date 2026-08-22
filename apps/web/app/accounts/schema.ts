import { z } from 'zod';

export const accountSchema = z.object({
  name: z.string().min(1).max(160),
  type: z.enum(['BOUTIQUE', 'AUTHORIZED_RETAILER', 'DISTRIBUTOR', 'ONLINE']),
  ownership: z.enum(['INTERNAL', 'EXTERNAL']).default('EXTERNAL'),
  country: z.string().min(1),
  city: z.string().optional(),
  status: z.enum(['ACTIVE', 'PROSPECT', 'INACTIVE']).default('ACTIVE'),
});

export type AccountFormInput = z.infer<typeof accountSchema>;

export const replenishmentRuleSchema = z.object({
  accountId: z.string().min(1),
  productId: z.string().min(1),
  parLevelUnits: z.coerce.number().int().positive(),
});

export type ReplenishmentRuleFormInput = z.infer<typeof replenishmentRuleSchema>;

export const storeVisitSchema = z.object({
  accountId: z.string().min(1),
  visitedAt: z.coerce.date(),
  planogramCompliant: z.boolean(),
  displaysStocked: z.boolean(),
  notes: z.string().max(2000).optional(),
});

export type StoreVisitFormInput = z.infer<typeof storeVisitSchema>;
