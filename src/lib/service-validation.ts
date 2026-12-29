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

export const procedureStepSchema = z.object({
  title: z.string().trim().min(1).max(120),
  detail: z.string().trim().min(1).max(500),
});

export const procedureFaqSchema = z.object({
  question: z.string().trim().min(2).max(240),
  answer: z.string().trim().min(2).max(800),
});

export const procedureDetailsSchema = z
  .object({
    overview: optionalTrimmedString(2000),
    audience: optionalTrimmedString(1000),
    duration: optionalTrimmedString(160),
    sessions: optionalTrimmedString(160),
    aftercare: z.array(z.string().trim().min(1).max(300)).max(12).optional(),
    steps: z.array(procedureStepSchema).max(10).optional(),
    faqs: z.array(procedureFaqSchema).max(10).optional(),
  })
  .nullable()
  .optional();

export const serviceBaseSchema = z.object({
  name: z.string().trim().min(2).max(180),
  category: z.string().trim().min(2).max(50),
  icon: z.string().trim().min(1).max(16).default("✦"),
  description: z.string().trim().min(5).max(2000),
  price: z.number().int().min(0).nullable().optional(),
  priceOptions: z.array(priceOptionSchema).max(12).nullable().optional(),
  highlights: z.array(z.string().trim().min(1).max(240)).max(20).nullable().optional(),
  imageUrl: optionalTrimmedString(500),
  imagePosition: optionalTrimmedString(32),
  seoTitle: optionalTrimmedString(180),
  metaDescription: optionalTrimmedString(320),
  procedureDetails: procedureDetailsSchema,
  specialistId: z.number().int().positive().nullable().optional(),
  isStandardConsult: z.boolean().optional(),
  isFeatured: z.boolean().optional(),
  showPrice: z.boolean().optional(),
  active: z.boolean().optional(),
  sortOrder: z.number().int().min(0).optional(),
});

export const updateServiceSchema = serviceBaseSchema.partial();

export const serviceImportSchema = serviceBaseSchema.extend({
  id: z.number().int().positive().optional(),
  slug: z.string().trim().min(2).max(180).optional(),
});
