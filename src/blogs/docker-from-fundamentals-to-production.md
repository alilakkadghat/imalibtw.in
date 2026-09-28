---
title: "Docker from Scratch: Architecture, Volumes, Networking, and Multi-Stage Builds"
description: "A deep dive into Docker internals: container lifecycles, volume persistence vs bind mounts, bridge networking, Compose orchestration, and multi-stage production builds."
date: 2026-09-29
tag: "DEVOPS"
author: "Aliasgar Lakkadghat"
mockupTag: "DEVOPS · ARCHITECTURE"
mockupTitle: "Docker Engine Internals"
mockupHeader: "CONTAINER RUNTIME"
mockupBadge: "DOCKER ENGINE"
mockupPills: ["DOCKER", "COMPOSE", "MULTI-STAGE"]
mockupStatus: "Engine v26 · Active"
---

Every modern software engineer eventually encounters the age-old developer dilemma: *"It works on my machine, why isn't it working in production?"* Differences in operating system libraries, conflicting Python or Node.js runtime versions, and subtle environment discrepancies have historically made shipping software notoriously brittle.

**Docker** solves this by packaging your application code, dependencies, system tools, and runtime configurations into isolated, lightweight, and completely reproducible environments known as **containers**.

Whether you are spinning up microservices locally or orchestrating deployments across Kubernetes clusters, mastering Docker fundamentals is an indispensable skill. In this guide, we will unpack how Docker works under the hood—from core architecture and persistent storage to custom networking and multi-stage build optimization.

---

## 1. Core Architecture: How Docker Works Under the Hood

At its core, Docker operates as a client-server architecture composed of three primary pillars:

![Docker Architecture Flow](/blogs/docker/docker-architecture-flow.png)

1. **Docker Client (`docker`)**: The CLI tool you interact with in your terminal. Whenever you execute `docker run` or `docker build`, the client translates your commands into REST API calls.
2. **Docker Daemon (`dockerd`)**: The background daemon running on your host OS. It listens for Docker API requests and does the heavy lifting: managing containers, building images, handling virtual networks, and managing storage volumes.
3. **Docker Registry**: A centralized repository system for storing and sharing container images (such as **Docker Hub**, GitHub Container Registry, or AWS ECR). When you execute `docker pull`, the daemon fetches the requested layers from the registry.

```
┌──────────────┐       REST API        ┌───────────────┐       Pull / Push       ┌─────────────────┐
│ Docker Client│ ────────────────────▶ │ Docker Daemon │ ◀─────────────────────▶ │ Docker Registry │
│    (CLI)     │                       │   (dockerd)   │                         │  (Docker Hub)   │
└──────────────┘                       └───────┬───────┘                         └─────────────────┘
                                               │
                                ┌──────────────┼──────────────┐
                                ▼              ▼              ▼
                          [Containers]     [Volumes]      [Networks]
```

### The Four Fundamental Docker Objects

To build an intuitive mental model, compare Docker primitives to familiar real-world structures:

| Docker Object | Mental Model | Purpose |
| :--- | :--- | :--- |
| **Image** | **Blueprint** 🏗️ | Read-only template defining the application code, OS libraries, and runtime. |
| **Container** | **Actual House** 🏠 | Runnable, isolated instance instantiated from an image blueprint. |
| **Volume** | **Storage Room** 📦 | Independent storage system that persists data beyond container lifecycles. |
| **Network** | **Roads & Highways** 🛣️ | Virtual software-defined tunnels allowing containers to communicate. |

---

## 2. Images vs. Containers: The Class vs. Instance Paradigm

In object-oriented programming, a **Class** defines the schema and behavior, while an **Object** is an instantiated entity in memory. Docker follows the exact same pattern:

![Docker Container Structure](/blogs/docker/docker-container-structure.png)

- **Image (The Blueprint)**: An immutable, layered snapshot containing your source code, system binaries, environment variables, and default start command.
- **Container (The Living Process)**: A sandboxed, running process created by adding a thin, writable container layer on top of the underlying image layers.

### Building an Image

Consider a typical **FastAPI** backend application with the following `Dockerfile`:

