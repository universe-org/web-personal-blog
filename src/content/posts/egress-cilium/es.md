---
title: "Tu agente puede llamar a cualquier lado"
excerpt: "Cómo encerrar en Kubernetes una carga que elige sus propios destinos: denegar todo, abrir el DNS y permitir un solo dominio con Cilium. Con lo que mostraron Hubble y la prueba de conectividad, y lo que esta política no resuelve."
date: 2026-12-29
topics: ["security", "ai-agents", "kubernetes", "observability"]
tags: ["Kubernetes", "Cilium", "Hubble", "Seguridad de red"]
level: "Intermedio"
validated: "kind, Kubernetes 1.35.5 y Cilium 1.20.1, en septiembre de 2026"
lab: egress
art: egress
---

## El problema

Una API tradicional habla con destinos que conoces antes de desplegarla: su base de datos, una cola, dos servicios. Un agente con una herramienta HTTP no funciona así. Decide en tiempo de ejecución a qué URL llamar, y esa decisión puede venir de un texto que nadie de tu equipo escribió.

Para la aplicación eso es autonomía. Para la red es **egress dinámico**: tráfico de salida hacia destinos que no estaban definidos al desplegar. Lo mismo pasa con un crawler, un conector SaaS o un runner de CI.

En Kubernetes, un pod sin políticas de red puede salir a cualquier lado. Mi punto de partida es el contrario: salir a internet es una capacidad que se autoriza, no un permiso que viene incluido.

## El laboratorio

Un clúster local con kind, Cilium como red del clúster y Hubble para observar los flujos. La carga es un pod llamado `agent` que intenta llamar a dos sitios públicos:

- `httpbin.org`, el destino que quiero permitir.
- `wttr.in`, el que quiero bloquear.

Sin políticas, los dos responden. Desde ahí apliqué tres cambios, uno por uno.

## Paso 1: denegar todo

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-egress
  namespace: agent-demo
spec:
  podSelector:
    matchLabels:
      app: agent
  policyTypes:
    - Egress
```

Es una `NetworkPolicy` estándar. Declara que controla la salida y no permite ninguna, así que todo queda bloqueado.

Lo interesante es **qué** se bloquea. En Hubble no aparece ningún intento hacia `httpbin.org`. Aparece esto (resumo los registros para que se lean mejor):

```text
agent -> kube-system/coredns:53  UDP  DROPPED  (POLICY_DENIED)
```

El pod nunca llegó a intentar la conexión: no pudo resolver el nombre. Si aplicas un *default deny* y tus aplicaciones fallan con errores de DNS, empieza por revisar esto.

## Paso 2: abrir solo el DNS

```yaml
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: allow-dns
  namespace: agent-demo
spec:
  endpointSelector:
    matchLabels:
      app: agent
  egress:
    - toEndpoints:
        - matchLabels:
            k8s:io.kubernetes.pod.namespace: kube-system
            k8s-app: kube-dns
      toPorts:
        - ports:
            - port: "53"
              protocol: UDP
            - port: "53"
              protocol: TCP
          rules:
            dns:
              - matchPattern: "*"
```

Ahora el nombre se resuelve, pero la conexión sigue cerrada:

```text
agent -> kube-system/coredns:53  UDP  FORWARDED
agent -> httpbin.org:443         TCP  DROPPED  (POLICY_DENIED)
agent -> wttr.in:443             TCP  DROPPED  (POLICY_DENIED)
```

Resolver un nombre y conectarse a él son dos permisos distintos.

El bloque `rules.dns` parece un detalle y es la pieza que sostiene el paso siguiente. Hace que las consultas pasen por el proxy DNS de Cilium, que aprende qué IP corresponde a cada nombre. Sin esa información, una regla por dominio no tendría ninguna IP que permitir.

## Paso 3: permitir un dominio

Una `NetworkPolicy` estándar selecciona pods, namespaces o rangos de IP. No tiene un campo para nombres de dominio. Cilium lo agrega con `toFQDNs`:

```yaml
apiVersion: cilium.io/v2
kind: CiliumNetworkPolicy
metadata:
  name: allow-fqdn
  namespace: agent-demo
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
              protocol: TCP
```

| Política activa | DNS | httpbin.org | wttr.in |
|---|---|---|---|
| Ninguna | permitido | permitido | permitido |
| Denegar todo | bloqueado | no resuelve | no resuelve |
| + DNS | permitido | bloqueado | bloqueado |
| + Dominio | permitido | permitido \* | bloqueado |

\* Resultado de la prueba de conectividad. Ese flujo no está en la captura de Hubble.

También probé el atajo obvio: resolver la IP de `wttr.in` y conectarme a ella sin usar el nombre. Sigue bloqueado, porque esa IP no corresponde a ningún dominio permitido.

## Lo que esta política no resuelve

Esta parte no sale de pruebas del laboratorio, sino de la documentación y de cómo funciona la política.

**Decide el dónde, no el qué.** Permitir `api.github.com` permite cualquier repositorio al que alcance el token. El método, la ruta y los datos enviados quedan fuera de su vista.

**Un dominio permitido también sirve para sacar datos.** Si el agente puede hacer un `GET` a un sitio, puede poner información en la URL.

**Un comodín abre más de lo que parece.** Prefiere `matchName` con nombres exactos. Si usas `matchPattern: "*.ejemplo.com"`, deja escrito por qué.

**Al final se permiten IPs.** Cilium no lee el dominio en cada paquete: permite las IPs que aprendió para ese nombre. Si dos dominios comparten IP, como pasa detrás de un CDN, la regla no los distingue.

**DNS sobre HTTPS depende de tu lista.** Con esta política queda fuera porque su servidor no está permitido, no porque Cilium lo detecte. Si agregas uno a la lista, abres ese camino.

**Un pod privilegiado o con `hostNetwork` queda fuera de este modelo.** Eso se controla en otra capa, con políticas de admisión.

## Qué haría mañana en tu clúster

1. Elige una sola carga que salga a internet y observa sus flujos con Hubble durante unos días.
2. Escribe la lista de dominios a partir de lo que viste, no de lo que recuerdas.
3. Aplica las tres políticas juntas en un entorno de pruebas. Si pones primero el *default deny* en producción, cortas el DNS.
4. Agrega las otras capas: tokens con permisos mínimos, registro de lo que hace el agente y aprobación humana para lo que no se puede deshacer.

La red no vuelve seguro a un agente. Sí reduce mucho los lugares a los que puede llegar cuando algo sale mal.

## Referencias

- [Network Policies, documentación de Kubernetes](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
- [Políticas basadas en DNS, documentación de Cilium](https://docs.cilium.io/en/stable/security/policy/layer3/#dns-based)
- [Hubble, documentación de Cilium](https://docs.cilium.io/en/stable/observability/hubble/)
