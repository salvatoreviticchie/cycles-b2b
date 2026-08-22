import { z } from 'zod';

export const assortmentSchema = z.object({
  name: z.string().min(1).max(120),
});

export type AssortmentFormInput = z.infer<typeof assortmentSchema>;

export const addProductToAssortmentSchema = z.object({
  productId: z.string().min(1),
});

export type AddProductToAssortmentInput = z.infer<typeof addProductToAssortmentSchema>;

export const addAccountToAssortmentSchema = z.object({
  accountId: z.string().min(1),
});

export type AddAccountToAssortmentInput = z.infer<typeof addAccountToAssortmentSchema>;
