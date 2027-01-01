// src/data/posts.ts
import { existsSync } from "node:fs";
import { getCollection, type CollectionEntry } from "astro:content";

export type Lang = "en" | "es";
export type Post = CollectionEntry<"posts">;

export const postSlug = (post: Post) => post.id.split("/")[0];

/** Published articles in one language, newest first. Drafts only in dev. */
export async function getPosts(lang: Lang): Promise<Post[]> {
  const all = await getCollection("posts", p =>
    p.id.endsWith(`/${lang}`) && (import.meta.env.DEV || !p.data.draft));
  return all.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** The article's own image for social networks, made with scripts/og.mjs. */
export const postImage = (post: Post) => {
  const file = `/og/${post.id.replace("/", "-")}.png`;
  return existsSync(`public${file}`) ? file : undefined;
};

export const readingMinutes = (post: Post) =>
  Math.max(1, Math.round((post.body ?? "").split(/\s+/).length / 200));

export const formatDate = (d: Date, lang: Lang) =>
  d.toLocaleDateString(lang === "en" ? "en-US" : "es-PE", {
    year: "numeric", month: "long", day: "numeric", timeZone: "UTC",
  });
