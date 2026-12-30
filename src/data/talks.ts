// src/data/talks.ts
// The page shows title, event, place, and tags. Nothing else, on purpose.
// `date` is never displayed: it only sorts the list, newest first.

import type { TopicId } from "./topics";

export type Lang = "en" | "es";

export interface Talk {
  slug: string;
  title: Record<Lang, string>;
  event: string;      // proper name, not translated
  location: string;
  country: string;    // ISO 3166-1 alpha-2, links the talk to the map
  date: string;       // ISO, sorting only
  url?: string;       // slides or recording; makes the title a link
  topics: TopicId[];  // the planets it appears under
  tags: string[];
}

export const talks: Talk[] = [
  {
    slug: "egress-cilium",
    date: "2026-10-04",
    event: "KCD Buenos Aires 2026",
    location: "Buenos Aires, AR",
    country: "AR",
    title: {
      en: "Your agent can call anywhere: egress containment with Cilium",
      es: "Tu agente puede llamar a cualquier lado: contención de egress con Cilium",
    },
    topics: ["security", "ai-agents", "kubernetes"],
    tags: ["Cilium", "Kubernetes", "eBPF", "Hubble"],
  },
  {
    slug: "golden-paths-backstage",
    date: "2026-08-22", // approximate
    event: "KCD Lima 2026",
    location: "Lima, PE",
    country: "PE",
    title: {
      en: "Building Golden Paths for your team with Backstage",
      es: "Construyendo Golden Paths para tu equipo con Backstage",
    },
    topics: ["platforms", "automation"],
    tags: ["Backstage", "Platform Engineering", "Helm"],
  },
  {
    slug: "pull-request-como-firewall",
    date: "2026-06-13", // approximate
    event: "GitHub Community Day Lima 2026",
    location: "Lima, PE",
    country: "PE",
    title: {
      en: "Your Pull Request as a firewall",
      es: "Tu Pull Request como firewall",
    },
    topics: ["security", "automation"],
    tags: ["GitHub", "DevSecOps", "Branch protection"],
  },
];

export const talksSorted = [...talks].sort((a, b) => b.date.localeCompare(a.date));

/** One map marker per country, however many talks it holds. */
export const talksByCountry = [...new Set(talksSorted.map(t => t.country))].map(country => ({
  country,
  count: talksSorted.filter(t => t.country === country).length,
}));
