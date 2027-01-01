// src/data/labs.ts
// A lab is something set up to answer a question, with what went wrong included.
// Once its article is published, `sections` shrinks to the question and the answer:
// the article tells the rest. The proof next to it lives in evidence.ts, under the
// same slug. `links` is for a public repository: leave it out when there is none.

import type { TopicId } from "./topics";

export type Lang = "en" | "es";

export interface CaseSection {
  heading: Record<Lang, string>;
  text: Record<Lang, string>;
}

export interface Lab {
  slug: string;       // also the anchor: /labs/#<slug>
  title: Record<Lang, string>;
  sections: CaseSection[];
  topics: TopicId[];  // the planets it appears under
  tags: string[];
  talk?: string;      // slug in talks.ts
  post?: string;      // article slug; linked only once it is published
  links?: { label: Record<Lang, string>; url: string }[];
}

export const labs: Lab[] = [
  {
    slug: "cilium-egress-guard",
    title: {
      en: "Limiting who a program can call, with Cilium",
      es: "Limitar a quién puede llamar un programa, con Cilium",
    },
    sections: [
      {
        heading: { en: "The question", es: "La pregunta" },
        text: {
          en: "An AI agent picks where to connect while it runs. Can the network let it reach one site and nothing else?",
          es: "Un agente de IA elige a dónde conectarse mientras corre. ¿La red puede dejarlo llegar a un solo sitio y a ninguno más?",
        },
      },
      {
        heading: { en: "What happened", es: "Lo que pasó" },
        text: {
          en: "Yes, by domain name: only the listed site answered. But the rule can’t see the path or the account, so allowing api.github.com allows every repository on it.",
          es: "Sí, por nombre de dominio: solo respondió el sitio de la lista. Pero la regla no ve la ruta ni la cuenta, así que permitir api.github.com permite cualquier repositorio que esté ahí.",
        },
      },
    ],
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
    sections: [
      {
        heading: { en: "Every team started over", es: "Cada equipo empezaba de nuevo" },
        text: {
          en: "When each team invents its own pipeline, its own observability, and its own way to deploy, the same work gets done several times.",
          es: "Cuando cada equipo inventa su pipeline, su observabilidad y su forma de desplegar, el mismo trabajo se hace varias veces.",
        },
      },
      {
        heading: { en: "One form for all of it", es: "Un formulario para todo eso" },
        text: {
          en: "For my KCD Lima 2026 talk I built a portal with Backstage, an open source framework for internal portals. Its form asked for seven fields and created a Java microservice with everything around it. Access between systems used OIDC, so there were no static credentials.",
          es: "Para mi charla en KCD Lima 2026 armé un portal con Backstage, un framework de código abierto para portales internos. Su formulario pedía siete datos y creaba un microservicio en Java con todo lo que lo rodea. Los accesos entre sistemas usaban OIDC, sin credenciales estáticas.",
        },
      },
      {
        heading: { en: "What broke while I built it", es: "Lo que falló al construirlo" },
        text: {
          en: "A regular expression in bash left environment variables empty, so the catalog looked alive when it wasn’t. And a recursive chown broke PostgreSQL every time I ran the install script again.",
          es: "Una expresión regular en bash dejaba variables de entorno vacías, así que el catálogo parecía vivo sin estarlo. Y un chown recursivo rompía PostgreSQL cada vez que repetía el script de instalación.",
        },
      },
      {
        heading: { en: "Where it is now", es: "Dónde está ahora" },
        text: {
          en: "It was my own lab, made for the talk, and I have since taken it down.",
          es: "Era un laboratorio propio, hecho para la charla, y ya lo desmonté.",
        },
      },
    ],
    topics: ["cloud", "platforms", "automation"],
    tags: ["Backstage", "SonarQube", "Argo CD", "Amazon EKS", "Grafana"],
    talk: "golden-paths-backstage",
  },
];
