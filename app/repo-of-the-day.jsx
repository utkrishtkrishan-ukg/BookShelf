"use client";

import { useCallback, useEffect, useState } from "react";
import { SketchFrame, SketchStar } from "./sketch";

const CACHE_KEY = "repo-shelf:rotd:v1";

const FALLBACK_REPOS = [
  {
    full_name: "astral-sh/uv",
    name: "uv",
    description: "An extremely fast Python package and project manager, written in Rust.",
    stargazers_count: 51000,
    language: "Rust",
    html_url: "https://github.com/astral-sh/uv",
    forks_count: 1500,
  },
  {
    full_name: "biomejs/biome",
    name: "biome",
    description: "One toolchain for your web project — formatter and linter in a fast binary.",
    stargazers_count: 18400,
    language: "Rust",
    html_url: "https://github.com/biomejs/biome",
    forks_count: 620,
  },
  {
    full_name: "honojs/hono",
    name: "hono",
    description: "Small, fast web framework built on Web Standards for any JavaScript runtime.",
    stargazers_count: 24200,
    language: "TypeScript",
    html_url: "https://github.com/honojs/hono",
    forks_count: 730,
  },
  {
    full_name: "drizzle-team/drizzle-orm",
    name: "drizzle-orm",
    description: "Headless TypeScript ORM with a SQL-like query builder and zero overhead.",
    stargazers_count: 28100,
    language: "TypeScript",
    html_url: "https://github.com/drizzle-team/drizzle-orm",
    forks_count: 900,
  },
  {
    full_name: "pocketbase/pocketbase",
    name: "pocketbase",
    description: "Open-source realtime backend in one single Go file.",
    stargazers_count: 45800,
    language: "Go",
    html_url: "https://github.com/pocketbase/pocketbase",
    forks_count: 2300,
  },
  {
    full_name: "vitest-dev/vitest",
    name: "vitest",
    description: "Next-generation testing framework powered by Vite.",
    stargazers_count: 14500,
    language: "TypeScript",
    html_url: "https://github.com/vitest-dev/vitest",
    forks_count: 1400,
  },
];

function getTodayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function getDayOfYear() {
  const now = new Date();
  const start = new Date(now.getFullYear(), 0, 0);
  return Math.floor((now - start) / 86400000);
}

