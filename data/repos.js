// Sample content for design review. Project names are real; star counts and
// one-line notes are rounded placeholders, not live GitHub data.

export const ALL_PALETTE = {
  id: "all",
  name: "All repositories",
  deep: "#1a1f2b",
  stroke: "#6f7ea3",
  pastel: "#a8b8dc",
  ink: "#121318",
};

export const CATEGORIES = [
  {
    id: "frontend",
    name: "Frontend",
    deep: "#232018",
    stroke: "#b89c5a",
    pastel: "#e6c87a",
    ink: "#121318",
    blurb: "Interfaces, components, and the pieces that make them feel fast.",
    subcategories: [
      { id: "ui", name: "UI components", repos: [
        { name: "shadcn/ui", slug: "shadcn-ui/ui", note: "Copy-in components you own, built on Radix and Tailwind.", stars: "92.4k", use: "Shipping customizable React dashboards, dialogs, forms, and design systems without fighting a locked component library." },
        { name: "Radix UI", slug: "radix-ui/primitives", note: "Accessible, unstyled primitives for complex UI behavior.", stars: "17.8k", use: "Building fully custom-styled dropdowns, popovers, tabs, and modals that already handle keyboard navigation and ARIA." },
        { name: "TanStack Table", slug: "TanStack/table", note: "Headless table logic for data grids you style yourself.", stars: "11.2k", use: "Powering sortable, filterable, paginated admin tables and large data grids with your own markup and styles." }
      ]},
      { id: "forms", name: "Forms & validation", repos: [
        { name: "React Hook Form", slug: "react-hook-form/react-hook-form", note: "Form state and validation without unnecessary re-renders.", stars: "42.1k", use: "Handling multi-step signups, settings pages, and complex dynamic forms smoothly in React." },
        { name: "Zod", slug: "colinhacks/zod", note: "Schema validation that doubles as TypeScript types.", stars: "38.6k", use: "Validating API payloads, environment variables, and form inputs with a single source of truth for types." }
      ]},
      { id: "styles", name: "Styles & motion", repos: [
        { name: "Tailwind CSS", slug: "tailwindlabs/tailwindcss", note: "Utility classes for building consistent interfaces quickly.", stars: "86.3k", use: "Rapidly prototyping and styling responsive web UIs directly in markup with a consistent spacing and color scale." },
        { name: "Motion", slug: "motiondivision/motion", note: "Animation primitives that stay smooth across web and React.", stars: "26.5k", use: "Adding spring transitions, scroll-linked effects, shared layout animations, and interactive gestures to UI components." }
      ]}
    ]
  },
  {
    id: "backend",
    name: "Backend",
    deep: "#17221c",
    stroke: "#6da17e",
    pastel: "#9fd0ad",
    ink: "#121318",
    blurb: "Auth, APIs, and data layers that hold up once real users arrive.",
    subcategories: [
      { id: "auth", name: "Authentication", repos: [
        { name: "Better Auth", slug: "better-auth/better-auth", note: "Type-safe authentication with sessions and OAuth built in.", stars: "12.4k", use: "Adding email/password login, social OAuth, 2FA, and organization roles directly inside full-stack TypeScript apps." },
        { name: "Lucia", slug: "lucia-auth/lucia", note: "Simple, explicit session utilities you can read end to end.", stars: "9.1k", use: "Implementing lightweight, transparent session-based authentication when you want full control over your auth flow." }
      ]},
      { id: "apis", name: "APIs & routing", repos: [
        { name: "tRPC", slug: "trpc/trpc", note: "End-to-end typed APIs without generating client code.", stars: "38.2k", use: "Sharing strict request and response types directly between a TypeScript backend and frontend in full-stack apps." },
        { name: "Hono", slug: "honojs/hono", note: "Small, fast web framework that runs on any JavaScript runtime.", stars: "23.7k", use: "Building REST APIs and microservices that run seamlessly on Node.js, Bun, Deno, or Cloudflare Workers." }
      ]},
      { id: "data", name: "Databases & ORM", repos: [
        { name: "Drizzle ORM", slug: "drizzle-team/drizzle-orm", note: "Type-safe SQL with a schema you can inspect and migrate.", stars: "32.9k", use: "Writing fast, SQL-close queries with full TypeScript safety in Postgres, MySQL, or SQLite apps and serverless functions." },
        { name: "Prisma", slug: "prisma/prisma", note: "Schema-first database toolkit with migrations and typed queries.", stars: "41.5k", use: "Modeling relational databases cleanly, managing migrations, and querying data with an approachable auto-generated client." }
      ]}
    ]
  },
  {
    id: "devops",
    name: "DevOps",
    deep: "#241d17",
    stroke: "#b8825e",
    pastel: "#e6a982",
    ink: "#121318",
    blurb: "Shipping, containers, and repeatable infrastructure.",
    subcategories: [
      { id: "deploy", name: "Deployment", repos: [
        { name: "Vercel CLI", slug: "vercel/vercel", note: "Deploy web apps and preview builds from your terminal.", stars: "12.1k", use: "Pushing preview deployments, managing environment variables, and running local serverless dev from the command line." },
        { name: "Coolify", slug: "coollabsio/coolify", note: "Self-hosted deployment platform for apps and databases.", stars: "31.8k", use: "Hosting your own apps, APIs, static sites, and databases on a VPS with automatic SSL and git-push deploys." }
      ]},
      { id: "containers", name: "Containers", repos: [
        { name: "Docker Compose", slug: "docker/compose", note: "Define multi-container local environments in one file.", stars: "34.6k", use: "Spinning up your app alongside Postgres, Redis, and worker containers locally with a single command." },
        { name: "Podman", slug: "containers/podman", note: "Daemonless container engine for rootless workflows.", stars: "18.9k", use: "Building and running OCI containers securely without requiring a root background daemon." }
      ]},
      { id: "ci", name: "CI & automation", repos: [
        { name: "GitHub Actions Runner", slug: "actions/runner", note: "Runner for workflows triggered directly from a repository.", stars: "8.4k", use: "Executing self-hosted CI/CD pipelines, tests, and build jobs on your own hardware for GitHub repositories." }
      ]}
    ]
  },
  {
    id: "testing",
    name: "Testing",
    deep: "#24191e",
    stroke: "#b07284",
    pastel: "#e09bae",
    ink: "#121318",
    blurb: "Confidence before you merge, without slow suites.",
    subcategories: [
      { id: "unit", name: "Unit & integration", repos: [
        { name: "Vitest", slug: "vitest-dev/vitest", note: "Fast unit testing that shares Vite's config and transforms.", stars: "14.3k", use: "Running fast unit, component, and snapshot tests in modern Vite, React, Vue, and TypeScript projects." },
        { name: "Jest", slug: "jestjs/jest", note: "Battery-included JavaScript testing with wide ecosystem support.", stars: "49.2k", use: "Testing Node.js and React codebases with built-in mocking, coverage reports, and broad plugin compatibility." }
      ]},
      { id: "e2e", name: "End-to-end", repos: [
        { name: "Playwright", slug: "microsoft/playwright", note: "Browser automation for reliable end-to-end tests.", stars: "72.8k", use: "Automating critical user flows across Chromium, Firefox, and WebKit, plus web scraping and screenshot checks." },
        { name: "Cypress", slug: "cypress-io/cypress", note: "Interactive browser testing with time-travel debugging.", stars: "48.7k", use: "Writing and visually debugging end-to-end and component tests directly inside a live browser runner." }
      ]}
    ]
  },
  {
    id: "tooling",
    name: "Tooling",
    deep: "#241a18",
    stroke: "#ae6f62",
    pastel: "#dc9384",
    ink: "#121318",
    blurb: "Build, lint, and keep the repository sane as it grows.",
    subcategories: [
      { id: "build", name: "Build & monorepos", repos: [
        { name: "Vite", slug: "vitejs/vite", note: "Instant dev server and lean production bundles.", stars: "72.1k", use: "Starting frontend dev servers in milliseconds with instant hot reload and optimized Rollup production builds." },
        { name: "Turborepo", slug: "vercel/turborepo", note: "Task caching and pipelines for monorepos.", stars: "28.4k", use: "Speeding up builds, linting, and tests across multi-app JavaScript/TypeScript monorepos with smart caching." }
      ]},
      { id: "quality", name: "Lint & format", repos: [
        { name: "Biome", slug: "biomejs/biome", note: "Formatter and linter in one fast binary.", stars: "18.2k", use: "Replacing ESLint and Prettier together with a single zero-hassle, ultra-fast Rust formatter and linter." },
        { name: "ESLint", slug: "eslint/eslint", note: "Pluggable linting for JavaScript and TypeScript.", stars: "43.0k", use: "Enforcing custom code rules, catching bugs early, and applying framework-specific lint plugins across teams." }
      ]}
    ]
  },
  {
    id: "ai",
    name: "AI & data",
    deep: "#1e1b27",
    stroke: "#8d79b5",
    pastel: "#bba8e2",
    ink: "#121318",
    blurb: "SDKs and retrieval pieces for adding intelligence to an app.",
    subcategories: [
      { id: "sdk", name: "Model SDKs", repos: [
        { name: "Vercel AI SDK", slug: "vercel/ai", note: "Unified streaming and tool calls across model providers.", stars: "15.6k", use: "Building streaming chat UIs, structured outputs, and tool-calling agents in TypeScript without provider lock-in." },
        { name: "LangChain", slug: "langchain-ai/langchain", note: "Composable chains and agents for LLM workflows.", stars: "112.3k", use: "Connecting LLMs to external APIs, document loaders, memory, and retrieval pipelines for complex AI apps." }
      ]},
      { id: "retrieval", name: "Vector retrieval", repos: [
        { name: "pgvector", slug: "pgvector/pgvector", note: "Vector similarity search inside PostgreSQL.", stars: "17.4k", use: "Adding semantic search and RAG embeddings right into an existing Postgres database without extra infrastructure." },
        { name: "LanceDB", slug: "lancedb/lancedb", note: "Embedded vector database for local and edge retrieval.", stars: "6.8k", use: "Storing and searching multimodal embeddings locally on disk or in serverless apps with minimal setup." }
      ]}
    ]
  }
];

export const CATEGORY_COUNT = (cat) =>
  cat.subcategories.reduce((n, s) => n + s.repos.length, 0);

export const TOTAL_COUNT = CATEGORIES.reduce((n, cat) => n + CATEGORY_COUNT(cat), 0);

export const REPO_INDEX = new Map();
CATEGORIES.forEach((cat) => {
  cat.subcategories.forEach((sub) => {
    sub.repos.forEach((repo) => {
      REPO_INDEX.set(repo.slug, { ...repo, category: cat, subcategory: sub });
    });
  });
});
