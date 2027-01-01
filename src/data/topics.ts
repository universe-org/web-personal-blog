// src/data/topics.ts
// The planets of the home page. Each one opens /{lang}/topics/<id>/ with what the
// site has on that topic. Articles, projects, and talks declare their own topics;
// certifications are listed here. A topic with nothing to show does not go in.
import { getPosts, type Lang } from "./posts";
import { projects } from "./projects";
import { talksSorted } from "./talks";

export const topicIds = ["security", "cloud", "platforms", "automation", "observability", "ai-agents", "kubernetes"] as const;
export type TopicId = (typeof topicIds)[number];

interface Topic {
  name: Record<Lang, string>;
  text: Record<Lang, string>;
  certs?: { vendor: string; items: string[] }[]; // also in credentials.ts
}

export const topics: Record<TopicId, Topic> = {
  security: {
    name: { en: "Security", es: "Seguridad" },
    text: {
      en: "Who gets in, what can get out, and what is checked before it reaches production.",
      es: "Quién entra, qué puede salir y qué se revisa antes de llegar a producción.",
    },
    certs: [{ vendor: "CNCF", items: ["KCSA", "CKS"] }, { vendor: "GitHub", items: ["Advanced Security"] }],
  },
  cloud: {
    name: { en: "Cloud", es: "Nube" },
    text: {
      en: "Infrastructure on AWS and Azure, written as code.",
      es: "Infraestructura en AWS y Azure, escrita como código.",
    },
    certs: [
      { vendor: "AWS", items: ["Cloud Practitioner", "Developer Associate", "Solutions Architect Associate"] },
      { vendor: "Microsoft Azure", items: ["AZ-900", "AZ-104"] },
      { vendor: "HashiCorp", items: ["Terraform Associate"] },
    ],
  },
  platforms: {
    name: { en: "Platforms", es: "Plataformas" },
    text: {
      en: "Portals and templates, so each team doesn’t start from scratch.",
      es: "Portales y plantillas para que cada equipo no empiece de cero.",
    },
    certs: [{ vendor: "Platform Engineering", items: ["Introduction to Platform Engineering"] }],
  },
  automation: {
    name: { en: "Automation", es: "Automatización" },
    text: {
      en: "What a machine can check, create, or deploy so nobody repeats the steps.",
      es: "Lo que una máquina puede revisar, crear o desplegar para que nadie repita los pasos.",
    },
    certs: [{ vendor: "GitHub", items: ["Actions"] }, { vendor: "Platform Engineering", items: ["GitOps for Platform Engineering"] }],
  },
  observability: {
    name: { en: "Observability", es: "Observabilidad" },
    text: {
      en: "Metrics, logs, and traces to understand what goes on inside a system.",
      es: "Métricas, registros y trazas para entender qué pasa dentro de un sistema.",
    },
  },
  "ai-agents": {
    name: { en: "AI agents", es: "Agentes de IA" },
    text: {
      en: "Programs that decide on their own who to call, and how to set limits on them.",
      es: "Programas que deciden solos a quién llamar, y cómo ponerles límites.",
    },
  },
  kubernetes: {
    name: { en: "Kubernetes", es: "Kubernetes" },
    text: {
      en: "Applications in containers: how they connect, how they are protected, and how they are run.",
      es: "Aplicaciones en contenedores: cómo se conectan, se protegen y se operan.",
    },
    certs: [{ vendor: "CNCF (Kubestronaut)", items: ["KCNA", "KCSA", "CKA", "CKAD", "CKS"] }],
  },
};

export async function topicContent(id: TopicId, lang: Lang) {
  return {
    posts: (await getPosts(lang)).filter(p => p.data.topics.includes(id)),
    projects: projects.filter(p => p.topics.includes(id)),
    talks: talksSorted.filter(t => t.topics.includes(id)),
    certs: topics[id].certs ?? [],
  };
}
