import {
  fetchGitHubJson,
  githubSearchPath,
  publicRepository,
} from "../../../lib/github";

const INTENT_RULES = [
  {
    id: "reverse-engineering",
    label: "Reverse Engineering",
    keywords: [
      "reverse engineering",
      "reverse-engineering",
      "reverse eng",
      "rev eng",
      "rever",
      "disassembler",
      "decompiler",
      "binary analysis",
      "malware analysis",
      "ghidra",
      "frida",
      "radare",
      "ida",
      "apktool",
      "jadx",
    ],
    githubQuery:
      "(reverse-engineering OR ghidra OR radare2 OR frida OR jadx OR x64dbg) fork:false",
    intro:
      "Here are top open-source reverse engineering & binary analysis repositories:",
    fallbackRepos: [
      {
        full_name: "NationalSecurityAgency/ghidra",
        name: "ghidra",
        description:
          "Software reverse engineering (SRE) framework created and maintained by the NSA.",
        stargazers_count: 55000,
        language: "Java",
        html_url: "https://github.com/NationalSecurityAgency/ghidra",
        forks_count: 6200,
      },
      {
        full_name: "frida/frida",
        name: "frida",
        description:
          "Dynamic instrumentation toolkit for developers, reverse-engineers, and security researchers.",
        stargazers_count: 17500,
        language: "C",
        html_url: "https://github.com/frida/frida",
        forks_count: 1800,
      },
      {
        full_name: "skylot/jadx",
        name: "jadx",
        description:
          "Dex to Java decompiler for Android APK reverse engineering.",
        stargazers_count: 43000,
        language: "Java",
        html_url: "https://github.com/skylot/jadx",
        forks_count: 5000,
      },
      {
        full_name: "radareorg/radare2",
        name: "radare2",
        description:
          "UNIX-like reverse engineering framework and command-line toolset.",
        stargazers_count: 21300,
        language: "C",
        html_url: "https://github.com/radareorg/radare2",
        forks_count: 3000,
      },
    ],
  },
  {
    id: "full-stack",
    label: "Full-Stack",
    keywords: [
      "full stack",
      "fullstack",
      "full-stack",
      "saas",
      "starter",
      "boilerplate",
      "nextjs",
      "next.js",
      "mern",
      "t3",
    ],
    githubQuery:
      "(fullstack OR \"full-stack\" OR nextjs-starter OR create-t3-app OR pocketbase OR supabase) stars:>500 fork:false",
    intro:
      "Here are the best full-stack repositories and starters to ship a complete app fast:",
    fallbackRepos: [
      {
        full_name: "t3-oss/create-t3-app",
        name: "create-t3-app",
        description:
          "The best way to start a full-stack, typesafe Next.js app with tRPC, Prisma/Drizzle & Tailwind.",
        stargazers_count: 26500,
        language: "TypeScript",
        html_url: "https://github.com/t3-oss/create-t3-app",
        forks_count: 1300,
      },
      {
        full_name: "supabase/supabase",
        name: "supabase",
        description:
          "The open-source Postgres development platform with Auth, Realtime, Storage & Edge Functions.",
        stargazers_count: 80000,
        language: "TypeScript",
        html_url: "https://github.com/supabase/supabase",
        forks_count: 8000,
      },
      {
        full_name: "pocketbase/pocketbase",
        name: "pocketbase",
        description:
          "Open-source realtime backend in 1 file with embedded SQLite, Auth, and Admin UI.",
        stargazers_count: 45800,
        language: "Go",
        html_url: "https://github.com/pocketbase/pocketbase",
        forks_count: 2300,
      },
      {
        full_name: "calcom/cal.com",
        name: "cal.com",
        description:
          "Real-world open-source full-stack Next.js + Prisma + tRPC production codebase.",
        stargazers_count: 35000,
        language: "TypeScript",
        html_url: "https://github.com/calcom/cal.com",
        forks_count: 9400,
      },
    ],
  },
  {
    id: "cybersecurity",
    label: "Cybersecurity",
    keywords: [
      "cybersecurity",
      "cyber security",
      "pentest",
      "hacking",
      "osint",
      "vulnerability",
      "scanner",
      "exploit",
    ],
    githubQuery:
      "(cybersecurity OR pentesting OR osint OR nuclei OR nmap) stars:>300 fork:false",
    intro: "Here are top cybersecurity & pentesting repositories on GitHub:",
    fallbackRepos: [
      {
        full_name: "projectdiscovery/nuclei",
        name: "nuclei",
        description:
          "Fast and customizable vulnerability scanner based on simple YAML templates.",
        stargazers_count: 22500,
        language: "Go",
        html_url: "https://github.com/projectdiscovery/nuclei",
        forks_count: 2700,
      },
      {
        full_name: "nmap/nmap",
        name: "nmap",
        description:
          "Network exploration tool and security / port scanner.",
        stargazers_count: 10800,
        language: "C++",
        html_url: "https://github.com/nmap/nmap",
        forks_count: 2500,
      },
      {
        full_name: "swisskyrepo/PayloadsAllTheThings",
        name: "PayloadsAllTheThings",
        description:
          "Useful payloads and bypasses for Web Application Security and Pentesting.",
        stargazers_count: 64000,
        language: "Python",
        html_url: "https://github.com/swisskyrepo/PayloadsAllTheThings",
        forks_count: 15000,
      },
    ],
  },
  {
    id: "ai-agents",
    label: "AI & Agents",
    keywords: [
      "ai agent",
      "ai agents",
      "mcp",
      "llm",
      "rag",
      "chatbot",
      "machine learning",
      "langchain",
      "ollama",
    ],
    githubQuery:
      "(ai-agents OR mcp-server OR ollama OR langchain OR rag) stars:>500 fork:false",
    intro: "Here are popular AI, LLM, and agent repositories:",
    fallbackRepos: [
      {
        full_name: "ollama/ollama",
        name: "ollama",
        description: "Get up and running with Llama, Mistral, Gemma, and other LLMs locally.",
        stargazers_count: 135000,
        language: "Go",
        html_url: "https://github.com/ollama/ollama",
        forks_count: 11000,
      },
      {
        full_name: "modelcontextprotocol/servers",
        name: "servers",
        description: "Official Model Context Protocol (MCP) server implementations.",
        stargazers_count: 35000,
        language: "TypeScript",
        html_url: "https://github.com/modelcontextprotocol/servers",
        forks_count: 3800,
      },
      {
        full_name: "langchain-ai/langgraph",
        name: "langgraph",
        description: "Build resilient language agents as stateful graphs.",
        stargazers_count: 11000,
        language: "Python",
        html_url: "https://github.com/langchain-ai/langgraph",
        forks_count: 1800,
      },
    ],
  },
  {
    id: "frontend-ui",
    label: "Frontend & UI",
    keywords: [
      "frontend",
      "ui library",
      "ui component",
      "tailwind",
      "shadcn",
      "react ui",
      "animation",
      "css",
    ],
    githubQuery:
      "(shadcn OR \"ui-components\" OR tailwindcss OR radix-ui) stars:>1000 fork:false",
    intro: "Here are top frontend & UI component repositories:",
    fallbackRepos: [
      {
        full_name: "shadcn-ui/ui",
        name: "ui",
        description:
          "Beautifully designed components you can copy and paste into your apps.",
        stargazers_count: 85000,
        language: "TypeScript",
        html_url: "https://github.com/shadcn-ui/ui",
        forks_count: 5700,
      },
      {
        full_name: "tailwindlabs/tailwindcss",
        name: "tailwindcss",
        description: "A utility-first CSS framework for rapid UI development.",
        stargazers_count: 86500,
        language: "TypeScript",
        html_url: "https://github.com/tailwindlabs/tailwindcss",
        forks_count: 4400,
      },
      {
        full_name: "motiondivision/motion",
        name: "motion",
        description: "Modern animation library for JavaScript and React.",
        stargazers_count: 27000,
        language: "TypeScript",
        html_url: "https://github.com/motiondivision/motion",
        forks_count: 900,
      },
    ],
  },
  {
    id: "backend-api",
    label: "Backend & APIs",
    keywords: [
      "backend",
      "rest api",
      "api framework",
      "fastapi",
      "express",
      "nestjs",
      "hono",
      "auth",
      "authentication",
      "database",
      "orm",
    ],
    githubQuery:
      "(fastapi OR hono OR \"better-auth\" OR drizzle-orm OR nestjs) stars:>1000 fork:false",
    intro: "Here are top backend, API, and authentication repositories:",
    fallbackRepos: [
      {
        full_name: "fastapi/fastapi",
        name: "fastapi",
        description: "FastAPI framework, high performance, easy to learn, fast to code.",
        stargazers_count: 83000,
        language: "Python",
        html_url: "https://github.com/fastapi/fastapi",
        forks_count: 7100,
      },
      {
        full_name: "honojs/hono",
        name: "hono",
        description: "Web framework built on Web Standards for any JavaScript runtime.",
        stargazers_count: 24200,
        language: "TypeScript",
        html_url: "https://github.com/honojs/hono",
        forks_count: 730,
      },
      {
        full_name: "better-auth/better-auth",
        name: "better-auth",
        description: "The most comprehensive authentication framework for TypeScript.",
        stargazers_count: 13000,
        language: "TypeScript",
        html_url: "https://github.com/better-auth/better-auth",
        forks_count: 900,
      },
    ],
  },
  {
    id: "devops-infra",
    label: "DevOps & Hosting",
    keywords: [
      "devops",
      "docker",
      "kubernetes",
      "k8s",
      "deploy",
      "hosting",
      "ci/cd",
      "terraform",
    ],
    githubQuery:
      "(docker OR kubernetes OR coolify OR terraform) stars:>2000 fork:false",
    intro: "Here are top DevOps, container, and deployment repositories:",
    fallbackRepos: [
      {
        full_name: "coollabsio/coolify",
        name: "coolify",
        description: "An open-source & self-hostable Heroku / Netlify / Vercel alternative.",
        stargazers_count: 40000,
        language: "PHP",
        html_url: "https://github.com/coollabsio/coolify",
        forks_count: 2400,
      },
      {
        full_name: "docker/compose",
        name: "compose",
        description: "Define and run multi-container applications with Docker.",
        stargazers_count: 35000,
        language: "Go",
        html_url: "https://github.com/docker/compose",
        forks_count: 5400,
      },
    ],
  },
  {
    id: "mobile",
    label: "Mobile Apps",
    keywords: [
      "mobile",
      "android",
      "ios",
      "flutter",
      "react native",
      "react-native",
      "expo",
    ],
    githubQuery:
      "(flutter OR \"react-native\" OR expo) stars:>2000 fork:false",
    intro: "Here are top mobile app development repositories:",
    fallbackRepos: [
      {
        full_name: "expo/expo",
        name: "expo",
        description: "An open-source framework for making universal native apps with React.",
        stargazers_count: 39000,
        language: "TypeScript",
        html_url: "https://github.com/expo/expo",
        forks_count: 6600,
      },
      {
        full_name: "flutter/flutter",
        name: "flutter",
        description: "Flutter makes it easy and fast to build beautiful apps for mobile and beyond.",
        stargazers_count: 169000,
        language: "Dart",
        html_url: "https://github.com/flutter/flutter",
        forks_count: 28000,
      },
    ],
  },
];

