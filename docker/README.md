# Docker

From the repository root, set the public Supabase URL and anon key in the ignored `src/admin/.env`. These public client values are baked into the static frontend during the image build; never put a Supabase service-role key here.

Run the app with `docker compose --env-file src/admin/.env up --build`. It listens on `http://localhost:8080`, exposes `/health` and `/metrics`, and runs as the non-root `appuser`. If host port 8080 is occupied, set `HOST_PORT` to an available port before starting Compose; the container still listens on port 8080.

The public GHCR image is `ghcr.io/muhammad-roshaan-idrees/calnet-admin-devops`, with `latest` and `f29b649` tags. Both tags were pulled successfully; image publishing is currently manual and will be automated in Task 2.4.

`GET /health` returns the status and package version. `GET /metrics` exposes `http_requests_total` and `http_errors_total` in Prometheus text format.
