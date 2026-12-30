import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// One folder per article, one file per language: posts/<slug>/{es,en}.md
const posts = defineCollection({
  loader: glob({ pattern: "*/{en,es}.md", base: "./src/content/posts" }),
  schema: z.object({
    title: z.string(),
    excerpt: z.string(),
    date: z.coerce.date(),
    tags: z.array(z.string()),
    level: z.string(),
    validated: z.string(),
    /** Drafts render in `npm run dev` only, never in a production build. */
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
