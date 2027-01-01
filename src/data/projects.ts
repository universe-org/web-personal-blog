// src/data/projects.ts
// Each project is told as a case: what the problem was, what was done, what
// happened, and what went wrong or stays unsolved. The proof next to it lives in
// evidence.ts, under the same slug. Only work that can be shown or verified:
// leave `links` out when the repo is private, never publish a placeholder.

import type { TopicId } from "./topics";

export type Lang = "en" | "es";

export interface CaseSection {
  heading: Record<Lang, string>;
  text: Record<Lang, string>;
}

export interface Project {
  slug: string;       // also the anchor: /portfolio/#<slug>
  kind: "lab" | "demo" | "oss";
  title: Record<Lang, string>;
  sections: CaseSection[];
  topics: TopicId[];  // the planets it appears under
  tags: string[];
  talk?: string;      // slug in talks.ts
  post?: string;      // article slug; linked only once it is published
  links?: { label: Record<Lang, string>; url: string }[];
}

export const projects: Project[] = [
  {
    slug: "cilium-egress-guard",
    kind: "lab",
    title: {
      en: "Limiting who a program can call, with Cilium",
      es: "Limitar a quién puede llamar un programa, con Cilium",
    },
    sections: [
      {
        heading: { en: "Everything was reachable", es: "Todo estaba al alcance" },
        text: {
          en: "In Kubernetes, a pod with no network policy can connect to any address. An AI agent makes that riskier: it picks its destinations while it runs, and the choice can come from text nobody on the team wrote.",
          es: "En Kubernetes, un pod sin políticas de red puede conectarse a cualquier dirección. Con un agente de IA el riesgo crece: elige sus destinos mientras corre, y esa elección puede venir de un texto que nadie del equipo escribió.",
        },
      },
      {
        heading: { en: "Three rules, one at a time", es: "Tres reglas, una por una" },
        text: {
          en: "I set up a local cluster with Cilium, which enforces the network rules, and a pod that tries to call httpbin.org and wttr.in. First I blocked all outbound traffic. Then I allowed only name lookups (DNS). Last, I added a single domain.",
          es: "Monté un clúster local con Cilium, que aplica las reglas de red, y un pod que intenta llamar a httpbin.org y a wttr.in. Primero bloqueé toda la salida. Después permití solo la consulta de nombres (DNS). Al final agregué un único dominio.",
        },
      },
      {
        heading: { en: "Only the listed site answered", es: "Solo respondió el sitio de la lista" },
        text: {
          en: "With DNS open, both sites were still blocked. Once httpbin.org was on the list it answered, and wttr.in stayed blocked. Hubble, Cilium’s traffic log, recorded the drops.",
          es: "Con el DNS abierto, los dos sitios seguían bloqueados. Cuando httpbin.org entró en la lista, respondió, y wttr.in siguió bloqueado. Los bloqueos quedaron en Hubble, el registro de tráfico de Cilium.",
        },
      },
      {
        heading: { en: "What it doesn’t solve", es: "Lo que no resuelve" },
        text: {
          en: "The rule decides by domain name. It can’t see the path or the account. If you allow api.github.com, you allow any repository on it, including ones that aren’t yours.",
          es: "La regla decide por nombre de dominio. No ve la ruta ni la cuenta. Si permites api.github.com, permites cualquier repositorio que esté ahí, aunque no sea tuyo.",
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
    kind: "demo",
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
  {
    slug: "opentelemetry-es",
    kind: "oss",
    title: {
      en: "OpenTelemetry docs in Spanish",
      es: "Documentación de OpenTelemetry en español",
    },
    sections: [
      {
        heading: { en: "A missing page", es: "Una página que faltaba" },
        text: {
          en: "OpenTelemetry is an open source project for collecting metrics, logs, and traces. Its page on installing with Helm, the Kubernetes package manager, had no Spanish version.",
          es: "OpenTelemetry es un proyecto de código abierto para recoger métricas, logs y trazas. Su página sobre cómo instalarlo con Helm, el gestor de paquetes de Kubernetes, no tenía versión en español.",
        },
      },
      {
        heading: { en: "Twenty-two lines", es: "Veintidós líneas" },
        text: {
          en: "I translated it in PR #8191. It was merged and is now part of the official documentation. Later I translated the page about the Operator, in PR #13255.",
          es: "La traduje en el PR #8191. Se fusionó y hoy es parte de la documentación oficial. Más adelante traduje la página del Operator, en el PR #13255.",
        },
      },
      {
        heading: { en: "A link I got wrong", es: "Un enlace que escribí mal" },
        text: {
          en: "In that first version, a link was split across two lines with the wrong syntax. I fixed it in PR #8337.",
          es: "En esa primera versión, un enlace quedó partido en dos líneas y con la sintaxis equivocada. Lo corregí en el PR #8337.",
        },
      },
    ],
    topics: ["observability", "kubernetes"],
    tags: ["OpenTelemetry", "Helm", "Docs"],
    links: [
      { label: { en: "Published page", es: "Página publicada" }, url: "https://opentelemetry.io/es/docs/platforms/kubernetes/helm/" },
      { label: { en: "PR #8191", es: "PR #8191" }, url: "https://github.com/open-telemetry/opentelemetry.io/pull/8191" },
      { label: { en: "PR #8337", es: "PR #8337" }, url: "https://github.com/open-telemetry/opentelemetry.io/pull/8337" },
      { label: { en: "PR #13255", es: "PR #13255" }, url: "https://github.com/open-telemetry/opentelemetry.io/pull/13255" },
    ],
  },
];
