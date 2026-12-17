# CalNet Admin – DevOps (Phase 2 MVP)

The CalNet admin panel, delivered with Docker, Kubernetes, a GitHub Actions CI/CD pipeline and Prometheus / Grafana / Loki monitoring, for DevOps Project Phase 2.

The admin panel lets CalNet admins manage users, the food and exercise catalogues, app releases, site settings and the admin team. Its data lives in Supabase; the database rules are in the main [CalNet repo](https://github.com/Muhammad-Roshaan-Idrees/CalNet).

## Repository layout

```
src/admin/           admin panel source (React + Vite + TypeScript)
docker/              Dockerfile and docker-compose.yml
k8s/                 Kubernetes manifests
.github/workflows/   CI/CD pipeline (cicd.yml)
monitoring/          Prometheus, Loki/Promtail, Grafana dashboards and alert rules
```

## Run the admin panel locally

```bash
cd src/admin
cp .env.example .env    # VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm ci
npm run dev             # http://localhost:5173
```

Docker, Kubernetes, pipeline and monitoring instructions are added by each feature branch.

## Workflow

`main` is protected: work happens on feature branches and is merged through a pull request reviewed by another team member.

| Branch | Owner |
| --- | --- |
| `feature/docker`, `feature/k8s` | Haroon |
| `feature/cicd` | Roshaan |
| `feature/monitoring`, architecture diagram | Waqas |

## Secrets

No keys are committed. Supabase values and cluster access are stored as GitHub repository secrets; Kubernetes secret values are kept out of git.

## Team

| Member | Role |
| --- | --- |
| Muhammad Roshaan Idrees | Team lead, CI/CD and live verification |
| Haroon Abbas | Containerization and Kubernetes |
| Muhammad Waqas | Observability and monitoring |
