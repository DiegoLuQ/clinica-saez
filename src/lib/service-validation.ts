import { z } from "zod";

export const priceOptionSchema = z.object({
  label: z.string().trim().min(1).max(80),
  price: z.number().int().min(0),
});

const optionalTrimmedString = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .nullable()
    .optional()
    .transform((v) => (v && v.length > 0 ? v : null));

export const serviceBaseSchema = z.object({
  name: z.string().trim().min(2).max(180),
  category: z.string().trim().min(2).max(50),
  icon: z.string().trim().min(1).max(16).default("✦"),
  description: z.string().trim().min(5).max(2000),
  price: z.number().int().min(0).nullable().optional(),
  priceOptions: z.array(priceOptionSchema).max(12).nullable().optional(),
  highlights: z.array(z.string().trim().min(1).max(240)).max(20).nullable().optional(),
  imageUrl: optionalTrimmedString(500),
  seoTitle: optionalTrimmedString(180),
  metaDescription: optionalTrimmedString(320),
  isStandardConsult: z.boolean().optional(),
  showPrice: z.boolean().optional(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const updateServiceSchema = serviceBaseSchema.partial();