const STOP_WORDS = new Set([
  "i",
  "me",
  "my",
  "we",
  "you",
  "want",
  "wanna",
  "wnat",
  "need",
  "build",
  "make",
  "create",
  "give",
  "show",
  "find",
  "suggest",
  "recommend",
  "best",
  "top",
  "good",
  "great",
  "some",
  "any",
  "like",
  "that",
  "this",
  "for",
  "with",
  "the",
  "a",
  "an",
  "in",
  "on",
  "to",
  "of",
  "and",
  "or",
  "is",
  "are",
  "repo",
  "repos",
  "rop",
  "repository",
  "repositories",
  "project",
  "projects",
  "github",
  "wale",
  "wala",
  "wali",
  "chahiye",
  "batao",
  "do",
  "de",
  "ka",
  "ke",
  "ki",
  "ko",
  "hai",
  "please",
  "pls",
  "plz",
]);

function extractSearchTerms(message) {
  const cleaned = message
    .toLowerCase()
    .replace(/[^\w\s+.#-]/g, " ")
    .split(/\s+/)
    .filter((word) => word && !STOP_WORDS.has(word));

  return cleaned.slice(0, 6).join(" ").trim();
}

function matchIntent(message) {
  const lower = message.toLowerCase();
  for (const rule of INTENT_RULES) {
    if (rule.keywords.some((kw) => lower.includes(kw))) {
      return rule;
    }
  }
  return null;
}

export async function POST(request) {
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const message = String(body?.message || "").trim();
  if (!message) {
    return Response.json(
      { error: "Please enter a question or topic." },
      { status: 400 },
    );
  }
  if (message.length > 500) {
    return Response.json(
      { error: "Message must be 500 characters or fewer." },
      { status: 400 },
    );
  }

  const matchedRule = matchIntent(message);
  const terms = extractSearchTerms(message);
  const termList = terms.split(/\s+/).filter(Boolean);
  const githubQuery = matchedRule
    ? matchedRule.githubQuery
    : terms
      ? `${terms} in:name,description,topics fork:false`
      : "stars:>1000 fork:false";

  let repos = [];
  let source = "github";
  let rateLimited = false;

  try {
    const result = await fetchGitHubJson(
      githubSearchPath(githubQuery, {
        page: 1,
        perPage: 5,
        sort: "stars",
      }),
      { revalidate: 120 },
    );
    repos = (result.items || []).slice(0, 4).map(publicRepository);

    // If strict multi-word query returned 0 results, retry with broader OR / core terms
    if (!repos.length && !matchedRule && termList.length > 1) {
      const broaderQuery = `${termList.slice(0, 3).join(" OR ")} in:name,description fork:false`;
      const retry = await fetchGitHubJson(
        githubSearchPath(broaderQuery, {
          page: 1,
          perPage: 5,
          sort: "stars",
        }),
        { revalidate: 120 },
      );
      repos = (retry.items || []).slice(0, 4).map(publicRepository);
    }
  } catch (err) {
    source = "fallback";
    rateLimited = err?.status === 429 || err?.code === "RATE_LIMITED";
    if (matchedRule?.fallbackRepos) {
      repos = matchedRule.fallbackRepos.map((item, idx) =>
        publicRepository({
          id: 900000 + idx,
          owner: { login: item.full_name.split("/")[0], avatar_url: "" },
          ...item,
        }),
      );
    }
  }

  if (!repos.length && matchedRule?.fallbackRepos) {
    source = "fallback";
    repos = matchedRule.fallbackRepos.map((item, idx) =>
      publicRepository({
        id: 900000 + idx,
        owner: { login: item.full_name.split("/")[0], avatar_url: "" },
        ...item,
      }),
    );
  }

  let reply;
  if (!repos.length && rateLimited) {
    reply =
      "GitHub's public Search API rate limit (10 requests/min without a token) was reached. Wait ~60 seconds or add GITHUB_TOKEN in .env.local and try again.";
  } else if (!repos.length) {
    reply =
      "I couldn't find matching repositories for that query right now. Try mentioning a stack or domain like \"full stack\", \"reverse engineering\", \"authentication\", or \"FastAPI\".";
  } else if (matchedRule) {
    reply =
      source === "fallback"
        ? `${matchedRule.intro} (Shown from curated picks while GitHub search is busy.)`
        : matchedRule.intro;
  } else {
    reply = `Here are the top GitHub repositories matching "${terms || message}":`;
  }

  return Response.json({
    reply,
    topic: matchedRule?.label || terms || "GitHub Search",
    source,
    repos,
  });
}
