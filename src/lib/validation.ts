import { z } from "zod";

export const claimSchema = z.object({ productId: z.uuid() });
export const purchaseRequestSchema = z.object({ productId: z.uuid() });

export const productSubmissionSchema = z.object({
  title: z.string().trim().min(3).max(80),
  shortDescription: z.string().trim().min(8).max(180),
  description: z.string().trim().min(20).max(6000),
  categorySlug: z.string().trim().min(1).max(48),
  features: z.array(z.string().trim().min(2).max(120)).max(12),
  requirements: z.string().trim().max(1200).nullable(),
  installation: z.string().trim().max(3000).nullable(),
  compatibility: z.string().trim().max(600).nullable(),
  version: z.string().trim().regex(/^[A-Za-z0-9._+-]{1,32}$/),
  priceRobux: z.number().int().min(0).max(1_000_000),
  isFree: z.boolean(),
  gamePassId: z.string().trim().regex(/^[0-9]{1,24}$/).nullable(),
}).refine((value) => value.isFree ? value.priceRobux === 0 : value.priceRobux > 0, {
  path: ["priceRobux"],
  message: "Free resources must have a price of zero. Paid resources must have a price above zero.",
});

export const profileUpdateSchema = z.object({
  displayName: z.string().trim().min(2).max(40),
  username: z.string().trim().toLowerCase().regex(/^[a-z0-9_-]{3,24}$/),
  biography: z.string().trim().max(600),
});

export function parseJson<T>(schema: z.ZodType<T>, value: unknown) {
  return schema.safeParse(value);
}