function getSinceDate(daysAgo = 30) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function formatCount(n) {
  if (typeof n !== "number" || Number.isNaN(n)) return "—";
  if (n >= 1000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
}

function formatTodayLabel() {
  return new Date().toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function normalizeRepo(item) {
  return {
    full_name: item.full_name,
    name: item.name || item.full_name,
    description: item.description || "A trending open-source repository on GitHub.",
    stars: formatCount(item.stargazers_count),
    forks: formatCount(item.forks_count),
    language: item.language || "",
    url: item.html_url || `https://github.com/${item.full_name}`,
  };
}

export function RepoOfTheDay() {
  const [state, setState] = useState({ status: "loading", repo: null, source: "", dateLabel: "" });
  const [copied, setCopied] = useState(false);

  const loadRepo = useCallback(async (bypassCache = false, signal = undefined) => {
    const today = getTodayKey();
    const dateLabel = formatTodayLabel();
    const dayIndex = getDayOfYear();

    if (!bypassCache) {
      try {
        const raw = window.localStorage.getItem(CACHE_KEY);
        if (raw) {
          const cached = JSON.parse(raw);
          if (cached?.date === today && cached?.repo?.full_name) {
            setState({ status: "ready", repo: cached.repo, source: cached.source || "github", dateLabel });
            return;
          }
        }
      } catch {
        // Ignore storage errors (private browsing, quota, etc.)
      }
    }

    setState((prev) => ({
      ...prev,
      status: prev.repo ? prev.status : "loading",
      dateLabel,
    }));

    try {
      const since = getSinceDate(30);
      const url = `https://api.github.com/search/repositories?q=created:>${since}&sort=stars&order=desc&per_page=10`;
      const res = await fetch(url, {
        headers: { Accept: "application/vnd.github+json" },
        signal,
      });
      if (!res.ok) throw new Error(`GitHub returned ${res.status}`);
      const data = await res.json();
      const items = Array.isArray(data?.items) ? data.items.filter((x) => x && x.full_name && !x.archived) : [];
      if (!items.length) throw new Error("No repositories returned");
      const withDesc = items.filter((x) => x.description);
      const pool = withDesc.length ? withDesc : items;
      const picked = normalizeRepo(pool[dayIndex % pool.length]);

      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify({ date: today, repo: picked, source: "github" }));
      } catch {
        // Ignore storage write errors
      }

      setState({ status: "ready", repo: picked, source: "github", dateLabel });
    } catch (err) {
      if (err?.name === "AbortError") return;
      const fallback = normalizeRepo(FALLBACK_REPOS[dayIndex % FALLBACK_REPOS.length]);
      setState({ status: "ready", repo: fallback, source: "fallback", dateLabel });
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadRepo(false, controller.signal);
    return () => controller.abort();
  }, [loadRepo]);

  async function copyClone() {
    if (!state.repo) return;
    const cmd = `git clone https://github.com/${state.repo.full_name}.git`;
    let ok = false;
    try {
      await navigator.clipboard.writeText(cmd);
      ok = true;
    } catch {
      try {
        const ta = document.createElement("textarea");
        ta.value = cmd;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        ok = document.execCommand("copy");
        ta.remove();
      } catch {
        ok = false;
      }
    }
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  }

  const repo = state.repo;

  return (
    <section className="rotd" aria-labelledby="rotd-heading" style={{ "--pastel": "#9fd0ad", "--stroke": "#6da17e" }}>
      <SketchFrame seed={404} strokeWidth={1.6} roughness={1.8} bowing={1.2} inset={2} variants={2} />
      <span className="rotd-tape" aria-hidden="true" />

      <div className="rotd-top">
        <span className="rotd-badge" id="rotd-heading">
          ★ Repo of the Day
        </span>
        {state.dateLabel ? <span className="rotd-date">{state.dateLabel}</span> : null}
        <span className={`rotd-source${state.source === "fallback" ? " is-fallback" : ""}`}>
          {state.status === "loading"
            ? "Fetching from GitHub…"
            : state.source === "github"
              ? "Live from GitHub"
              : "Featured pick (offline)"}
        </span>
        {state.source === "fallback" ? (
          <button
            type="button"
            className="rotd-retry"
            onClick={() => loadRepo(true)}
            aria-label="Retry fetching Repo of the Day from GitHub"
          >
            ↻ Retry
          </button>
        ) : null}
      </div>

      {state.status === "loading" || !repo ? (
        <div className="rotd-skeleton" aria-busy="true">
          <div className="rotd-skel-line is-title" />
          <div className="rotd-skel-line is-body" />
        </div>
      ) : (
        <div className="rotd-body">
          <div className="rotd-info">
            <p className="rotd-slug">{repo.full_name}</p>
            <h2 className="rotd-name">{repo.name}</h2>
            <p className="rotd-desc">{repo.description}</p>
            <div className="rotd-meta">
              <span className="repo-stars" aria-label={`${repo.stars} stars`}>
                <SketchStar />
                {repo.stars}
              </span>
              {repo.language ? <span className="rotd-chip">{repo.language}</span> : null}
              <span className="rotd-chip">{repo.forks} forks</span>
            </div>
          </div>

          <div className="rotd-actions">
            <a className="blue-btn" href={repo.url} target="_blank" rel="noopener noreferrer">
              <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                <path d="M10 1.5a8.5 8.5 0 00-2.69 16.56c.42.08.58-.18.58-.4v-1.58c-2.37.52-2.87-1-2.87-1-.39-.99-.95-1.25-.95-1.25-.77-.53.06-.52.06-.52.85.06 1.3.88 1.3.88.76 1.3 1.99.92 2.47.7.08-.55.3-.92.54-1.13-1.89-.22-3.88-.95-3.88-4.22 0-.93.33-1.7.88-2.3-.09-.22-.38-1.09.08-2.27 0 0 .72-.23 2.35.88a8.15 8.15 0 014.28 0c1.63-1.11 2.35-.88 2.35-.88.46 1.18.17 2.05.08 2.27.55.6.88 1.37.88 2.3 0 3.28-1.99 4-3.89 4.21.31.27.58.8.58 1.62v2.4c0 .22.16.49.59.4A8.5 8.5 0 0010 1.5z" />
              </svg>
              Open on GitHub
            </a>
            <button type="button" className={`copy-btn${copied ? " is-copied" : ""}`} onClick={copyClone}>
              {copied ? "Copied!" : "Copy clone"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
