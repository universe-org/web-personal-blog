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
    /** The planets it appears under: ids from src/data/topics.ts. */
    topics: z.array(z.enum(["security", "cloud", "platforms", "automation", "observability", "ai-agents", "kubernetes"])),
    tags: z.array(z.string()),
    level: z.string(),
    validated: z.string(),
    /** Interactive figure shown above the article body. */
    lab: z.enum(["egress"]).optional(),
    /** Drafts render in `npm run dev` only, never in a production build. */
    draft: z.boolean().default(false),
  }),
});

export const collections = { posts };
