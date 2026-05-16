# Dock My Server

A self-hosted Docker management dashboard built with Next.js. Deploy and manage Docker Compose and Dockerfile projects directly from your browser — no CLI required.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)
![License](https://img.shields.io/badge/license-MIT-green)

## Features

- **Project management** — Create, view, start, stop, restart, and rebuild Docker projects from a clean dashboard
- **Multiple source types** — Import projects from a Git repository, a local path, a ZIP/Dockerfile/Compose file upload, or a saved template
- **Docker Compose & Dockerfile** — Supports both `docker compose` multi-container projects and single-container Dockerfile projects
- **Real-time logs** — Stream live container logs in the browser via Server-Sent Events
- **Container stats** — Monitor CPU usage, memory consumption, and network I/O per container
- **Environment variables** — Per-project encrypted env var management; vars are injected at runtime
- **Templates** — Create reusable project templates with `{{VARIABLE}}` placeholders and typed variable definitions
- **File validation** — Uploaded YAML files are parsed and validated for docker-compose structure; Dockerfiles are checked for valid instructions before being accepted
- **Authentication** — JWT-based session with bcrypt password hashing; first-run setup wizard
- **Dark / light theme** — System-aware theme toggle

## Tech Stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| UI | React 19, Tailwind CSS v4, Radix UI |
| Language | TypeScript 5 |
| Database | SQLite via Prisma ORM |
| Docker API | Dockerode |
| Auth | jose (JWT), bcryptjs |
| Git | simple-git |
| Validation | Zod, yaml |

## Requirements

- Node.js 20+
- Docker Engine running and accessible (socket or TCP)
- npm / yarn / pnpm

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/BaseMax/dock-my-server.git
cd dock-my-server
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment

Create a `.env` file in the project root:

```env
# SQLite database path
DATABASE_URL="file:./data/db.sqlite"

# Directory where project files are stored
PROJECTS_DIR="/var/dock-my-server/projects"

# Secret used to sign JWT tokens (use a long random string)
JWT_SECRET="change-me-to-a-long-random-secret"

# Docker connection (choose one)
# Unix socket (default on Linux):
# DOCKER_SOCKET_PATH=/var/run/docker.sock
# TCP (remote or Docker Desktop on Windows):
# DOCKER_HOST=localhost
# DOCKER_PORT=2375
# DOCKER_PROTOCOL=http
```

### 4. Initialize the database

```bash
npm run db:push
```

### 5. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). On first visit you will be redirected to the setup page to create an admin account.

### Production build

```bash
npm run build
npm start
```

## Docker Deployment

You can run Dock My Server itself inside Docker. Mount the Docker socket and a data volume:

```bash
docker run -d \
  --name dock-my-server \
  -p 3000:3000 \
  -v /var/run/docker.sock:/var/run/docker.sock \
  -v /var/dock-my-server:/var/dock-my-server \
  -e DATABASE_URL="file:/var/dock-my-server/db.sqlite" \
  -e PROJECTS_DIR="/var/dock-my-server/projects" \
  -e JWT_SECRET="your-secret-here" \
  dock-my-server:latest
```

## Environment Variables

| Variable | Default | Description |
|---|---|---|
| `DATABASE_URL` | `file:./data/db.sqlite` | Prisma SQLite connection string |
| `PROJECTS_DIR` | `<cwd>/data/projects` | Directory for project files |
| `JWT_SECRET` | — | **Required.** Secret for signing JWT tokens |
| `DOCKER_SOCKET_PATH` | `/var/run/docker.sock` | Unix socket path |
| `DOCKER_HOST` | — | Docker TCP host (overrides socket) |
| `DOCKER_PORT` | `2376` | Docker TCP port |
| `DOCKER_PROTOCOL` | `http` | `http` or `https` |

## Project Sources

| Source | Description |
|---|---|
| **Git** | Clones a remote repository |
| **Local** | References an existing directory on the host |
| **Upload** | Accepts a `.zip` archive, a `docker-compose.yml`, or a `Dockerfile` |
| **Template** | Instantiates a saved template with variable substitution |

## API Routes

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/auth/login` | Authenticate and receive a session cookie |
| `POST` | `/api/auth/logout` | Invalidate the session |
| `GET` | `/api/auth/session` | Get current session info |
| `GET` | `/api/setup` | Check whether setup has been completed |
| `POST` | `/api/setup` | Create the initial admin account |
| `GET` | `/api/projects` | List all projects |
| `POST` | `/api/projects` | Create a new project |
| `GET` | `/api/projects/[id]` | Get project details |
| `PATCH` | `/api/projects/[id]` | Update project metadata |
| `DELETE` | `/api/projects/[id]` | Delete a project |
| `POST` | `/api/projects/[id]/action` | Start / stop / restart / rebuild |
| `GET` | `/api/projects/[id]/status` | Get container status |
| `GET` | `/api/projects/[id]/logs` | Stream container logs (SSE) |
| `GET` | `/api/projects/[id]/env` | List environment variables |
| `POST` | `/api/projects/[id]/env` | Create an environment variable |
| `PUT` | `/api/projects/[id]/env/[key]` | Update an environment variable |
| `DELETE` | `/api/projects/[id]/env/[key]` | Delete an environment variable |
| `GET` | `/api/templates` | List all templates |
| `POST` | `/api/templates` | Create a template |
| `GET` | `/api/templates/[id]` | Get a template |
| `PUT` | `/api/templates/[id]` | Update a template |
| `DELETE` | `/api/templates/[id]` | Delete a template |

## Scripts

```bash
npm run dev          # Start development server
npm run build        # Generate Prisma client + build for production
npm start            # Start production server
npm run lint         # Run ESLint
npm run db:push      # Push Prisma schema to the database
npm run db:generate  # Regenerate Prisma client
npm run db:studio    # Open Prisma Studio
```

## License

MIT License — Copyright © 2026 [Seyyed Ali Mohammadiyeh (Max Base)](https://github.com/BaseMax)
