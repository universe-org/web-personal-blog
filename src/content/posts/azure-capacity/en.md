---
title: "Azure ran out of room. Twice in three days."
excerpt: "I had the quota, the permissions, and the code. What was missing was room in the region. What I did, why I ended up using two regions, and what I check now before picking one."
date: 2027-01-01
topics: ["cloud", "automation"]
tags: ["Azure", "Terraform", "Container Apps", "AI Search"]
level: "Intermediate"
validated: "Azure, in eastus and eastus2, on October 8 and 10, 2026"
art: capacity
draft: true
---

## The first time, trying again worked

On October 8, 2026 I was setting up a lab on Azure: an API that answers questions about documents. It was going to run on Container Apps, a service that runs containers without you managing servers. I asked for its environment in the `eastus` region and Azure replied:

```text
AKSCapacityHeavyUsage
AKS is experiencing heavy usage in region eastus
```

AKS is Azure’s Kubernetes. I hadn’t asked for one, but Container Apps runs on top of it. And `eastus` had no room for another.

I tried again and it was created, in 18 minutes. I wrote it down as a risk and moved on.

## The second time, it was no longer bad luck

Two days later I launched the whole infrastructure with Terraform: 31 resources. Thirty were created. The Container Apps environment failed, again for lack of room:

```text
ManagedEnvironmentCapacityHeavyUsageError
```

I could have kept trying. But a project that only deploys when the region is having a good day is not a project you can create again.

## Having quota is not having room

I had checked the quota before starting, and it was fine. The problem is that quota answers a different question:

- **Quota** is how much Azure lets you use. It is your parking permit.
- **Capacity** is whether there is a free spot right now.

Microsoft says so in its Container Apps guide: asking for more quota doesn’t fix a lack of capacity. I didn’t find an API that warns you, either. You find out when you try.

There is one more detail in the AKS guide. When room is running low, subscriptions without an Enterprise Agreement are the first to be limited. A personal lab goes to the back of the line. I can’t confirm that is what happened to me, but it explains why something that works at your job can fail on your own account.

## The ghost resource

A failed deployment doesn’t always leave things as they were. Both times something stayed behind:

- The first time, an environment in the `Failed` state.
- The second time, the environment **finished creating itself**, after Terraform had given up on it.

Terraform keeps a list of what it created, which it calls *state*. That environment existed in Azure but not on the list. Terraform wasn’t going to use it, update it, or delete it. I had to delete it by hand, and the one from the first day had taken 29 minutes to go away.

To see whether you have one:

```bash
az containerapp env list \
  --query "[].{name:name, state:properties.provisioningState}" \
  --output table
```

## Picking another region

Changing regions looks like changing one word. First you have to check that everything else exists over there too. This is what I compared that October 10:

| | eastus | eastus2 | westus |
|---|---|---|---|
| The two AI models I used | yes | yes | yes |
| Azure OpenAI price | same | same | same |
| Log price, per GB | 2.30 USD | 2.76 USD | 2.99 USD |
| Distance from Lima | same | same | worse |

Four other US regions were out because they lacked one of the two models. `eastus2` won.

Notice what is missing from the table: available room. I had no way to know.

## And then the other one filled up

In `eastus2`, the Container Apps environment was created in 15 minutes. It looked solved until another piece failed: AI Search, the search engine, on its free tier. Twice in a row.

```text
InsufficientResourcesAvailable
```

I had left `eastus` because there was no room for one thing, and `eastus2` had no room for another. Where did I know the search engine could be created? In `eastus`.

So everything ended up in `eastus2`, except search. I accepted it because that piece doesn’t depend on my private network: it only needs the API to identify itself. In exchange, every search travels between two regions. I didn’t measure how much time that adds.

Part of this could have been suspected. Microsoft publishes a page with the AI Search regions, and today it marks `East US 2` as a region in high demand, with no new services on the dedicated paid tiers. That note doesn’t mention the free tier, and I don’t know whether it was there in October. What I do know is that I didn’t look.

## What I left in place

**The region is a variable, and search has its own.** The next move for that piece is changing one value:

```hcl
variable "search_location" {
  description = "AI Search region. It can differ from the rest."
  type        = string
  default     = "eastus"
}
```

**What is scarce gets created first and doesn’t get deleted.** The empty environment costs me nothing, so I wait only once. Careful: having it created doesn’t reserve room to grow.

**Everything can be destroyed and created again from the pipeline.** I tested it that same day: 31 resources deleted and 31 created, with no manual steps.

## What it doesn’t solve

None of this guarantees room. If `eastus2` fills up the day I need to create something again, the plan is `westus`, and I haven’t tested that change.

It isn’t high availability either. Having a second region picked saves you from thinking in a hurry, but if the first one goes down, nothing moves on its own.

## If it happens to you tomorrow

1. Read the error code. If it says *quota*, ask for more quota. If it says *capacity*, *heavy usage*, or *insufficient resources*, asking for it won’t help.
2. Wait for the attempt to finish before launching another, and leave more time between one and the next.
3. Look for ghost resources before you deploy again.
4. Have a second region picked, with its models, its quota, and its prices already checked.
5. Create first whatever might be missing. Finding out on launch day costs more.

The cloud is not infinite. It is someone else’s computer, and sometimes it is full.

## References

- [Capacity errors in Azure Container Apps](https://learn.microsoft.com/en-us/azure/container-apps/troubleshoot-environment-capacity)
- [The AksCapacityHeavyUsage error](https://learn.microsoft.com/en-us/troubleshoot/azure/azure-kubernetes/error-codes/akscapacityheavyusage-error)
- [Azure AI Search regions](https://learn.microsoft.com/en-us/azure/search/search-region-support)
- [What to do when an AI Search region is in high demand](https://learn.microsoft.com/en-us/azure/search/search-region-capacity)
