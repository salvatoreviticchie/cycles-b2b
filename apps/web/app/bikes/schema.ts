import { z } from 'zod';

export const bikeSchema = z.object({
  sku: z.string().min(1),
  frameId: z.string().min(1),
  wheelsetId: z.string().min(1),
  groupsetId: z.string().min(1),
  compatibleWheelsetIds: z.array(z.string()).optional(),
  compatibleGroupsetIds: z.array(z.string()).optional(),
  imageUrl: z.string().url().optional(),
});

export type BikeFormInput = z.infer<typeof bikeSchema>;

export const bikeAssetSchema = z.object({
  bikeId: z.string().min(1),
  serialNumber: z.string().min(1),
});

export type BikeAssetFormInput = z.infer<typeof bikeAssetSchema>;

export const activateWarrantySchema = z.object({
  ownerName: z.string().optional(),
});

export type ActivateWarrantyInput = z.infer<typeof activateWarrantySchema>;
