// src/data/feeds.ts
// RSS and sitemap, written by hand to keep the project free of extra packages.
import { siteConfig, ui } from "./site";
import { getPosts, postSlug, type Lang } from "./posts";
import { labs } from "./labs";
import { topicIds } from "./topics";

const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const xml = (body: string) =>
  new Response(`<?xml version="1.0" encoding="UTF-8"?>\n${body}`, {
    headers: { "Content-Type": "application/xml; charset=utf-8" },
  });

export async function rss(lang: Lang) {
  const items = (await getPosts(lang)).map(p => {
    const url = `${siteConfig.url}/${lang}/blog/${postSlug(p)}/`;
    return `<item><title>${esc(p.data.title)}</title><link>${url}</link><guid>${url}</guid><description>${esc(p.data.excerpt)}</description><pubDate>${p.data.date.toUTCString()}</pubDate></item>`;
  });
  return xml(`<rss version="2.0"><channel><title>${esc(siteConfig.name)}</title><link>${siteConfig.url}/${lang}/</link><description>${esc(ui[lang].blog.lede)}</description><language>${lang}</language>${items.join("")}</channel></rss>`);
}

export async function sitemap() {
  const posts = (await getPosts("en")).map(p => `blog/${postSlug(p)}/`);
  // The articles index stays out until there is something in it.
  const blog = posts.length > 0 ? ["blog/", ...posts] : [];
  const paths = ["", "talks/", "labs/", ...labs.map(l => `labs/${l.slug}/`), "about/", "contact/", ...topicIds.map(t => `topics/${t}/`), ...blog];
  const urls = (["en", "es"] as const).flatMap(l => paths.map(p => `<url><loc>${siteConfig.url}/${l}/${p}</loc></url>`));
  return xml(`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.join("")}</urlset>`);
}
