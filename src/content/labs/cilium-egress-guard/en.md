## The question

An AI agent picks where to connect while it runs. Nobody wrote that list of destinations before deploying it. Can the Kubernetes network let it reach one site and nothing else?

I also wanted to see the answer in the network’s own records. An error in the terminal can have many causes; a record that says “dropped by a policy” has one.

## What I set up

Everything runs on one computer, inside Docker. There are four pieces:

- **kind** creates a Kubernetes cluster using containers as if they were servers. Mine has one control plane node and two workers.
- **Cilium** is the cluster’s network: it connects the pods and decides which traffic gets through.
- **Hubble** comes with Cilium and shows every connection, with its destination and whether it was allowed.
- **The agent** is a small container with a script that calls whichever site you ask for. It has no AI model in it, because the network doesn’t care who picked the address.

I chose kind over k3d, a similar option, because the Cilium docs have a guide for kind and two lines are enough to turn off the network it ships with:

```yaml
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker
networking:
  disableDefaultCNI: true
  kubeProxyMode: "none"
```

With no network, the nodes show as `NotReady` until Cilium is installed. That is expected.

```bash
cilium install \
  --version 1.20.1 \
  --set kubeProxyReplacement=true \
  --set dnsproxy.enabled=true \
  --set hubble.enabled=true \
  --set hubble.relay.enabled=true \
  --set hubble.ui.enabled=true
```

## How I tested it

The agent calls two public sites: `httpbin.org`, the one I want to allow, and `wttr.in`, the one I want to block. I repeated both calls at four points: with no rules, with everything closed, with DNS open, and with a single domain allowed.

At each point, a script applies the rule, makes the calls, and saves what Hubble saw to a file. Another script takes the cluster back to the start: in my last measurement it took 14 seconds. That matters when you are going to show it live.

## What happened

1. **With no rules**, both sites answered.
2. **With everything closed**, the agent didn’t even get to try: DNS was closed too, so it couldn’t find the address of any site.
3. **With DNS open**, it found the addresses and the network dropped both connections.
4. **With one domain allowed**, `httpbin.org` answered and `wttr.in` stayed blocked.

The answer is yes, it can. The three policies, explained one by one, are in [the article](/en/blog/egress-cilium/).

## What went wrong

**The first rule blocked nothing.** I wrote “close everything” as a Cilium policy with an empty list of exits (`egress: []`). Cilium 1.20 considers it invalid and doesn’t apply it. There was no error in sight: you had to look at the `VALID` column, which said `False`. The 19:35 (UTC) capture is named “default deny” and doesn’t have a single drop. I replaced it with a standard Kubernetes `NetworkPolicy`, and the 20:10 capture has 24.

**The install failed because it was impatient.** The first time, it downloads about 400 MB of images. The command waited five minutes, gave up, and reported an error, even though everything came up later. Now it waits up to fifteen.

**An old Helm index stopped the install.** Cilium uses Helm under the hood. If your computer remembers a Helm repository that no longer exists, the install fails without saying why. Running `helm repo update` first fixes it.

**Hubble refused the connection.** Its command line tool needs a tunnel into the cluster (`port-forward`), and my scripts assumed it was already open. Now each script opens its own and closes it at the end.

## What it doesn’t solve

The rule decides where the program connects, not what it does there. Allowing `api.github.com` allows every repository its token can reach.

It is also a lab with a single simulated agent and two sites. I didn’t measure what happens with hundreds of domains or heavy traffic.
