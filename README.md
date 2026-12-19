# CalNet Admin – DevOps (Phase 2 MVP)

The CalNet admin panel is being prepared for the Phase 2 MVP using Docker, Kubernetes, GitHub Actions CI/CD, and Prometheus / Grafana / Loki monitoring.

CalNet is a nutrition and fitness app. Its admin panel lets admins manage users, the food and exercise catalogues, app releases, site settings and the admin team, and review every change in an activity log. The panel's data lives in Supabase; the database rules are kept in the main [CalNet repo](https://github.com/Muhammad-Roshaan-Idrees/CalNet).

## Project status

Each row is a task from the Phase 2 guide. The status is updated in the same pull request that completes the task.

| Guide task | What it needs | Branch | Owner | Status |
| --- | --- | --- | --- | --- |
| 2.1 Repository | Public repo, required folders, protected `main`, reviewed PRs, and secret hygiene | `main` | Roshaan | Mostly complete: public repo, folder structure, and 1-approval PR protection verified; Actions secrets and secret-scanning settings still need owner confirmation |
| 2.2 Docker | Multi-stage Dockerfile, non-root user, Compose, health and metrics endpoints, image on ghcr.io tagged `latest` + short SHA | `feature/docker` | Haroon | Docker implementation/evidence complete; PR #2 approved and merged. Image tags are public and pullable; automated publishing remains pending Task 2.4 |
| 2.3 Kubernetes | Deployment with probes, Service / Ingress, ConfigMap, Secret | `feature/k8s` | Roshaan | Pending |
| 2.4 CI/CD | `cicd.yml`: lint → test → build → Trivy scan → push → deploy | `feature/cicd` | Roshaan | Pending |
| 2.5 Live verification | Version shown in the UI and on `GET /health`, changed to `v1.0.1 - Live Change Verified` live | `feature/docker`, `feature/cicd` | Haroon, Roshaan | Pending |
| 2.6 Observability | `/metrics`, Prometheus, Loki + Promtail, Grafana dashboard, 5xx alert rule | `feature/monitoring` | Waqas | Pending |
| Deliverables | Live URL, Grafana link or JSON + screenshots, architecture diagram, demo video, this README | `feature/docs` | Roshaan | In progress |

### Task 2.1–2.2 checklist audit

| Requirement | Status and evidence |
| --- | --- |
| Public repository and required folders | Verified. `/src`, `/docker`, `/k8s`, `/.github/workflows`, and `/monitoring` exist. Kubernetes manifests (Task 2.3), workflow (Task 2.4), and monitoring configs (Task 2.6) are not present yet. |
| Protected `main` and reviewed PR workflow | Verified: `main` requires a pull request and one approval; PR #2 was approved and merged. |
| No credentials committed; `.env` ignored | Tracked environment files are empty `.env.example` templates; local `.env` paths are ignored. A tracked-file scan found no high-confidence token patterns. |
| GitHub Actions secrets and secret scanning | Not independently verified. Repository owner should confirm configured secret names (never values) and whether secret scanning/push protection is enabled. |
| Docker build, runtime, and endpoints | Verified locally: multi-stage image, runtime user `appuser`, Compose service, `/health`, and Prometheus-formatted `/metrics`. |
| Public GHCR image | Verified: `latest` and `f29b649` are public and both tags pull successfully. |
| Automated image tagging/publishing | Pending Task 2.4; the current GHCR tags were published manually. |

## Repository layout

```
src/admin/           admin panel source (React 19 + Vite + TypeScript)
docker/              Dockerfile and docker-compose.yml
k8s/                 Kubernetes manifests
.github/workflows/   CI/CD pipeline (cicd.yml)
monitoring/          Prometheus, Loki/Promtail, Grafana dashboards and alert rules
docs/screenshots/    screenshots used as evidence in the project report
```

## Setup

### Run the admin panel locally (works now)

Needs Node.js 20.19+ or 22.12+.

```bash
cd src/admin
cp .env.example .env    # set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm ci
npm run dev             # http://localhost:5173
npm run lint
npm run build
```

Sign in with a CalNet account that is on the admin team. Everyone else is refused.

### Run with Docker

From the repository root, build and run with the app's local Supabase config:

```bash
docker compose --env-file src/admin/.env up --build
```

