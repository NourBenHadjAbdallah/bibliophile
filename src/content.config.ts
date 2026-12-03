import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Every field here matches a field in public/admin/config.yml (the CMS form).
// If you add a field in one place, add it in the other.

const articles = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    author: z.string().default(''),
    lang: z.enum(['ar', 'fr']).default('ar'),
    excerpt: z.string().default(''),
    cover: z.string().optional().nullable(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    sample: z.boolean().default(false),
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/events' }),
  schema: z.object({
    title_ar: z.string(),
    title_fr: z.string().optional().nullable(),
    date: z.coerce.date(),
    // 'month' = only the month is confirmed: the site shows "May 2026" instead of a day.
    date_precision: z.enum(['day', 'month']).default('day'),
    type: z
      .enum(['reading', 'poetry', 'author', 'lecture', 'fair', 'cinema', 'camping', 'other'])
      .default('other'),
    location_ar: z.string().default(''),
    location_fr: z.string().optional().nullable(),
    summary_ar: z.string().default(''),
    summary_fr: z.string().optional().nullable(),
    description_fr: z.string().optional().nullable(),
    guests_ar: z.string().optional().nullable(),
    guests_fr: z.string().optional().nullable(),
    partners_ar: z.string().optional().nullable(),
    partners_fr: z.string().optional().nullable(),
    sources: z
      .array(z.object({ label: z.string(), url: z.string() }))
      .default([]),
    cover: z.string().optional().nullable(),
    gallery: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    sample: z.boolean().default(false),
  }),
});

const pages = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/pages' }),
  schema: z.object({
    title: z.string(),
    sample: z.boolean().default(false),
    // true = proposed text from the knowledge base, still waiting for the association's approval
    pending: z.boolean().default(false),
  }),
});

export const collections = { articles, events, pages };