```dockerfile
# Start from official Python runtime
FROM python:3.12-slim

# Set isolated workspace directory inside container
WORKDIR /app

# Copy dependency manifest first for layer caching
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy application source code
COPY . .

# Expose target application port
EXPOSE 8000

# Execute server on startup
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Building this image creates a localized, immutable template:

```bash
docker build -t my-fastapi-app:1.0 .
```

### Running Multiple Containers from One Blueprint

From a single `my-fastapi-app` image, you can spawn any number of independent, isolated container instances:

```bash
docker run -d -p 8001:8000 --name api-instance-1 my-fastapi-app:1.0
docker run -d -p 8002:8000 --name api-instance-2 my-fastapi-app:1.0
docker run -d -p 8003:8000 --name api-instance-3 my-fastapi-app:1.0
```

```
                        ┌──▶ [ Container 1 (Port 8001) ]
[ FastAPI Base Image ] ──┼──▶ [ Container 2 (Port 8002) ]
                        └──▶ [ Container 3 (Port 8003) ]
```

Each container executes in complete isolation with its own PID namespace, network interface, and writable filesystem layer.

> [!WARNING]
> **Containers are Ephemeral**: When a container is removed (`docker rm`), its top writable filesystem layer is destroyed with it. Any files written exclusively inside the container will be permanently lost unless stored in a volume.

---

## 3. Persistent Storage: Docker Volumes vs. Bind Mounts

Because containers are ephemeral by design, databases (PostgreSQL, MySQL, Redis) and file uploads require dedicated persistent storage decoupled from the container's lifecycle.

```
PostgreSQL Container
      │
      └── /var/lib/postgresql/data (Container Path)
                 │
                 ▼ (Mounted to)
    ┌───────────────────────────┐
    │  postgres_data (Volume)   │  <-- Persists safely on Host OS
    └───────────────────────────┘
```

### 1. Named Volumes (Docker-Managed)

Named volumes are managed directly by Docker and stored in a host location isolated from direct user modification (e.g. `/var/lib/docker/volumes/` on Linux).

```bash
# 1. Create a named volume
docker volume create mysql_data

# 2. Run MySQL with the volume mounted
docker run -d \
  --name mysql-primary \
  -e MYSQL_ROOT_PASSWORD=secret \
  -v mysql_data:/var/lib/mysql \
  mysql:8.0
```

If you delete the container with `docker rm -f mysql-primary`, your actual database files remain completely intact in `mysql_data`. You can immediately spin up a new container attached to the same volume:

```bash
docker run -d --name mysql-replica -v mysql_data:/var/lib/mysql mysql:8.0
```

### 2. Bind Mounts (Host Filesystem Mapping)

Bind mounts map an exact directory or file from your host machine straight into the container. This is ideal for local development (live code reload) or seeding configuration files.

```yaml
volumes:
  # Host relative path : Container destination path
  - ./MySQL/init.sql:/docker-entrypoint-initdb.d/init.sql
```

#### Why `/docker-entrypoint-initdb.d/`?
Official database images (PostgreSQL and MySQL) implement an entrypoint hook: upon initial container startup, if the data directory is uninitialized, the engine automatically executes all `.sql` and `.sh` scripts placed inside `/docker-entrypoint-initdb.d/`.

```
Your Local Laptop                      MySQL Container
┌─────────────────────┐               ┌──────────────────────────────────────────────┐
│ ./MySQL/init.sql    │ ────────────▶ │ /docker-entrypoint-initdb.d/init.sql         │
└─────────────────────┘  (Bind Mount) └──────────────────────┬───────────────────────┘
                                                             │ Executes on first boot
                                                             ▼
                                              [ Populates Database Schema & Tables ]
