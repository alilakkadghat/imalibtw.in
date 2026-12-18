---
title: "Serving an Interactive Portfolio Over SSH: From Go & Bubble Tea to Docker, AWS EC2, and Cloudflare"
description: "A complete technical deep-dive into building and deploying a multi-user SSH terminal portfolio with Go, Charm's Wish & Bubble Tea, streaming Gemini AI, live GitHub telemetry, pure-Go SQLite, Docker, AWS EC2, and Cloudflare DNS."
date: 2026-12-18
tag: "SYSTEMS & CLOUD"
author: "Aliasgar Lakkadghat"
mockupType: "terminal-portfolio"
cover: "/projects/terminal-portfolio.png"
---

Most developer portfolios live behind a browser tab. After seeing unconventional terminal experiences like `ssh terminal.shop` and my friend Manan's netcat-based portfolio, I asked a simple question: **what if anyone could open a terminal on Windows, macOS, or Linux, type a single command, and land inside a full-screen interactive portfolio — no browser, no installs, no port numbers?**

```bash
ssh sh.imalibtw.in
```

![Interactive SSH Terminal Portfolio Overview](/projects/terminal-portfolio.png)

That single command connects you directly to my custom SSH server running on AWS EC2, rendering a responsive, TrueColor terminal application complete with live GitHub contribution heatmaps, a streaming Gemini AI assistant with a Client Project-Fit mode, an instant "Hire Me" webhook form, a persistent SQLite guestbook, scannable Unicode QR codes, 4 switchable themes, and a hidden playable Snake game.

This post breaks down **every single layer** — from the SSH protocol and Go concurrency model to multi-stage Docker builds, Ubuntu 24.04 `systemd` port forwarding on AWS EC2, and Cloudflare DNS routing — so you can understand the full system and replicate it yourself.

---

## 1. Why SSH + TUI Instead of Netcat (`nc`)?

A raw TCP server over `nc` (Netcat) is a great way to learn sockets, but it has three major limitations for a client-facing portfolio:

1. **Client Friction**: Windows does not ship with `nc` by default, whereas OpenSSH (`ssh`) is pre-installed on Windows 10/11, macOS, and every Linux distribution.
2. **Line-Buffered Plain Text**: Raw TCP sockets only send text when you hit `Enter`. You don't get arrow-key navigation, mouse clicks, window-resize events, or full-screen layouts.
3. **Clean UX**: Serving on standard SSH port `22` lets visitors type `ssh sh.imalibtw.in` instead of remembering custom port numbers.

When a user runs `ssh sh.imalibtw.in`, the SSH client negotiates an encrypted session and requests a **PTY (Pseudo-Terminal)** — telling the server the exact terminal dimensions (`width x height`), color profile, and keystrokes in real time. Instead of spawning a Linux shell like `bash`, our custom SSH server attaches each incoming session directly to a **Go TUI application**.

---

## 2. End-to-End Request Architecture

Here is the complete path of a connection from a visitor's terminal to the running application:

```
┌───────────────────┐     DNS A Record      ┌──────────────────────┐
│  Visitor Terminal │ ────────────────────► │    Cloudflare DNS    │
│ ssh sh.imalibtw.in│   (Grey Cloud / Raw)  │  sh -> EC2 ElasticIP │
└─────────┬─────────┘                       └──────────┬───────────┘
          │ Encrypted SSH (TCP Port 22)                │
          ▼                                            ▼
┌──────────────────────────────────────────────────────────────────┐
│                 AWS EC2 (Ubuntu 24.04 LTS, t3.micro)             │
│  • System Admin sshd moved to Port 2200 (ssh.service)            │
│  • Docker binds Host Port 22 ──► Container Port 2222             │
│                                                                  │
│  ┌────────────────────────────────────────────────────────────┐  │
│  │            Docker Container (Alpine Linux ~20MB)           │  │
│  │                                                            │  │
│  │   [Wish SSH Server] ──► Goroutine per Visitor Session      │  │
│  │          │                                                 │  │
│  │          ▼                                                 │  │
│  │   [Bubble Tea TUI]  (Elm Architecture: Init/Update/View)   │  │
│  │     ├── data/profile.json    (Zero-recompile content)      │  │
│  │     ├── Gemini REST SSE      (Streaming AI + Project-Fit)  │  │
│  │     ├── GitHub API + Cache   (15m TTL live heatmap)        │  │
│  │     ├── Discord/Telegram     (Instant Hire Me alerts)      │  │
│  │     └── Pure-Go SQLite       (Guestbook, Leads, Counter)   │  │
│  └────────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘
```

Because Go compiles to a single static binary and spawns lightweight **goroutines** instead of heavy OS subprocesses, dozens of visitors can browse the portfolio simultaneously while the entire server uses roughly **20–30 MB of RAM**.

---

## 3. The Go & Charm Stack: `wish` + `bubbletea` + `lipgloss`

