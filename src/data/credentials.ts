// src/data/credentials.ts
// Certifications shown on the home page. Employment history is NOT published
// here on purpose: people ask for it through the "Let's talk" page.

export interface CertificationGroup {
  vendor: string;
  items: string[];
}

export const certifications: CertificationGroup[] = [
  { vendor: "CNCF · Kubestronaut", items: ["KCNA", "KCSA", "CKA", "CKAD", "CKS"] },
  { vendor: "GitHub", items: ["Foundations", "Actions", "Advanced Security"] },
  { vendor: "AWS", items: ["Cloud Practitioner", "Developer Associate", "Solutions Architect Associate"] },
  { vendor: "Microsoft Azure", items: ["AZ-900", "AZ-104"] },
  { vendor: "HashiCorp", items: ["Terraform Associate"] },
  { vendor: "Platform Engineering", items: ["Introduction to Platform Engineering", "GitOps for Platform Engineering"] },
];

export const certificationCount = certifications.reduce((n, g) => n + g.items.length, 0);