```

### Comparison: Named Volumes vs. Bind Mounts

| Feature | Named Volume (`-v volume_name:/path`) | Bind Mount (`-v ./host/path:/path`) |
| :--- | :--- | :--- |
| **Location** | Docker-managed storage directory | Any arbitrary path on host machine |
| **Portability** | High (Works identically across OS) | Dependent on host directory structure |
| **Best For** | Production databases, persistent assets | Local hot-reloading, configuration files |
| **Lifecycle** | Persists until explicit `docker volume rm` | Managed by host OS filesystem |

---

## 4. Docker Networking & Port Forwarding

By default, every container connects to an isolated virtual bridge network. Containers on separate default networks cannot resolve each other by name unless explicitly configured.

![Docker Network Topology](/blogs/docker/docker-network-topology.png)

### User-Defined Bridge Networks

When you create a custom Docker network, Docker spins up an embedded DNS server allowing containers to address each other directly using their **container names**:

```bash
# Create a dedicated bridge network
docker network create internal-net

# Run MySQL on the network
docker run -d --name db-service --network=internal-net mysql:8.0

# Run Flask backend on the same network
docker run -d --name api-service --network=internal-net -p 5000:5000 my-flask-app
```

Inside your Flask application code, connecting to MySQL requires no hardcoded IP addresses:
```python
# Automatic DNS resolution resolves 'db-service' to container IP
DATABASE_URL = "mysql+pymysql://root:secret@db-service:3306/demodb"
```

### Port Mapping (`-p host:container`)

Containers have their own isolated network stack. To expose a service to your local machine or the public internet:

```bash
docker run -p 8080:80 nginx
```

- **`8080` (Host Port)**: The port opened on your physical machine or server.
- **`80` (Container Port)**: The internal port where Nginx is listening.
- **Specific IP Binding**: `docker run -p 127.0.0.1:8080:80 nginx` prevents external internet exposure by binding only to localhost.

---

## 5. Multi-Container Orchestration with Docker Compose

Running multiple `docker run` commands with custom network flags, volume bindings, environment variables, and health checks quickly becomes unmanageable.

**Docker Compose** orchestrates multi-container applications declaratively via a single YAML manifest.

![Docker Compose Lifecycle](/blogs/docker/docker-compose-lifecycle.png)

### Production-Ready `docker-compose.yml`

Here is a full-stack composition with a MySQL database, database health checks, schema initialization, and a dependent Flask API:

```yaml
version: "3.8"

services:
  mysql_db:
    image: mysql:8.0
    container_name: mysql_container
    restart: always
    environment:
      MYSQL_ROOT_PASSWORD: demopassword
      MYSQL_DATABASE: demodb
    ports:
      - "3307:3306"
    volumes:
      - mysql_data:/var/lib/mysql
      - ./MySQL/init.sql:/docker-entrypoint-initdb.d/init.sql:ro
    healthcheck:
      test: ["CMD", "mysqladmin", "ping", "-h", "localhost", "-u", "root", "-pdemopassword"]
      interval: 10s
      timeout: 5s
      retries: 5

  flask_api:
    build:
      context: ./Flask
      dockerfile: Dockerfile
    container_name: flask_container
    restart: always
    environment:
      DB_HOST: mysql_container
      DB_NAME: demodb
      DB_PASSWORD: demopassword
    ports:
      - "5000:5000"
    depends_on:
      mysql_db:
        condition: service_healthy

volumes:
  mysql_data:
```

### Essential Compose Commands

```bash
# Spin up all services in background with parallel build
docker compose up -d --build

# View aggregated real-time logs across all services
docker compose logs -f

# Inspect running services
docker compose ps

# Gracefully stop containers and clean up virtual networks
docker compose down

# Destroy containers AND associated named volumes
docker compose down -v
```

---

## 6. Multi-Stage Builds: Trimming Images for Production

A standard single-stage `Dockerfile` often bundles compilers, build tools (Webpack, Vite, TypeScript, Go compilers), and package managers into the final image, bloating its size to several gigabytes and introducing security vulnerabilities.

**Multi-stage builds** solve this by defining multiple `FROM` instructions. You build artifacts in an intermediate builder container, and copy *only* the compiled artifacts into a lightweight, stripped-down runtime image.

```
┌────────────────────────────────────────────────────────┐
│ STAGE 1: BUILDER (node:22-full ~1.1 GB)                │
│ TypeScript compiler, devDependencies, raw source code │
│ ──▶ npm run build ──▶ Outputs /app/dist                │
└──────────────────────────┬─────────────────────────────┘
                           │ COPY --from=builder /app/dist
                           ▼
