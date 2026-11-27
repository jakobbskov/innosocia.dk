import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const slug = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
const fagafsnit = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/fagafsnit' }),
  schema: z.object({
    title: z.string().min(1), slug, book: z.enum(['hovedbogen','vaerk-a','vaerk-b','vaerk-c','vaerk-d']),
    chapter: z.string().min(1), order: z.number().int().positive(),
    summary: z.string().min(1), themes: z.array(slug).min(1),
    status: z.enum(['kladde','udgivet']).default('kladde'),
    version: z.string().min(1).optional(), updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    author: z.string().min(1).optional(), license: z.string().min(1).optional(),
    tools: z.array(slug).default([]), related: z.array(z.string().regex(/^[a-z0-9-]+\/[a-z0-9-]+$/)).default([]),
  }).superRefine((data, ctx) => {
    if (data.status === 'udgivet') for (const key of ['version','updated','author','license'] as const) {
      if (!data[key]) ctx.addIssue({code:'custom',path:[key],message:'Påkrævet ved udgivelse'});
    }
  }),
});
export const collections = { fagafsnit };
