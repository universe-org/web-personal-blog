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
    /** Where it was tested and with which versions. Leave it out when nothing was tested. */
    validated: z.string().optional(),
    /** Interactive figure shown above the article body. */
    lab: z.enum(["egress"]).optional(),
    /** Its drawing in TileArt.astro, for the home page and the social image. */
    art: z.enum(["egress", "capacity"]).optional(),
    /** Drafts render in `npm run dev` only, never in a production build. */
    draft: z.boolean().default(false),
  }),
});

// The full story of each lab: labs/<slug>/{es,en}.md. Its title, topics, and links live in src/data/labs.ts.
const labs = defineCollection({
  loader: glob({ pattern: "*/{en,es}.md", base: "./src/content/labs" }),
  schema: z.object({}),
});

export const collections = { posts, labs };
