import { z } from "zod";

export const slugSchema = z
  .string()
  .trim()
  .min(2)
  .max(100)
  .regex(/^[a-z0-9-]+$/, "Slug must be lowercase letters, numbers, and hyphens.");

export const publicEnquirySchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    email: z.string().trim().email().max(254),
    company: z.string().trim().max(150).optional().or(z.literal("")),
    phone: z.string().trim().max(30).optional().or(z.literal("")),
    brief: z.string().trim().min(10).max(5000),
    serviceSlugs: z.array(slugSchema).max(8).optional().default([]),
    budgetBand: z.string().trim().max(100).optional(),
    timeline: z.string().trim().max(100).optional(),
    source: z.enum(["start-a-project", "contact"]).default("start-a-project"),
    consent: z.literal(true),
    idempotencyKey: z.string().trim().min(8).max(128),
    turnstileToken: z.string().optional(),
  })
  .strict();

export const convertEnquirySchema = z
  .object({
    projectTitle: z.string().trim().min(2).max(150),
    expectedVersion: z.number().int().min(1),
  })
  .strict();

export const adminCategoryCreateSchema = z
  .object({
    name: z.string().trim().min(2).max(100),
    slug: slugSchema,
    description: z.string().trim().max(500).default(""),
    sortOrder: z.number().int().min(0).max(9999).default(0),
  })
  .strict();

export const adminServiceCreateSchema = z
  .object({
    categoryId: z.string().uuid(),
    title: z.string().trim().min(2).max(120),
    slug: slugSchema,
    summary: z.string().trim().max(500).default(""),
    body: z.string().trim().max(20000).default(""),
  })
  .strict();
