# Docker

Owner: Haroon (`feature/docker`).

Multi-stage Dockerfile for the admin panel (build stage -> non-root runtime that serves the site plus `/health` and `/metrics`), and `docker-compose.yml` for running the stack locally with `docker compose up --build`.
