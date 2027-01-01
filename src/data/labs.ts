// src/data/labs.ts
// A lab is something set up to answer a question, with what went wrong included.
// This is its card: the list, the home page, and the topics use it. The full story is
// Markdown in src/content/labs/<slug>/{es,en}.md, and the proof shown next to it lives
// in evidence.ts, under the same slug. `links` is for a public repository: leave it out
// when there is none.

import type { TopicId } from "./topics";

export type Lang = "en" | "es";
type Text = Record<Lang, string>;

export interface Lab {
  slug: string;       // its page: /labs/<slug>/
  title: Text;
  excerpt: Text;
  when: Text;
  where: Text;
  state: Text;
  topics: TopicId[];  // the planets it appears under
  tags: string[];
  talk?: string;      // slug in talks.ts
  post?: string;      // article slug; linked only once it is published
  links?: { label: Text; url: string }[];
}

export const labs: Lab[] = [
  {
    slug: "cilium-egress-guard",
    title: {
      en: "Limiting who a program can call, with Cilium",
      es: "Limitar a quién puede llamar un programa, con Cilium",
    },
    excerpt: {
      en: "A local cluster to find out whether the network can let a program reach one site and nothing else.",
      es: "Un clúster local para saber si la red puede dejar que un programa llegue a un solo sitio y a ninguno más.",
    },
    when: { en: "August and September 2026", es: "Agosto y septiembre de 2026" },
    where: { en: "One computer, with Docker", es: "Una computadora, con Docker" },
    state: { en: "Created and deleted with one command", es: "Se crea y se borra con un comando" },
    topics: ["security", "observability", "ai-agents", "kubernetes"],
    tags: ["Cilium", "Hubble", "Kubernetes", "kind"],
    talk: "egress-cilium",
    post: "egress-cilium",
  },
  {
    slug: "idp-backstage",
    title: {
      en: "A developer portal with Backstage",
      es: "Un portal de desarrollador con Backstage",
    },
    excerpt: {
      en: "One form that creates a microservice with its repository, its pipeline, its deployment, and its dashboards.",
      es: "Un formulario que crea un microservicio con su repositorio, su pipeline, su despliegue y sus tableros.",
    },
    when: { en: "April to August 2026", es: "De abril a agosto de 2026" },
    where: { en: "AWS", es: "AWS" },
    state: { en: "Taken down after the talk", es: "Desmontado después de la charla" },
    topics: ["cloud", "platforms", "automation"],
    tags: ["Backstage", "SonarQube", "Argo CD", "Amazon EKS", "Grafana"],
    talk: "golden-paths-backstage",
  },
];