The application is built on [Charm's](https://charm.sh) terminal ecosystem — the same stack behind `ssh terminal.shop`:

- **`wish`**: Wraps Go's SSH server with composable middleware (PTY validation, session logging, and Bubble Tea integration).
- **`bubbletea`**: Implements the **Elm Architecture** (`Model`, `Init`, `Update`, `View`). Every keypress, mouse click, window resize, timer tick, or streaming AI token arrives as a typed `tea.Msg` in `Update()`, updates immutable-style state, and re-renders `View()`.
- **`lipgloss`**: CSS-like terminal styling (borders, padding, flexbox-style horizontal/vertical joins, and 24-bit TrueColor palettes).

### The SSH Renderer Detail Most People Miss

When running a TUI locally, `lipgloss` detects color support from your own terminal. Over SSH, the server has **no local TTY** — every connected client has a different terminal emulator. Passing `wishbubbletea.MakeRenderer(s)` creates an isolated color renderer bound to *that specific visitor's SSH session*:

```go
teaHandler := func(s ssh.Session) (tea.Model, []tea.ProgramOption) {
	pty, _, _ := s.Pty()
	renderer := wishbubbletea.MakeRenderer(s) // Per-session TrueColor detection

	model := tui.NewModel(
		renderer,
		profile,
		store,
		gemini,
		github,
		notifier,
		pty.Window.Width,
		pty.Window.Height,
	)

	return model, []tea.ProgramOption{
		tea.WithAltScreen(),       // Full-screen app buffer (restores terminal on exit)
		tea.WithMouseCellMotion(), // Clickable tabs & scroll wheel support
	}
}
```

We also use **OSC 8 escape sequences** (`\x1b]8;;URL\x1b\\LABEL\x1b]8;;\x1b\\`) so links to GitHub, LinkedIn, projects, and my booking page are directly **Ctrl+Clickable** inside modern terminals like Windows Terminal, iTerm2, Ghostty, and VS Code.

---

## 4. Engineering the Interactive Services

To make the portfolio genuinely useful for clients and recruiters rather than static ASCII text, I built five lightweight backend services inside `internal/services/`:

### A. Streaming Gemini AI + Client Project-Fit Mode
Instead of pulling in a heavy SDK, the AI service calls Gemini's REST Server-Sent Events endpoint (`:streamGenerateContent?alt=sse`) directly with Go's standard `net/http` and `bufio.Scanner`, piping chunks into a Go channel that feeds Bubble Tea in real time:

- **Q&A Mode**: Answers questions strictly grounded in `data/profile.json`.
- **Client Project-Fit Mode (`Ctrl+F`)**: Switches the system prompt into a Solutions Advisor — a client describes what they want to build (e.g., *"We need a LangGraph + FastAPI AI pipeline"*), and the model maps the request against my actual projects, tech stack, and directs them straight to the **Hire Me** tab.

### B. Live GitHub Telemetry & 20-Week ASCII Heatmap
On startup, the server fetches my live GitHub stats (`@alilakkadghat`), recent push events, and 140 days of contribution intensity levels, mapping levels `0–4` to shaded Unicode blocks (`░ ▒ ▓ █`) colored by the active theme. Results are cached in memory with a **15-minute TTL** and protected by a `sync.RWMutex`, ensuring instant loads without tripping GitHub API rate limits.

### C. Zero-CGO SQLite Persistence & Instant Hire Me Webhooks
Both the **Visitor Guestbook** and **Hire Me** form persist to SQLite using `modernc.org/sqlite` — a pure-Go translation of SQLite that requires **zero C compiler (`CGO_ENABLED=0`)**.

![SSH Terminal Visitor Guestbook persisted in SQLite](/projects/terminal-portfolio-guestbook.png)

When a client submits a project brief:
1. It is immediately saved to `storage/portfolio.db` (so no lead is ever lost).
2. A notifier dispatches a formatted embed to **Discord, Slack, or Telegram** via webhook — notifying my phone within seconds while the client sees *"Inquiry sent! Aliasgar was just notified in real-time."*

### D. Scannable Unicode Half-Block QR Codes & Hidden Snake
Terminal cells are roughly 2:1 (twice as tall as they are wide). Rendering one QR module per character stretches the QR code vertically and breaks phone cameras. By packing **two vertical QR rows into a single Unicode half-block character** (`▀`, `▄`, `█`, ` `), pressing `q` opens a compact, square QR code that scans cleanly right off any monitor.

And for fun, pressing `g` launches a **110ms-tick playable Snake mini-game** rendered inside a centered modal overlay.

---

## 5. Containerizing with Multi-Stage Docker

Because we avoided CGO, we can compile a stripped static Linux binary in a Go builder stage and copy it into a minimal Alpine image (~20 MB total):

```dockerfile
FROM golang:1.24-alpine AS builder
WORKDIR /app
COPY go.mod ./
COPY . .
RUN go mod tidy && CGO_ENABLED=0 GOOS=linux go build -ldflags="-s -w" -o /app/ssh-portfolio ./cmd/server

FROM alpine:3.21
RUN apk add --no-cache ca-certificates tzdata
WORKDIR /app
COPY --from=builder /app/ssh-portfolio /app/ssh-portfolio
COPY data/profile.json /app/data/profile.json
RUN mkdir -p /app/storage
EXPOSE 2222
CMD ["/app/ssh-portfolio"]
```

Two important details here:
- **`ca-certificates` & `tzdata`**: Alpine doesn't include root SSL certificates or timezone data by default. Installing both ensures HTTPS calls (Gemini, GitHub, Discord/Telegram webhooks) verify TLS cleanly and the live clock renders accurately in `Asia/Kolkata` (IST).
- **Persistent Volumes (`docker-compose.yml`)**:
  - `./storage:/app/storage` persists both `portfolio.db` and `id_ed25519` (the SSH host key). **Preserving the host key across rebuilds is critical** — if it regenerates, returning visitors get a scary `REMOTE HOST IDENTIFICATION HAS CHANGED!` warning.
  - `./data/profile.json:/app/data/profile.json:ro` lets me update projects, roles, or bio with a simple `docker compose restart` — zero recompilation needed.

---

## 6. Deploying to AWS EC2 (and the Two Gotchas That Trip Everyone Up)

I deployed the container on an **AWS EC2 Ubuntu 24.04 LTS (`t3.micro`)** instance with an **Elastic IP** attached so the public IP never changes across reboots.

### Security Group Inbound Rules
| Port | Protocol | Source | Purpose |
| :--- | :--- | :--- | :--- |
| `22` | TCP | `0.0.0.0/0` | Public SSH portfolio (`ssh sh.imalibtw.in`) |
| `2200` | TCP | My IP | Admin SSH access to manage the EC2 server |

### Gotcha #1: Moving Admin SSH Off Port 22 on Ubuntu 24.04
To let Docker bind **port 22** for visitors, Ubuntu's own `sshd` must move to port `2200`. On **Ubuntu 24.04**, systemd uses **socket activation (`ssh.socket`)**, which silently ignores `Port` changes in `sshd_config` unless you switch back to `ssh.service`:

```bash
# 1. Configure custom admin SSH port
echo "Port 2200" | sudo tee /etc/ssh/sshd_config.d/99-custom-port.conf

# 2. Disable socket activation and switch to standard ssh.service
sudo systemctl disable --now ssh.socket
sudo systemctl enable --now ssh.service
sudo systemctl restart ssh.service

# 3. Verify sshd is listening ONLY on 2200 before closing your session!
sudo ss -tlnp | grep sshd
```

Always verify login in a **second terminal** (`ssh -i key.pem -p 2200 ubuntu@<EC2_IP>`) before closing your original session.

### Gotcha #2: Compiling Pure-Go SQLite on 1 GB RAM (`t3.micro`)
Pure-Go SQLite (`modernc.org/sqlite`) is large to compile on the very first build. On a 1 GB RAM instance without swap, `go build` can exhaust memory and freeze the build. Adding a **2 GB swap file** solves it permanently:

```bash
sudo fallocate -l 2G /swapfile
sudo chmod 600 /swapfile
sudo mkswap /swapfile
sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
```

Then set `HOST_SSH_PORT=22` in `.env` and start the container:

```bash
docker compose up -d --build
```

---

## 7. Routing the Domain with Cloudflare DNS

The final step is mapping `sh.imalibtw.in` to the EC2 Elastic IP in Cloudflare:

- **Type**: `A`
- **Name**: `sh`
- **IPv4 Address**: `<EC2_ELASTIC_IP>`
- **Proxy Status**: **DNS Only (Grey Cloud)**

> **Why Grey Cloud is mandatory:** Cloudflare's Orange Cloud proxy only terminates HTTP/HTTPS traffic on web ports (`80`/`443`). If proxied, Cloudflare drops raw SSH traffic on port `22`. Setting the record to **DNS Only** resolves `sh.imalibtw.in` straight to the EC2 IP so the SSH handshake reaches our Wish server directly.

Within 60 seconds of saving the DNS record, anyone anywhere in the world can connect:

```bash
ssh sh.imalibtw.in
```

---

## 8. What Matters Beyond the Code

Building this project bridged everything I enjoy about systems engineering: networking protocols, concurrent Go servers, real-time AI streaming, containerization, Linux `systemd` internals, and cloud deployment.

More importantly, it turns a routine portfolio visit into an experience people actually remember — whether they're scanning a QR code right out of their terminal, testing a project idea with the AI advisor, signing the live guestbook, or sneaking in a round of Snake.

Try it yourself right now from any terminal:

```bash
ssh sh.imalibtw.in
```

Or visit the web portfolio at [imalibtw.in](https://www.imalibtw.in/).
