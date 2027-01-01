---
title: "Your agent can call anywhere"
excerpt: "How to contain a Kubernetes workload that picks its own destinations: deny everything, open DNS, and allow a single domain with Cilium. With what Hubble and the connectivity test showed, and what this policy does not solve."
date: 2026-12-29
topics: ["security", "ai-agents", "kubernetes", "observability"]
tags: ["Kubernetes", "Cilium", "Hubble", "Network security"]
level: "Intermediate"
validated: "kind, Kubernetes 1.35.5, and Cilium 1.20.1, in September 2026"
lab: egress
art: egress
---

## The problem

A traditional API talks to destinations you know before you deploy it: its database, a queue, two services. An agent with an HTTP tool does not work that way. It decides at runtime which URL to call, and that decision can come from text nobody on your team wrote.

To the application, that is autonomy. To the network, it is **dynamic egress**: outbound traffic to destinations that were not defined at deploy time. A crawler, a SaaS connector, or a CI runner behaves the same way.

In Kubernetes, a pod with no network policy can reach anything. I start from the opposite position: reaching the internet is a capability you grant, not a permission that comes in the box.

## The lab

A local cluster on kind, Cilium as the cluster network, and Hubble to observe flows. The workload is a pod called `agent` that tries to call two public sites:

- `httpbin.org`, the destination I want to allow.
- `wttr.in`, the one I want to block.

With no policies, both respond. From there I applied three changes, one at a time.

## Step 1: deny everything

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

This is a standard `NetworkPolicy`. It declares that it governs egress and allows none, so everything is blocked.

The interesting part is **what** gets blocked. Hubble shows no attempt to reach `httpbin.org`. It shows this (I shortened the records to make them easier to read):

```text
agent -> kube-system/coredns:53  UDP  DROPPED  (POLICY_DENIED)
```

The pod never got as far as trying to connect: it could not resolve the name. If you apply a default deny and your applications fail with DNS errors, check this first.

## Step 2: open DNS only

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

Now the name resolves, but the connection is still closed:

```text
agent -> kube-system/coredns:53  UDP  FORWARDED
agent -> httpbin.org:443         TCP  DROPPED  (POLICY_DENIED)
agent -> wttr.in:443             TCP  DROPPED  (POLICY_DENIED)
```

Resolving a name and connecting to it are two separate permissions.

The `rules.dns` block looks like a detail, and the next step rests on it. It sends queries through Cilium's DNS proxy, which learns which IP belongs to each name. Without that information, a rule based on a domain would have no IP to allow.

## Step 3: allow one domain

A standard `NetworkPolicy` selects pods, namespaces, or IP ranges. It has no field for domain names. Cilium adds one with `toFQDNs`:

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

| Active policy | DNS | httpbin.org | wttr.in |
|---|---|---|---|
| None | allowed | allowed | allowed |
| Default deny | dropped | does not resolve | does not resolve |
| + DNS | allowed | dropped | dropped |
| + Domain | allowed | allowed \* | dropped |

\* From the connectivity test. That flow is not in the Hubble capture.

I also tried the obvious shortcut: resolve the IP of `wttr.in` and connect to it without using the name. It is still blocked, because that IP does not belong to any allowed domain.

## What this policy does not solve

This part does not come from lab tests. It comes from the documentation and from how the policy works.

**It decides where, not what.** Allowing `api.github.com` allows every repository the token can reach. The method, the path, and the data sent are out of its sight.

**An allowed domain can also carry data out.** If the agent can send a `GET` to a site, it can put information in the URL.

**A wildcard opens more than it seems to.** Prefer `matchName` with exact names. If you use `matchPattern: "*.example.com"`, write down why.

**In the end, IPs are what gets allowed.** Cilium does not read the domain in every packet: it allows the IPs it learned for that name. If two domains share an IP, as happens behind a CDN, the rule cannot tell them apart.

**DNS over HTTPS depends on your list.** This policy leaves it out because its server is not allowed, not because Cilium detects it. Add one to the list and you open that path.

**A privileged pod, or one using `hostNetwork`, is outside this model.** That belongs to another layer, with admission policies.

## What I would do in your cluster tomorrow

1. Pick a single workload that reaches the internet and watch its flows in Hubble for a few days.
2. Write the domain list from what you saw, not from what you remember.
3. Apply the three policies together in a test environment. If the default deny goes to production first, you cut DNS.
4. Add the other layers: tokens with minimal permissions, a record of what the agent does, and human approval for anything that cannot be undone.

The network does not make an agent safe. It does greatly reduce the places it can reach when something goes wrong.

## References

- [Network Policies, Kubernetes documentation](https://kubernetes.io/docs/concepts/services-networking/network-policies/)
- [DNS-based policies, Cilium documentation](https://docs.cilium.io/en/stable/security/policy/layer3/#dns-based)
- [Hubble, Cilium documentation](https://docs.cilium.io/en/stable/observability/hubble/)
