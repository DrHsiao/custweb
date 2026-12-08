import { defineCollection, z } from 'astro:content';

const news = defineCollection({
    type: 'content',
    schema: z.object({
        title: z.string(),
        date: z.string().or(z.date()).transform((val) => new Date(val)),
        image: z.string().optional(),
        summary: z.string(),
    }),
});

export const collections = { news };
