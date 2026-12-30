// src/data/egressLab.ts
// Real verdicts from the cilium-egress-guard lab (Hubble captures, 2026-09-04).
// `source: "test"` marks the one result that comes from the connectivity test
// and not from a capture. Do not edit these to make the story prettier.

export type Verdict = "forwarded" | "dropped" | "unresolved";

export interface LabStep {
  id: string;
  policy: { en: string; es: string };
  rows: { target: string; verdict: Verdict; source?: "test" }[];
}

export const labSteps: LabStep[] = [
  {
    id: "open",
    policy: { en: "No policy", es: "Sin política" },
    rows: [
      { target: "DNS", verdict: "forwarded" },
      { target: "httpbin.org", verdict: "forwarded" },
      { target: "wttr.in", verdict: "forwarded" },
    ],
  },
  {
    id: "deny",
    policy: { en: "Default deny", es: "Denegar todo" },
    rows: [
      { target: "DNS", verdict: "dropped" },
      { target: "httpbin.org", verdict: "unresolved" },
      { target: "wttr.in", verdict: "unresolved" },
    ],
  },
  {
    id: "dns",
    policy: { en: "+ DNS", es: "+ DNS" },
    rows: [
      { target: "DNS", verdict: "forwarded" },
      { target: "httpbin.org", verdict: "dropped" },
      { target: "wttr.in", verdict: "dropped" },
    ],
  },
  {
    id: "fqdn",
    policy: { en: "+ Domain", es: "+ Dominio" },
    rows: [
      { target: "DNS", verdict: "forwarded" },
      { target: "httpbin.org", verdict: "forwarded", source: "test" },
      { target: "wttr.in", verdict: "dropped" },
    ],
  },
];
