// src/data/projects.ts
// Only work that can be shown or verified. Leave `url` out when the repo is
// private: never publish a placeholder link.

export type Lang = "en" | "es";

export interface Project {
  slug: string;
  kind: "lab" | "demo" | "oss";
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  tags: string[];
  links?: { label: string; url: string }[];
}

export const projects: Project[] = [
  {
    slug: "cilium-egress-guard",
    kind: "lab",
    title: {
      en: "Egress containment with Cilium",
      es: "Contención de egress con Cilium",
    },
    description: {
      en: "A local, reproducible lab: an agent-like workload, a default-deny perimeter, a domain allowlist, and Hubble showing every verdict. It is the live demo behind my KCD Buenos Aires talk.",
      es: "Laboratorio local y reproducible: una carga que se comporta como un agente, un perímetro que deniega por defecto, una lista de dominios permitidos y Hubble mostrando cada veredicto. Es la demo en vivo de mi charla en KCD Buenos Aires.",
    },
    tags: ["Cilium", "Hubble", "Kubernetes", "kind"],
  },
  {
    slug: "idp-backstage",
    kind: "demo",
    title: {
      en: "Developer portal with Backstage",
      es: "Portal de desarrollador con Backstage",
    },
    description: {
      en: "A demo portal where a form becomes an infrastructure request: a catalog, self-service templates, and scorecards on top of Terraform and GitHub Actions. All data is fictional.",
      es: "Portal de demostración donde un formulario se convierte en una solicitud de infraestructura: catálogo, plantillas de autoservicio y scorecards sobre Terraform y GitHub Actions. Todos los datos son ficticios.",
    },
    tags: ["Backstage", "Terraform", "GitHub Actions", "Platform Engineering"],
  },
  {
    slug: "opentelemetry-es",
    kind: "oss",
    title: {
      en: "OpenTelemetry docs in Spanish",
      es: "Documentación de OpenTelemetry en español",
    },
    description: {
      en: "Contributions to the Spanish localization of opentelemetry.io, starting with the Helm charts for Kubernetes.",
      es: "Contribuciones a la localización al español de opentelemetry.io, empezando por los charts de Helm para Kubernetes.",
    },
    tags: ["OpenTelemetry", "Helm", "Docs"],
    links: [
      { label: "PR #8191", url: "https://github.com/open-telemetry/opentelemetry.io/pull/8191" },
      { label: "PR #8337", url: "https://github.com/open-telemetry/opentelemetry.io/pull/8337" },
    ],
  },
];
