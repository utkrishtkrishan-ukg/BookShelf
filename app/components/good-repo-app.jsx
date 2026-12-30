"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CATEGORIES } from "../../data/repos";
import SiteHeader, { githubRepoFromText } from "./site-header";
import { LoadingCards, RepositoryCard } from "./repository-card";
import { useSavedRepos } from "./saved-repos-provider";

const VALID_VIEWS = ["discover", "trending", "saved"];

function readPageState() {
  const params = new URLSearchParams(window.location.search);
  const requestedView = params.get("view");
  return {
    view: VALID_VIEWS.includes(requestedView) ? requestedView : "discover",
    category: CATEGORIES.some((item) => item.id === params.get("category"))
      ? params.get("category")
      : "all",
    query: params.get("q") || "",
    page: Math.min(
      20,
      Math.max(1, Number.parseInt(params.get("page") || "1", 10) || 1),
    ),
  };
}

function updatePageUrl({ view, category, query, page }) {
  const url = new URL(window.location.href);
  if (view === "discover") url.searchParams.delete("view");
  else url.searchParams.set("view", view);
  if (category === "all") url.searchParams.delete("category");
  else url.searchParams.set("category", category);
  if (query.trim()) url.searchParams.set("q", query.trim());
  else url.searchParams.delete("q");
  if (page > 1) url.searchParams.set("page", String(page));
  else url.searchParams.delete("page");
  window.history.replaceState(null, "", url);
}

async function fetchPayload(url, signal) {
  const response = await fetch(url, { signal });
  const payload = await response.json();
  if (!response.ok) {
    throw new Error(payload.error || "The request could not be completed.");
  }
  return payload;
}

function TrendingCard({ repository, saved, onSave, onRemove, actionError, saveDisabled }) {
  return (
    <RepositoryCard
      repository={repository}
      saved={saved}
      onSave={onSave}
      onRemove={onRemove}
      actionError={actionError}
      saveDisabled={saveDisabled}
      eyebrow={repository.trend_label}
    />
  );
}

const ART_TILES = [
  { label: "01", kind: "slash" },
  { label: "02", kind: "slash" },
  { label: "03", kind: "dot-red" },
  { label: "04", kind: "slash" },
  { label: "05", kind: "slash" },
  { label: "06", kind: "plain" },
  { label: "07", kind: "plain" },
  { label: "08", kind: "gold" },
  { label: "09", kind: "plain" },
  { label: "10", kind: "plain" },
  { label: "11", kind: "plain" },
  { label: "12", kind: "plain" },
  { label: "13", kind: "plain" },
  { label: "14", kind: "blue" },
  { label: "15", kind: "plain" },
  { label: "16", kind: "plain" },
  { label: "17", kind: "plain" },
  { label: "18", kind: "plain" },
  { label: "19", kind: "plain" },
  { label: "20", kind: "plain" },
  { label: "21", kind: "plain" },
  { label: "22", kind: "gold" },
  { label: "23", kind: "plain" },
  { label: "24", kind: "plain" },
  { label: "25", kind: "plain" },
  { label: "26", kind: "black" },
  { label: "27", kind: "plain" },
  { label: "28", kind: "plain" },
  { label: "29", kind: "blue" },
  { label: "30", kind: "plain" },
  { label: "", kind: "dashed" },
  { label: "", kind: "dashed" },
  { label: "", kind: "dashed" },
  { label: "", kind: "dashed" },
  { label: "", kind: "dashed" },
];

