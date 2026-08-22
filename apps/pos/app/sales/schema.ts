import { z } from 'zod';

export const paymentInputSchema = z.object({
  method: z.enum(['CARD', 'CASH', 'WIRE_TRANSFER']),
  amountCents: z.coerce.number().int().positive(),
});

export const retailSaleSchema = z
  .object({
    accountId: z.string().min(1),
    customerId: z.string().min(1),
    bikeAssetId: z.string().min(1),
    unitPriceCents: z.coerce.number().int().positive(),
    payments: z.array(paymentInputSchema).min(1),
  })
  .superRefine((data, ctx) => {
    const paymentsTotal = data.payments.reduce((sum, payment) => sum + payment.amountCents, 0);
    if (paymentsTotal !== data.unitPriceCents) {
      ctx.addIssue({
        code: 'custom',
        path: ['payments'],
        message: `Payments (${paymentsTotal}) must add up to the sale price (${data.unitPriceCents})`,
      });
    }
  });

export type RetailSaleFormInput = z.infer<typeof retailSaleSchema>;
