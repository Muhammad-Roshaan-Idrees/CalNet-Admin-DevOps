# Docker

From the repository root, set the public Supabase URL and anon key in `src/admin/.env`. These values are baked into the static frontend during the image build; never put a Supabase service-role key here.

Run the app with `docker compose --env-file src/admin/.env up --build`. It listens on `http://localhost:8080`, exposes `/health` and `/metrics`, and runs as the non-root `appuser`. If host port 8080 is occupied, set `HOST_PORT` to an available port before starting Compose; the container still listens on port 8080.
