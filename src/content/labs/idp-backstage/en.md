## The question

When each team invents its own pipeline, its own monitoring, and its own way to deploy, the same work gets done several times. Can one form deliver a microservice with all of that solved?

I built it for my KCD Lima 2026 talk. In this field, that prepared route is called a *golden path*.

## What I set up

Everything lived on AWS and was created with Terraform. It had two parts.

**One machine with the tools**, each in its own container:

- **Backstage**, the portal. It is an open source project that started at Spotify.
- **SonarQube**, which checks the quality of the code.
- **Grafana**, with Prometheus for metrics, Loki for logs, and Tempo for traces. A trace is the route a request takes through the services.
- **PostgreSQL**, the database used by Backstage and SonarQube.

**A Kubernetes cluster** (Amazon EKS) where the microservices ran. Argo CD was there too: it compares what Git says with what is in the cluster and corrects the difference.

To get into AWS, the GitHub pipelines used OIDC: they ask for a temporary permission on each run, so there is no stored AWS key for someone to steal.

## What happened when you sent the form

Backstage did five things, in this order:

1. It generated the code from a template: a Java application with Spring Boot, its Dockerfile, and its docs.
2. It created the repository on GitHub.
3. It stored in that repository the keys its pipeline needed.
4. It created the `develop` branch, and that triggered the first deployment.
5. It registered the service in the catalog, with the team that owns it.

From there the pipeline took over: build, test, check with SonarQube, publish the image, and let Argo CD deploy it. There was one Grafana dashboard for every service, filtered by name, so a new service already had its own.

## What went wrong

**The portal looked alive and wasn’t.** The install script read the configuration with this regular expression:

```bash
# before
grep -E '^[A-Z_]+=.'

# after
grep -E '^[A-Z_][A-Z0-9_]*=.'
```

The first one accepts letters and underscores, but not numbers. `K8S_URL` has an 8 in it, so it was skipped and left empty. With that address empty, the connection to Kubernetes failed and the catalog stopped updating. The bad part is that the site answered and the health check said everything was fine.

**Installing a second time broke the database.** The script changed the owner of every file in the folder, including PostgreSQL’s. The first time nothing happened, because the folder was empty. The second time, PostgreSQL could no longer read its own data. Now the script only touches empty folders.

**The dashboard said “No data” with the data right there.** The traces query returned twenty results and the panel showed none. The panel type I picked draws a single trace, not a list. I changed it to a table.

**Traces disappeared within an hour.** That was the time I had configured. I raised it to 72 hours.

## What I learned

A service that answers is not the same as a service that works. The health check looked at whether the site replied, not at whether the catalog was still doing its job.

And an install script gets tested twice in a row. The first run only proves that it works on an empty machine.

## What it doesn’t solve

All the tools were on a single machine: if it went down, they went down together. That is enough for a demo, not for real teams.

I also didn’t measure how much time it saves a team. To know that, you need a team using it.
