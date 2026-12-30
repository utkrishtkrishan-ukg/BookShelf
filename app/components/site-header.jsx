"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useSavedRepos } from "./saved-repos-provider";

const VIEWS = [
  { id: "discover", label: "Discover" },
  { id: "trending", label: "Trending" },
  { id: "saved", label: "Saved Repos" },
];

export function githubRepoFromText(value) {
  try {
    const url = new URL(value.trim());
    if (
      !["http:", "https:"].includes(url.protocol) ||
      !["github.com", "www.github.com"].includes(url.hostname.toLowerCase())
    ) {
      return null;
    }
    const [owner, repo] = url.pathname.split("/").filter(Boolean);
    if (!owner || !repo) return null;
    const name = repo.replace(/\.git$/i, "");
    if (!/^[A-Za-z0-9_.-]+$/.test(owner) || !/^[A-Za-z0-9_.-]+$/.test(name)) {
      return null;
    }
    return { owner, repo: name };
  } catch {
    return null;
  }
}

export default function SiteHeader({
  activeView,
  searchValue = "",
  onSearchChange,
  onSearchSubmit,
  onSearchPaste,
  onViewChange,
}) {
  const router = useRouter();
  const { savedRepos } = useSavedRepos();
  const [value, setValue] = useState(searchValue);

  useEffect(() => setValue(searchValue), [searchValue]);

  function submit(event) {
    event.preventDefault();
    const repository = githubRepoFromText(value);
    if (repository) {
      router.push(
        `/repo/${encodeURIComponent(repository.owner)}/${encodeURIComponent(repository.repo)}`,
      );
      return;
    }
    if (onSearchSubmit) {
      onSearchSubmit(value);
    } else {
      const params = new URLSearchParams();
      if (value.trim()) params.set("q", value.trim());
      router.push(`/?${params.toString()}`);
    }
  }

  function paste(event) {
    const pasted = event.clipboardData.getData("text").trim();
    const repository = githubRepoFromText(pasted);
    if (repository) {
      event.preventDefault();
      router.push(
        `/repo/${encodeURIComponent(repository.owner)}/${encodeURIComponent(repository.repo)}`,
      );
      return;
    }
    onSearchPaste?.(event);
  }

  return (
    <header className="app-header">
      <div className="app-header-inner">
        <Link className="brand" href="/" aria-label="Good Repo home">
          <span className="brand-icon" aria-hidden="true">
            <span className="brand-icon-bar" />
            <span className="brand-icon-lines">
              <i />
              <i />
            </span>
          </span>
          <span>GOOD REPO</span>
        </Link>

        <form className="global-search" role="search" onSubmit={submit}>
          <span className="search-icon" aria-hidden="true">
            ⌕
          </span>
          <input
            value={value}
            onChange={(event) => {
              const next = event.target.value;
              setValue(next);
              onSearchChange?.(next);
            }}
            onPaste={paste}
            placeholder="SEARCH REPOSITORIES OR PASTE A URL"
            aria-label="Search GitHub repositories"
          />
          <kbd>/</kbd>
        </form>

        <nav className="primary-nav" aria-label="Main navigation">
          {VIEWS.map((view) => {
            const isActive = activeView === view.id;
            const variantClass =
              view.id === "trending"
                ? "nav-btn-green"
                : view.id === "saved"
                  ? "nav-btn-gold"
                  : "nav-btn-white";
            const className = isActive
              ? `nav-link active ${variantClass}`
              : `nav-link ${variantClass}`;

            return onViewChange ? (
              <button
                className={className}
                key={view.id}
                onClick={() => onViewChange(view.id)}
                aria-current={isActive ? "page" : undefined}
              >
                {view.label}
                {view.id === "saved" && savedRepos.length > 0 && (
                  <span className="nav-count">{savedRepos.length}</span>
                )}
              </button>
            ) : (
              <Link
                className={className}
                href={view.id === "discover" ? "/" : `/?view=${view.id}`}
                key={view.id}
                aria-current={isActive ? "page" : undefined}
              >
                {view.label}
                {view.id === "saved" && savedRepos.length > 0 && (
                  <span className="nav-count">{savedRepos.length}</span>
                )}
              </Link>
            );
          })}
          <a
            className="nav-link nav-btn-dark"
            href="https://github.com/explore"
            target="_blank"
            rel="noreferrer"
          >
            OPEN SOURCE
          </a>
        </nav>
      </div>
    </header>
  );
}
