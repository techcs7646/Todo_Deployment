# Task Manager — Next.js + Express + Supabase (Dockerized, Jenkins CI/CD)

A CRUD task manager. Frontend: Next.js 14 (App Router) + TypeScript + Tailwind.
Backend: Express + TypeScript, using Supabase (Postgres) as the database.

```
project-root/
├── backend/          Express + TS API (talks to Supabase with the service role key)
│   ├── src/
│   ├── Dockerfile
│   ├── supabase.sql  Run this in the Supabase SQL editor first
│   └── .env.example
├── frontend/          Next.js + TS UI (talks to the backend API)
│   ├── src/
│   ├── Dockerfile
│   └── .env.local.example
├── docker-compose.yml
├── Jenkinsfile
└── .env.example
```

## 1. Set up Supabase

1. Create a project at supabase.com.
2. Open the SQL editor and run `backend/supabase.sql` to create the `tasks` table.
3. Go to Project Settings → API and copy the **Project URL** and **service_role key**
   (not the anon key — the backend needs the service role key to bypass RLS).

## 2. Local development (no Docker)

```bash
# backend
cd backend
cp .env.example .env        # fill in SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev                 # http://localhost:5000/health

# frontend, in a second terminal
cd frontend
cp .env.local.example .env.local
npm install
npm run dev                 # http://localhost:3000
```

## 3. Run with Docker (manual, one image at a time)

```bash
# backend
cd backend
docker build -t task-manager-backend:local .
docker run -p 5000:5000 --env-file .env task-manager-backend:local

# frontend
cd frontend
docker build \
  --build-arg NEXT_PUBLIC_API_BASE_URL=http://localhost:5000 \
  -t task-manager-frontend:local .
docker run -p 3000:3000 task-manager-frontend:local
```

## 4. Run both with docker-compose

```bash
cp .env.example .env    # fill in real values
docker compose build
docker compose up
```

Visit `http://localhost:3000`. Backend health check: `http://localhost:5000/health`.

## 5. Push to Docker Hub manually (do this once before automating)

```bash
docker login
docker tag task-manager-backend:local yourdockerhub/task-manager-backend:latest
docker tag task-manager-frontend:local yourdockerhub/task-manager-frontend:latest
docker push yourdockerhub/task-manager-backend:latest
docker push yourdockerhub/task-manager-frontend:latest
```

## 6. Jenkins CI/CD

In Jenkins, add these credentials (Manage Jenkins → Credentials):

| Credential ID | Type | Value |
|---|---|---|
| `dockerhub-creds` | Username/Password | Your Docker Hub login |
| `next-public-api-base-url` | Secret text | Public URL of your deployed backend, e.g. `https://api.yourdomain.com` |

Update `DOCKER_NAMESPACE` in the `Jenkinsfile` to your Docker Hub username, then
create a Pipeline job in Jenkins pointing at this repo — it picks up the
`Jenkinsfile` automatically and, on each build:

1. Installs deps and runs backend/frontend checks
2. Compiles TypeScript (`tsc`) to catch build errors early
3. Builds both Docker images (multi-stage, non-root, Alpine-based)
4. Scans images with Trivy for known CVEs
5. Pushes `namespace/task-manager-backend` and `namespace/task-manager-frontend`
   to Docker Hub, tagged both `latest` and `<build-number>-<git-sha>`

Note the backend's `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` are **runtime**
secrets — they are never baked into the image or passed to Jenkins as build
args. Inject them wherever you finally run the container (`docker run -e`,
`--env-file`, or your platform's secret manager).

## 7. Deploying the pushed images

On your server:

```bash
docker pull yourdockerhub/task-manager-backend:latest
docker pull yourdockerhub/task-manager-frontend:latest

docker run -d -p 5000:5000 --env-file production.env --name backend \
  yourdockerhub/task-manager-backend:latest

docker run -d -p 3000:3000 --name frontend \
  yourdockerhub/task-manager-frontend:latest
```

(`production.env` lives only on the server and is never committed.)
