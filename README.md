# Good Repo

**Good Repo** is a GitHub repository discovery, inspection, and AI-assisted exploration interface built with **Next.js 15**, **React 19**, **Tailwind CSS v4**, and **Rough.js**. It helps developers search open-source projects, track trending repositories, detect AI agent skills (`SKILL.md`), save favorites locally, and generate safe setup prompts for AI coding assistants.

---

## Screenshots

### Home & Repository Discovery
![Good Repo Discovery Page](docs/screenshots/home.png)

### Ask Good Repo (AI Discovery Assistant)
![Ask Good Repo Chatbot](docs/screenshots/chatbot.png)

### Repository Detail & Safe Prompt Generator
![Good Repo Repository Detail Page](docs/screenshots/detail.png)

---

## Key Features

- **Live GitHub Search & Category Filtering** — Search across GitHub's public repositories with category filters (`frontend`, `backend`, `devops`, `testing`, `tooling`, `ai`, `game-dev`, `cybersecurity`, `iot`, `ai-skills`, `mobile`) and pagination (50 results per page, up to GitHub's 1,000-result cap).
- **Trending Feed** — Surfaces newly created popular repositories and recently active projects from the last 30 days, prioritizing AI/agent and developer-tool ecosystems.
- **Ask Good Repo Chatbot** — Built-in assistant widget (`POST /api/chat`) that maps natural-language topics (e.g., *full stack*, *reverse engineering*, *cybersecurity*, *AI agents*, *frontend UI*) to live GitHub searches with curated fallbacks when rate-limited.
- **Repository Inspector (`/repo/[owner]/[repo]`)** — Fetches repository metadata, README overview, and top-level directory structure, and automatically detects **AI Agent Skill** repositories containing `SKILL.md` files.
- **Safe AI Prompt Generator** — Generates copy-ready setup/usage prompts tailored for **Antigravity**, **Claude Code**, **Cursor**, or any AI assistant, with explicit safety guardrails.
- **Browser-Local Saved Repos** — Bookmarks are stored in `window.localStorage` (`good-repo:saved-repositories:v1`) and synced across tabs without any server-side database or account required.

---

## Tech Stack

| Layer | Technology |
| --- | --- |
| Framework | Next.js 15 (`App Router`) |
| UI Library | React 19 |
| Styling | Tailwind CSS v4 + PostCSS + custom CSS |
| Sketch / Hand-drawn UI | Rough.js |
| Upstream Data | GitHub REST API v3 (`api.github.com`) |

---

## Project Structure

```text
├── app/
│   ├── api/
│   │   ├── chat/route.js                                  # Topic-aware GitHub discovery chatbot endpoint
│   │   └── github/
│   │       ├── repositories/[owner]/[repo]/route.js       # Repo metadata, README, tree & SKILL.md detector
│   │       ├── search/route.js                            # Paginated & categorized GitHub search
│   │       └── trending/route.js                          # 30-day trending repositories feed
│   ├── components/
│   │   ├── good-repo-app.jsx                              # Main discovery UI
│   │   ├── repo-chatbot.jsx                               # Floating "Ask Good Repo" assistant
│   │   ├── repository-card.jsx                            # Repository summary card
│   │   ├── repository-detail.jsx                          # Full repo inspector & prompt generator
│   │   ├── saved-repos-provider.jsx                       # localStorage saved repos context
│   │   └── site-header.jsx                                # Top navigation header
│   ├── repo/[owner]/[repo]/page.jsx                       # Dynamic repository detail page
│   ├── globals.css
│   ├── layout.jsx
│   └── page.jsx
├── data/
│   └── repos.js
├── lib/
│   └── github.js                                          # Server-side GitHub client, caching & error handling
├── docs/
│   └── screenshots/                                       # README screenshots
├── .env.example
└── next.config.mjs                                        # Security headers & Next.js configuration
```

---

## Getting Started

### 1. Install dependencies

```sh
npm ci
```

### 2. Configure environment variables (optional)

GitHub API requests work without credentials, subject to GitHub's unauthenticated rate limits. For higher rate limits, copy `.env.example` to `.env.local` and add a personal access token:

```sh
cp .env.example .env.local
```

```env
GITHUB_TOKEN=your_github_token_here
```

> **Security note:** `GITHUB_TOKEN` is read **only** on the server in `lib/github.js`. Never prefix it with `NEXT_PUBLIC_` and never commit `.env.local`.

### 3. Run the development server

```sh
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 4. Build for production

```sh
npm run build
npm run start
```

---

## Security & Caching Notes

- **Server-side token isolation:** `GITHUB_TOKEN` never leaves the server; API responses strip upstream GitHub objects to an explicit allowlist of public fields (`publicRepository`).
- **Input validation:** Repository `owner` and `repo` segments are validated against `/^[A-Za-z0-9_.-]{1,100}$/`, search queries are capped at 200 characters, categories are checked against an allowlist, and chat messages are capped at 500 characters.
- **HTTP security headers:** Configured in `next.config.mjs` (`X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, and `Content-Security-Policy`).
- **Caching:** Upstream GitHub responses are cached in memory (up to 500 entries, 1-hour default TTL with 24-hour stale fallback on rate limits) and via `Cache-Control` headers.