Compose publishes port 8080 by default. If it is occupied, set `HOST_PORT` to another available host port (for example, 8082) before running Compose. Never commit `.env` files.

The public image is `ghcr.io/muhammad-roshaan-idrees/calnet-admin-devops`, tagged `latest` and `f29b649`. Both tags currently point to the same image digest. Automated image publishing is planned for Task 2.4.

### Deploy to Kubernetes

Added by `feature/k8s`.

## API documentation

The admin panel has no database of its own: the browser talks to Supabase directly with the publishable key, and Supabase's row-level security decides what each admin level may read or change.

The container added in `feature/docker` serves the built site and two operational endpoints:

| Method | Path | Returns | Status |
| --- | --- | --- | --- |
| GET | `/` | The admin panel | Verified locally |
| GET | `/health` | JSON with status and app version, used by Kubernetes probes and the live verification | Verified locally |
| GET | `/metrics` | Prometheus text metrics for request totals and 5xx errors | Verified locally |

## Target architecture

```
Developer ──PR──▶ GitHub (main, protected)
                    │ push / merge
                    ▼
            GitHub Actions: lint → test → build → Trivy scan → push → deploy
                    │                                   │
                    ▼                                   ▼
        GitHub Container Registry ───image───▶ Kubernetes cluster (admin panel pods)
                                                        │ /metrics, pod logs
                                                        ▼
                                  Prometheus + Loki ──▶ Grafana dashboards and alert
                                                        
Admin's browser ──▶ admin panel (Kubernetes) ──▶ Supabase (auth + database)
```

Kubernetes, CI/CD, and monitoring are planned tasks, not deployed yet. A high-resolution version of this diagram remains a submission deliverable.

## Workflow

`main` is protected: every change is made on a feature branch and merged through a pull request approved by another team member. No one pushes to `main` directly.

| Branch | Owner | Reviewer |
| --- | --- | --- |
| `feature/docker` | Haroon | Roshaan |
| `feature/k8s` | Roshaan | Haroon or Waqas |
| `feature/cicd` | Roshaan | Haroon or Waqas |
| `feature/monitoring` | Waqas | Roshaan |
| `feature/docs` | Roshaan | Haroon or Waqas |

## Secrets

No credentials are intentionally committed. `.env` files are git-ignored; the tracked `.env.example` files contain empty placeholders. A local scan found no high-confidence token patterns in tracked files, but this does not replace GitHub secret scanning. GitHub Actions secret configuration and secret-scanning/push-protection settings still require confirmation by a repository administrator. Never put Supabase service-role keys or registry tokens in the frontend or Git.

## Screenshots for the report

Saved in `docs/screenshots/` as each task is finished:

| # | Screenshot | Guide task |
| --- | --- | --- |
| 1 | Repository home page showing the folder layout | 2.1 |
| 2 | Branch protection rule on `main` | 2.1 |
| 3 | A merged pull request with an approving review | 2.1 |
| 4 | Repository secrets page (names only) | 2.1 |
| 5 | `05-docker-compose.jpeg` — Compose build running with the panel in the browser | 2.2 |
| 6 | `06-ghcr-tags.jpeg` — public GHCR image with `latest` and short-SHA tags | 2.2 |
| 7 | `kubectl get pods,svc,ingress` and the panel on its public URL | 2.3 |
| 8 | GitHub Actions run with every stage green | 2.4 |
| 9 | Trivy scan results | 2.4 |
| 10 | Version `v1.0.0` before and `v1.0.1 - Live Change Verified` after | 2.5 |
| 11 | `/metrics` output and Prometheus targets page | 2.6 |
| 12 | Grafana dashboard: request rate and latency, 5xx rate, CPU and memory, Loki logs | 2.6 |
| 13 | The 5xx alert rule | 2.6 |

## Team contributions

| Member | Responsibility |
| --- | --- |
| Muhammad Roshaan Idrees (lead) | Repository setup, Kubernetes, CI/CD pipeline and live verification, architecture diagram, documentation |
| Haroon Abbas | Docker: multi-stage image, non-root runtime, Compose, `/health` and `/metrics` endpoints |
| Muhammad Waqas | Observability: Prometheus, Loki + Promtail, Grafana dashboard, alert rule |
-----------------------------------------------------------------------------------------