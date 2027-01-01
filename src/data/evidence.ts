// src/data/evidence.ts
// The proof shown next to each project, keyed by project slug. Everything here is
// copied from a real source (a capture, a policy, a form, a diff). If one line
// comes from a different source than the rest, it says so. Do not tidy it up.

type Text = Record<"en" | "es", string>;

export interface LogLine {
  time?: string;
  target: string;
  verdict: Text;
  ok?: boolean;
}

export type Evidence =
  | { type: "policy"; title: Text; code: string; logTitle: Text; log: { when: Text; lines: LogLine[] }[]; caption: Text; note: Text }
  | { type: "form"; title: Text; fields: Text[]; outputTitle: Text; output: Text[]; caption: Text }
  | { type: "diff"; title: Text; lines: { op: "-" | "+"; text: string }[]; caption: Text };

const denied: Text = { en: "DROPPED POLICY_DENIED", es: "DROPPED POLICY_DENIED" };

export const evidence: Record<string, Evidence> = {
  // Hubble captures of the cilium-egress-guard lab, 2026-09-04, UTC.
  "cilium-egress-guard": {
    type: "policy",
    title: { en: "The rule, with one allowed site", es: "La regla, con un solo sitio permitido" },
    code: `kind: CiliumNetworkPolicy
metadata:
  name: allow-fqdn
spec:
  endpointSelector:
    matchLabels:
      app: agent
  egress:
    - toFQDNs:
        - matchName: httpbin.org
      toPorts:
        - ports:
            - port: "443"
              protocol: TCP`,
    logTitle: { en: "What the network recorded", es: "Lo que registró la red" },
    log: [
      {
        when: { en: "Everything closed except DNS", es: "Todo cerrado, salvo el DNS" },
        lines: [
          { time: "20:17:23", target: "httpbin.org:443", verdict: denied },
          { time: "20:17:26", target: "wttr.in:443", verdict: denied },
        ],
      },
      {
        when: { en: "With one site allowed", es: "Con un sitio permitido" },
        lines: [
          { target: "httpbin.org:443", verdict: { en: "answered *", es: "respondió *" }, ok: true },
          { time: "20:19:12", target: "wttr.in:443", verdict: denied },
        ],
      },
    ],
    caption: {
      en: "Policy excerpt and Hubble captures from September 4, 2026, UTC.",
      es: "Extracto de la política y capturas de Hubble del 4 de septiembre de 2026, UTC.",
    },
    note: {
      en: "* From the connectivity test; that flow is not in the capture.",
      es: "* Resultado de la prueba de conectividad; ese flujo no está en la captura.",
    },
  },
  "idp-backstage": {
    type: "form",
    title: { en: "What the “Java Microservice” form asked for", es: "Lo que pedía el formulario “Java Microservice”" },
    fields: [
      { en: "Name", es: "Nombre" },
      { en: "Description", es: "Descripción" },
      { en: "Owner team", es: "Equipo dueño" },
      { en: "Business domain", es: "Dominio de negocio" },
      { en: "Port", es: "Puerto" },
      { en: "Java version", es: "Versión de Java" },
      { en: "Repository visibility", es: "Visibilidad del repositorio" },
    ],
    outputTitle: { en: "What it created", es: "Lo que creaba" },
    output: [
      { en: "A GitHub repository with branch protection, CODEOWNERS, and a pull request template", es: "Repositorio en GitHub con protección de rama, CODEOWNERS y plantilla de pull request" },
      { en: "CI with build, tests, and SonarQube", es: "CI con build, tests y SonarQube" },
      { en: "An image in ECR, deployed to EKS by Argo CD", es: "Imagen en ECR, desplegada en EKS con Argo CD" },
      { en: "A Grafana dashboard with data in it", es: "Dashboard de Grafana con datos" },
      { en: "The same alerts every service gets", es: "Las alertas comunes a todos los servicios" },
    ],
    caption: { en: "Fields and results of the KCD Lima 2026 demo.", es: "Campos y resultados de la demo de KCD Lima 2026." },
  },
  "opentelemetry-es": {
    type: "diff",
    title: { en: "The fix, in PR #8337", es: "La corrección, en el PR #8337" },
    lines: [
      { op: "-", text: "Si eliges usar Helm, puedes usar [las charts de Helm para OpenTelemetry]" },
      { op: "-", text: "(<https://github.com/open-telemetry/opentelemetry-helm-charts>) para gestionar" },
      { op: "+", text: "Si eliges usar Helm, puedes usar" },
      { op: "+", text: "[las charts de Helm para OpenTelemetry](https://github.com/open-telemetry/opentelemetry-helm-charts)" },
    ],
    caption: {
      en: "Excerpt from the diff. The link was split in two and didn’t work as a link.",
      es: "Extracto del diff. El enlace estaba partido en dos y no funcionaba como enlace.",
    },
  },
};
