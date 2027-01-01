// src/data/credentials.ts
// What the About page lists: open source work and certifications.
// Certifications shown on the About page. Employment history is NOT published
// here on purpose: people ask for it through the "Let's talk" page.

export interface CertificationGroup {
  vendor: string;
  items: string[];
}

export const certifications: CertificationGroup[] = [
  { vendor: "CNCF (Kubestronaut)", items: ["KCNA", "KCSA", "CKA", "CKAD", "CKS"] },
  { vendor: "GitHub", items: ["Foundations", "Actions", "Advanced Security"] },
  { vendor: "AWS", items: ["Cloud Practitioner", "Developer Associate", "Solutions Architect Associate"] },
  { vendor: "Microsoft Azure", items: ["AZ-900", "AZ-104"] },
  { vendor: "HashiCorp", items: ["Terraform Associate"] },
  { vendor: "Platform Engineering", items: ["Introduction to Platform Engineering", "GitOps for Platform Engineering"] },
];

/** Merged or open contributions, each with its link. */
export const openSource: { label: Record<"en" | "es", string>; url: string }[] = [
  { label: { en: "Installing with Helm, the published page", es: "Instalar con Helm, la página publicada" }, url: "https://opentelemetry.io/es/docs/platforms/kubernetes/helm/" },
  { label: { en: "The translation, PR #8191", es: "La traducción, PR #8191" }, url: "https://github.com/open-telemetry/opentelemetry.io/pull/8191" },
  { label: { en: "A link I got wrong, fixed in PR #8337", es: "Un enlace que escribí mal, corregido en el PR #8337" }, url: "https://github.com/open-telemetry/opentelemetry.io/pull/8337" },
  { label: { en: "The Operator page, PR #13255", es: "La página del Operator, PR #13255" }, url: "https://github.com/open-telemetry/opentelemetry.io/pull/13255" },
];
