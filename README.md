# Library Book Management API

A small REST API for managing library books (Express 5 + TypeScript), packaged with Docker.
It has a CI/CD pipeline, metrics and dashboards (Prometheus + Grafana) and central logs (Loki + Alloy).

- **Student:** Taha Adnan Bashir Hefny
- **Student ID:** 20222022742
- **Course:** ESOF401

## Tools I chose

| Purpose | Tool |
|---|---|
| Packaging | Docker (multi-stage image, Docker Compose) |
| CI/CD | GitHub Actions (build, test, package to GHCR) |
| Monitoring | Prometheus + Grafana |
| Logging (bonus) | Grafana Loki + Grafana Alloy |

## Architecture

```
code --push--> GitHub --> GitHub Actions (build -> test -> package) --> GHCR image
                                                                        ghcr.io/t2ha4d/software-dev-final-project

app --/metrics--> Prometheus --> Grafana (dashboard)
app --logs------> Alloy -------> Loki ----> Grafana (Logs row / Explore)
```

## Requirements

- **Docker Desktop** (running). This is all you need to start the project.
- **Node.js 22** only if you want to run the app or the tests locally without Docker.

## Quick start

```bash
# 1. Clone
git clone https://github.com/t2ha4d/Software-dev-final-project.git
cd Software-dev-final-project

# 2. Create the env file (Windows PowerShell: Copy-Item .env.example .env)
cp .env.example .env

# 3. Build and start everything
docker compose up --build -d

# 4. Send about 200 test requests (Windows PowerShell)
powershell -ExecutionPolicy Bypass -File scripts/traffic.ps1
```

Wait about 30 seconds after step 4, then open the pages below.

| What | URL | Login |
|---|---|---|
| API | http://localhost:3000/books | none |
| Health check | http://localhost:3000/health | none |
| Raw metrics | http://localhost:3000/metrics | none |
| Grafana dashboard | http://localhost:3001/d/library-api | `admin` / `admin` (default, see note) |
| Grafana Explore (logs) | http://localhost:3001/explore | same as above |
| Prometheus | http://localhost:9090 | none |
| Prometheus targets | http://localhost:9090/targets | none |
| Prometheus alerts | http://localhost:9090/alerts | none |

Note: the Grafana user is `admin`. The password is read from `GRAFANA_ADMIN_PASSWORD` in `.env` and defaults to `admin`.
Loki and Alloy have no public ports. They are used through Grafana.

To stop everything: `docker compose down`.

## API endpoints

| Method | URL | Description | Success |
|---|---|---|---|
| GET | `/books` | List all books | 200 |
| GET | `/books/:id` | Get one book | 200 |
| POST | `/books` | Create a book (`title`, `author`, `genre`, optional `available`) | 201 |
| PATCH | `/books/:id` | Update a book (at least one field) | 200 |
| DELETE | `/books/:id` | Delete a book | 204 |
| GET | `/health` | Health check: `{"status":"ok","uptime":<seconds>}` | 200 |
| GET | `/metrics` | Prometheus metrics | 200 |
| GET | `/simulate-error` | Demo only: always fails, to show a 500 and an error log | 500 |

Errors: invalid data returns 400, unknown book or route returns 404, unexpected errors return 500.
Books are stored in memory, so data resets when the app restarts.

Example:

```bash
curl -X POST http://localhost:3000/books -H "Content-Type: application/json" \
  -d '{"title":"Dune","author":"Frank Herbert","genre":"Sci-Fi"}'
```

## Tests and CI pipeline

Run the tests locally (needs Node 22):

```bash
npm ci
npm test        # node:test, 6 tests: /health, /books, /books/99, bad POST, /metrics, /simulate-error
npm run build   # TypeScript compile
```

The pipeline in `.github/workflows/ci.yml` runs on every push and pull request to `main`:

1. **build**: `npm ci` and `npm run build`.
2. **test**: `npm test` (runs only if build passed).
3. **package**: builds the Docker image (runs only if tests passed). On a push to `main` it also logs in
   to GitHub Container Registry with the built-in `GITHUB_TOKEN` and pushes the image
   with the tags `latest` and the commit SHA.

Check runs in the repository's **Actions** tab. The image is under **Packages**.

## Configuration files

| File | What it does |
|---|---|
| `Dockerfile` | Multi-stage build on `node:22-alpine`; runs as the non-root `node` user, with a healthcheck |
| `.dockerignore` | Keeps `node_modules`, `dist`, `.git`, logs and `.env` out of the image |
| `docker-compose.yml` | Defines the services: app, prometheus, grafana, loki, alloy |
| `.env.example` | Template for `.env` (Grafana admin password) |
| `.github/workflows/ci.yml` | CI/CD pipeline: build, test, package |
| `prometheus/prometheus.yml` | Scrapes `app:3000/metrics` every 5 seconds |
| `prometheus/alerts.yml` | `HighErrorRate` alert: more than 10% of requests are 4xx/5xx in 1 minute |
| `grafana/provisioning/datasources/` | Adds Prometheus and Loki to Grafana automatically |
| `grafana/provisioning/dashboards/dashboards.yml` | Tells Grafana to load dashboards from a folder |
| `grafana/dashboards/library-api.json` | The dashboard: requests/s, errors by status, p95 time, total, logs |
| `loki/loki-config.yml` | Loki storage and 7-day retention |
| `alloy/config.alloy` | Reads the `app` container's Docker logs and sends them to Loki with `service="library-api"` |
| `scripts/traffic.ps1` | Sends about 200 requests, including 404, 400 and 500 errors |
| `src/utils/logger.ts` | JSON logger (one line per event, includes the student ID) |
| `src/utils/metrics.ts`, `src/middlewares/metrics.ts` | Prometheus metrics and the middleware that records them |
| `tests/app.test.ts` | Automated tests |

## Troubleshooting

- **Grafana login fails** (or the Loki data source / dashboard is missing):
  run `docker compose up -d --force-recreate`.
- **Port already in use** (3000, 3001 or 9090): stop the program using it, or change the left side of the
  port mapping in `docker-compose.yml` (for example `"3002:3000"`).
- **"Cannot connect to the Docker daemon" / engine not running**: start Docker Desktop, wait until it says
  it is running, then run the command again.
- **Dashboard is empty**: run `scripts/traffic.ps1` and wait 30 seconds. Check http://localhost:9090/targets
  shows `library-api` as UP.

## AI usage

Claude Code (Anthropic) wrote the code and configuration with the instructor's approval.
I directed each stage, ran and checked everything, and can explain every file.
