import { z } from 'zod';

export const priceBookSchema = z.object({
  name: z.string().min(1).max(160),
  isStandard: z.boolean().default(false),
});

export type PriceBookFormInput = z.infer<typeof priceBookSchema>;

export const priceBookEntrySchema = z.object({
  priceBookId: z.string().min(1),
  productId: z.string().min(1),
  unitPriceCents: z.number().int().positive(),
});

export type PriceBookEntryFormInput = z.infer<typeof priceBookEntrySchema>;

export const promotionSchema = z
  .object({
    productId: z.string().min(1),
    discountPct: z.coerce.number().int().min(1).max(100),
    startDate: z.coerce.date(),
    endDate: z.coerce.date(),
  })
  .refine((data) => data.endDate > data.startDate, {
    message: 'endDate must be after startDate',
    path: ['endDate'],
  });

export type PromotionFormInput = z.infer<typeof promotionSchema>;
