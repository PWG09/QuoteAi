import { z } from "zod";

const MAX_CENTS = 100_000_000;
const cents = z.number().int().nonnegative().max(MAX_CENTS);
const optionalText = (max: number) => z.string().trim().max(max).optional();

export const customerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.union([z.literal(""), z.email().max(254)]).optional(),
  phone: optionalText(40),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2).max(160),
  description: optionalText(1000),
  priceCents: cents,
});

export const quoteSchema = z.object({
  customerId: z.uuid(),
  title: z.string().trim().min(2).max(180),
  notes: optionalText(5000),
  items: z
    .array(
      z.object({
        serviceId: z.uuid().nullish(),
        description: z.string().trim().min(1).max(500),
        quantity: z.number().int().positive().max(10_000),
        unitPriceCents: cents,
      }),
    )
    .min(1)
    .max(100),
});

export const aiInputSchema = z.object({ input: z.string().trim().min(3).max(6000) });

export const aiDraftSchema = z.object({
  items: z
    .array(
      z.object({
        description: z.string().min(1).max(500),
        quantity: z.number().int().positive().max(100),
        unitPriceCents: cents,
      }),
    )
    .min(1)
    .max(30),
  notes: z.string().max(3000).nullish(),
});
