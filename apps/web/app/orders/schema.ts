import { z } from 'zod';

export const orderLineInputSchema = z.object({
  productId: z.string().min(1),
  quantity: z.coerce.number().int().positive(),
});

export const orderSchema = z.object({
  accountId: z.string().min(1),
  orderDate: z.coerce.date(),
  lines: z.array(orderLineInputSchema).min(1),
});

export type OrderFormInput = z.infer<typeof orderSchema>;

export const simulateShipmentSchema = z.object({
  orderLineId: z.string().min(1),
  quantity: z.coerce.number().int().positive(),
});

export type SimulateShipmentInput = z.infer<typeof simulateShipmentSchema>;