export default function GoodRepoApp() {
  const router = useRouter();
  const { savedRepos, ready, storageError, saveRepo, removeRepo, isSaved } =
    useSavedRepos();
  const [view, setView] = useState("discover");
  const [category, setCategory] = useState("all");
  const [searchInput, setSearchInput] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [initialized, setInitialized] = useState(false);
  const [searchResult, setSearchResult] = useState(null);
  const [searchLoading, setSearchLoading] = useState(true);
  const [searchError, setSearchError] = useState("");
  const [trendingRepos, setTrendingRepos] = useState([]);
  const [trendingLoading, setTrendingLoading] = useState(false);
  const [trendingError, setTrendingError] = useState("");
  const [refreshTrending, setRefreshTrending] = useState(0);
  const [retrySearch, setRetrySearch] = useState(0);
  const [notice, setNotice] = useState("");
  const [actionErrors, setActionErrors] = useState({});

  useEffect(() => {
    const state = readPageState();
    setView(state.view);
    setCategory(state.category);
    setSearchInput(state.query);
    setQuery(state.query);
    setPage(state.page);
    setInitialized(true);
  }, []);

  useEffect(() => {
    if (!initialized || searchInput.trim() === query.trim()) return undefined;
    const timer = window.setTimeout(() => {
      setQuery(searchInput.trim());
      setPage(1);
      setView("discover");
    }, 350);
    return () => window.clearTimeout(timer);
  }, [initialized, query, searchInput]);

  useEffect(() => {
    if (!initialized) return;
    updatePageUrl({ view, category, query, page });
  }, [category, initialized, page, query, view]);

  useEffect(() => {
    if (view !== "discover") return undefined;
    const controller = new AbortController();
    const params = new URLSearchParams({
      q: query,
      category,
      page: String(page),
    });
    setSearchLoading(true);
    setSearchError("");
    fetchPayload(`/api/github/search?${params}`, controller.signal)
      .then(setSearchResult)
      .catch((error) => {
        if (error.name !== "AbortError") {
          setSearchError(
            error instanceof Error
              ? error.message
              : "Repository search could not be completed.",
          );
          setSearchResult(null);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setSearchLoading(false);
      });
    return () => controller.abort();
  }, [category, page, query, retrySearch, view]);

  useEffect(() => {
    if (view !== "trending") return undefined;
    const controller = new AbortController();
    setTrendingLoading(true);
    setTrendingError("");
    fetchPayload(
      `/api/github/trending?refresh=${refreshTrending}`,
      controller.signal,
    )
      .then((payload) => setTrendingRepos(payload.items || []))
      .catch((error) => {
        if (error.name !== "AbortError") {
          setTrendingError(
            error instanceof Error
              ? error.message
              : "Trending repositories could not be loaded.",
          );
          setTrendingRepos([]);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) setTrendingLoading(false);
      });
    return () => controller.abort();
  }, [refreshTrending, view]);

  const heading = useMemo(() => {
    if (view === "trending") return "Trending repositories";
    if (view === "saved") return "Saved Repos";
    return query ? `Search results for “${query}”` : "By what it builds";
  }, [query, view]);

  function changeView(nextView) {
    setView(nextView);
    setNotice("");
    if (nextView === "discover") setPage(1);
  }

  function changeSearch(value) {
    const pastedRepository = githubRepoFromText(value);
    setSearchInput(value);
    setView("discover");
    setPage(1);
    if (pastedRepository) {
      router.push(
        `/repo/${encodeURIComponent(pastedRepository.owner)}/${encodeURIComponent(pastedRepository.repo)}`,
      );
    }
  }

  function submitSearch(value) {
    const pastedRepository = githubRepoFromText(value);
    if (pastedRepository) {
      router.push(
        `/repo/${encodeURIComponent(pastedRepository.owner)}/${encodeURIComponent(pastedRepository.repo)}`,
      );
      return;
    }
    setSearchInput(value);
    setQuery(value.trim());
    setPage(1);
    setView("discover");
  }

  function changeCategory(nextCategory) {
    setCategory(nextCategory);
    setPage(1);
    setView("discover");
    if (typeof window !== "undefined" && window.scrollY > 360) {
      document
        .getElementById("discover-results")
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  function toggleSaved(repository) {
    setActionErrors((current) => ({ ...current, [repository.full_name]: "" }));
    try {
      if (isSaved(repository.full_name)) {
        removeRepo(repository.full_name);
        setNotice(`${repository.full_name} removed from Saved Repos.`);
      } else {
        saveRepo(repository);
        setNotice(`${repository.full_name} added to Saved Repos.`);
      }
    } catch {
      setActionErrors((current) => ({
        ...current,
        [repository.full_name]:
          "This repository could not be saved in local storage.",
      }));
    }
  }

  function removeSaved(fullName) {
    setActionErrors((current) => ({ ...current, [fullName]: "" }));
    try {
      removeRepo(fullName);
      setNotice(`${fullName} removed from Saved Repos.`);
    } catch {
      setActionErrors((current) => ({
        ...current,
        [fullName]: "This repository could not be removed from local storage.",
      }));
    }
  }

  const discoverDescription = query
    ? "Searches GitHub repositories by name, description, README, and category."
    : "Live from GitHub. Narrow by category, inspect the README, and save the ones worth building with.";

  return (
    <div className="page-wrapper">
      <div className="sticky-chrome">
        <SiteHeader
          activeView={view}
          searchValue={searchInput}
          onSearchChange={changeSearch}
          onSearchSubmit={submitSearch}
          onViewChange={changeView}
        />

        <nav className="category-strip" aria-label="Repository categories">
          <div className="category-strip-inner">
            <button
              className={
                view === "discover" && category === "all"
                  ? "strip-tab active"
                  : "strip-tab"
              }
              onClick={() => changeCategory("all")}
            >
              ALL REPOS
            </button>
            {CATEGORIES.map((item) => (
              <button
                className={
                  view === "discover" && category === item.id
                    ? "strip-tab active"
                    : "strip-tab"
                }
                key={item.id}
                onClick={() => changeCategory(item.id)}
              >
                {item.name.toUpperCase()}
              </button>
            ))}
          </div>
        </nav>
      </div>

      <main className="app-shell">
        <section className="hero-panel">
          <div className="hero-copy">
            <span className="hero-eyebrow">
              <i /> FREE, NO ACCOUNT
            </span>
            <h1>
              Find a good repo.
              <br />
              Build something great.
            </h1>
            <p>
              Most developers miss great open-source tools because they never
              found them in time. Search live across GitHub, inspect what a
              project actually does, and keep the ones worth building with.
            </p>
            <div className="hero-highlights">
              <span>
                <b>01</b> Live GitHub search
              </span>
              <span>
                <b>02</b> Useful repo context
              </span>
              <span>
                <b>03</b> Skills ready to use
              </span>
            </div>
          </div>

          <div className="hero-art" aria-hidden="true">
            <div className="hero-art-top">
              <span className="hero-art-brand">
                <i /> GOOD REPO
              </span>
              <span className="hero-art-tag">OPEN CALLS</span>
            </div>

            <div className="hero-calendar-grid">
              <div className="hero-cal-days">
                <span>M</span>
                <span>T</span>
                <span>W</span>
                <span>T</span>
                <span>F</span>
                <span>S</span>
                <span>S</span>
              </div>
              <div className="hero-cal-cells">
                {ART_TILES.map((tile, index) => (
                  <span className={`cal-cell cal-${tile.kind}`} key={index}>
                    {tile.label}
                  </span>
                ))}
              </div>
              <div className="hero-stamp">
                <span className="hero-stamp-label">STATUS</span>
                <strong>OPEN NOW</strong>
                <span className="hero-stamp-dots">
                  <i className="dot-red" />
                  <i className="dot-gold" />
                  <i className="dot-blue" />
                </span>
              </div>
            </div>

            <div className="hero-tape hero-tape-gold">
              <div className="hero-tape-track">
                <span className="hero-tape-item">
                  BUILD ■ APPLY ■ SHIP ■ WIN ■ BUILD ■ SHIP ■ STAR ■ FORK ■&nbsp;
                </span>
                <span className="hero-tape-item" aria-hidden="true">
                  BUILD ■ APPLY ■ SHIP ■ WIN ■ BUILD ■ SHIP ■ STAR ■ FORK ■&nbsp;
                </span>
              </div>
            </div>
            <div className="hero-tape hero-tape-black">
              <div className="hero-tape-track">
                <span className="hero-tape-item">
                  CLONE ■ BUILD ■ PITCH ■ SHIP ■ EXPLORE ■ FORK ■ APPLY ■ WIN ■&nbsp;
                </span>
                <span className="hero-tape-item" aria-hidden="true">
                  CLONE ■ BUILD ■ PITCH ■ SHIP ■ EXPLORE ■ FORK ■ APPLY ■ WIN ■&nbsp;
                </span>
              </div>
            </div>
          </div>
        </section>

        <section className="promo-strip" aria-label="Tip">
          <div className="promo-strip-copy">
            <strong>Paste any GitHub URL into search above.</strong>
            <span>We jump straight to the repo breakdown and setup prompt.</span>
          </div>
          <button
            className="button button-white-brutal"
            onClick={() => changeView("trending")}
          >
            SEE TRENDING
          </button>
        </section>

        <div className="content-layout" id="discover-results" data-view={view}>
          <section className="results-panel" data-view={view} aria-live="polite">
            <div className="results-topline">
              <div>
                <span className="eyebrow-small">
                  {view === "saved"
                    ? "YOUR COLLECTION"
                    : view === "trending"
                      ? "LIVE FROM GITHUB"
                      : category === "all"
                        ? "ACROSS GITHUB"
                        : `CATEGORY / ${CATEGORIES.find((item) => item.id === category)?.name.toUpperCase()}`}
                </span>
                <h2>{heading}</h2>
              </div>
              {view === "trending" && (
                <button
                  className="button button-outline refresh-button"
                  onClick={() => setRefreshTrending((value) => value + 1)}
                  disabled={trendingLoading}
                >
                  {trendingLoading ? "REFRESHING…" : "REFRESH TRENDS"}
                  <span aria-hidden="true">↻</span>
                </button>
              )}
            </div>

            <p className="results-description">
              {view === "discover"
                ? discoverDescription
                : view === "trending"
                  ? "Recently created, actively updated, and popular projects discovered through GitHub search."
                  : "Repositories you saved in this browser are ready whenever you are."}
            </p>

            {storageError && (
              <p className="status-error" role="alert">
                {storageError}
              </p>
            )}
            {notice && (
              <p className="status-notice" role="status">
                {notice}
              </p>
            )}

            {view === "discover" && searchLoading ? (
              <LoadingCards />
            ) : view === "discover" && searchError ? (
              <div className="state-card error-state" role="alert">
                <span className="state-icon">!</span>
                <h3>Search could not be completed</h3>
                <p>{searchError}</p>
                <button
                  className="button button-dark"
                  onClick={() => setRetrySearch((value) => value + 1)}
                >
                  TRY AGAIN
                </button>
              </div>
            ) : view === "discover" && searchResult?.items?.length ? (
              <>
                <div className="results-countline">
                  <span>
                    {searchResult.total_count.toLocaleString("en")} REPOSITORIES
                    FOUND
                  </span>
                  <span>
                    PAGE {searchResult.page} OF {searchResult.max_pages || 1}
                  </span>
                </div>
                <div className="repository-grid">
                  {searchResult.items.map((repository) => (
                    <RepositoryCard
                      key={repository.id}
                      repository={repository}
                      saved={isSaved(repository.full_name)}
                      onSave={toggleSaved}
                      onRemove={removeSaved}
                      actionError={actionErrors[repository.full_name]}
                      saveDisabled={!ready}
                    />
                  ))}
                </div>
                <div className="pagination">
                  <button
                    className="button button-outline"
                    disabled={!searchResult.has_previous_page || searchLoading}
                    onClick={() => setPage((current) => Math.max(1, current - 1))}
                  >
                    <span aria-hidden="true">←</span> PREVIOUS
                  </button>
                  <span>
                    PAGE {searchResult.page} OF {searchResult.max_pages || 1}
                  </span>
                  <button
                    className="button button-dark"
                    disabled={!searchResult.has_next_page || searchLoading}
                    onClick={() => setPage((current) => current + 1)}
                  >
                    NEXT <span aria-hidden="true">→</span>
                  </button>
                </div>
              </>
            ) : view === "discover" ? (
              <div className="state-card empty-state">
                <span className="state-icon">⌕</span>
                <h3>No repositories found</h3>
                <p>
                  Try a shorter name, a different keyword, or another category.
                </p>
              </div>
            ) : null}

            {view === "trending" && trendingLoading ? (
              <LoadingCards />
            ) : view === "trending" && trendingError ? (
              <div className="state-card error-state" role="alert">
                <span className="state-icon">!</span>
                <h3>Trending projects are unavailable</h3>
                <p>{trendingError}</p>
                <button
                  className="button button-dark"
                  onClick={() => setRefreshTrending((value) => value + 1)}
                >
                  TRY AGAIN
                </button>
              </div>
            ) : view === "trending" && trendingRepos.length ? (
              <div className="repository-grid">
                {trendingRepos.map((repository) => (
                  <TrendingCard
                    key={repository.id}
                    repository={repository}
                    saved={isSaved(repository.full_name)}
                    onSave={toggleSaved}
                    onRemove={removeSaved}
                    actionError={actionErrors[repository.full_name]}
                    saveDisabled={!ready}
                  />
                ))}
              </div>
            ) : view === "trending" ? (
              <div className="state-card empty-state">
                <h3>No trending repositories matched</h3>
                <p>Try refreshing later as GitHub projects continue to change.</p>
              </div>
            ) : null}

            {view === "saved" && !ready ? (
              <LoadingCards />
            ) : view === "saved" && savedRepos.length ? (
              <div className="repository-grid">
                {savedRepos.map((repository) => (
                  <RepositoryCard
                    key={repository.full_name}
                    repository={repository}
                    saved
                    onSave={toggleSaved}
                    onRemove={removeSaved}
                    actionError={actionErrors[repository.full_name]}
                  />
                ))}
              </div>
            ) : view === "saved" ? (
              <div className="state-card empty-state">
                <span className="state-icon">☆</span>
                <h3>No saved repositories yet</h3>
                <p>
                  Save a repository from search or its detail page to keep it
                  here.
                </p>
                <button
                  className="button button-dark"
                  onClick={() => changeView("discover")}
                >
                  DISCOVER REPOSITORIES <span aria-hidden="true">→</span>
                </button>
              </div>
            ) : null}
          </section>
        </div>

        <footer className="app-footer">
          <a className="brand footer-brand" href="/">
            <span className="brand-icon" aria-hidden="true">
              <span className="brand-icon-bar" />
              <span className="brand-icon-lines">
                <i />
                <i />
              </span>
            </span>
            <span>GOOD REPO</span>
          </a>
          <p>Open-source discovery for people who build.</p>
          <span>DATA PROVIDED BY GITHUB</span>
        </footer>
      </main>
    </div>
  );
}