┌────────────────────────────────────────────────────────┐
│ STAGE 2: PRODUCTION RUNTIME (node:22-alpine ~120 MB)   │
│ Only production dependencies + compiled JS bundles    │
└────────────────────────────────────────────────────────┘
```

### Multi-Stage Node.js Example

```dockerfile
# ==========================================
# Stage 1: Build & Compile
# ==========================================
FROM node:22-alpine AS builder

WORKDIR /app

# Cache dependency layers
COPY package*.json ./
RUN npm ci

# Copy source code and run compilation
COPY . .
RUN npm run build

# ==========================================
# Stage 2: Minimal Production Runtime
# ==========================================
FROM node:22-alpine AS production

WORKDIR /app
ENV NODE_ENV=production

# Install ONLY production dependencies
COPY package*.json ./
RUN npm ci --only=production

# Copy compiled artifacts from builder stage
COPY --from=builder /app/dist ./dist

# Non-root user for security
USER node

EXPOSE 3000
CMD ["node", "dist/server.js"]
```

### Why Multi-Stage Builds are Crucial
1. **Dramatic Size Reduction**: Shrinks typical Node/Go/Rust images by **80% to 95%** (e.g. 1.2 GB down to 90 MB).
2. **Hardened Security**: Build tools, Git binaries, and devDependencies with known CVEs never reach your production registry.
3. **Clean Separation of Concerns**: Isolates build-time dependencies from production runtimes.

---

## 7. The Developer's Docker Command Cheat Sheet

### Image Operations
```bash
docker pull <image>:<tag>           # Pull image from registry
docker images                       # List local images
docker build -t <name>:<tag> .      # Build image from local Dockerfile
docker history <image>              # Inspect image layer history
docker rmi <image_id>               # Remove local image
docker tag <image> <new_tag>        # Alias an image with a new tag
docker push <user>/<repo>:<tag>     # Publish image to Docker Hub
```

### Container Operations
```bash
docker run -d --name my-app <image> # Run container in detached mode
docker run -it <image> sh           # Open interactive terminal inside container
docker ps -a                        # List all containers (running & stopped)
docker stop <container_id>          # Graceful shutdown (SIGTERM)
docker kill <container_id>          # Immediate kill (SIGKILL)
docker rm -f <container_id>         # Force remove container
docker logs -f --tail 100 <name>    # Follow latest 100 log lines
docker exec -it <name> bash         # Open bash inside running container
docker stats                        # Live CPU, memory, and I/O usage
docker cp ./file.txt <name>:/app/   # Copy file into running container
```

### System Cleanup & Disk Recovery
```bash
docker system df                    # Display Docker disk space utilization
docker system prune -f              # Remove unused containers, networks & dangling images
docker system prune -a --volumes    # Deep clean: remove ALL unused images & volumes
docker volume prune                 # Clean up dangling volumes
```

### Common CLI Flags Reference

| Flag | Name | Description |
| :--- | :--- | :--- |
| `-d` | Detached | Run container in background and print container ID. |
| `-it` | Interactive + TTY | Allocate a pseudo-TTY connected to container stdin. |
| `--rm` | Auto-Remove | Automatically remove container when it exits. |
| `-p <host>:<cont>` | Port Publish | Map host port to container port. |
| `-v <src>:<dest>` | Volume Mount | Mount named volume or host directory into container. |
| `-e KEY=VAL` | Environment | Pass environment variable to container process. |
| `--network=<name>` | Network | Connect container to a specific custom bridge network. |
| `--restart=<policy>` | Restart Policy | `no`, `always`, `on-failure`, or `unless-stopped`. |
| `--memory=512m` | Resource Limit | Restrict maximum memory footprint. |

---

## Conclusion: Mastering the Container Workflow

Docker bridges the divide between local development and production scale. By understanding how the Docker daemon coordinates with image layers, structuring your storage with persistent volumes, configuring isolated bridge networks, and pruning production payloads with multi-stage builds, you can architect reproducible, resilient software systems ready for any cloud platform.
