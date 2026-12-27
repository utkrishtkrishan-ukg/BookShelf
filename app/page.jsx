"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ALL_PALETTE,
  CATEGORIES,
  CATEGORY_COUNT,
  TOTAL_COUNT,
  REPO_INDEX,
} from "../data/repos";
import { BoyStoryStrip, CrayonShelf, CrayonTexture, SketchFrame, SketchStar } from "./sketch";
import { RepoOfTheDay } from "./repo-of-the-day";

const PILL_FRAME = { strokeWidth: 1.5, roughness: 2, bowing: 1.4, inset: 2, variants: 3 };
const CARD_FRAME = { strokeWidth: 1.7, roughness: 2.2, bowing: 1.6, inset: 2.5, variants: 3 };
const SEARCH_LIMIT = 9;
const TILTS = [-0.6, 0.45, -0.3, 0.55, -0.5, 0.35];

function matchesQuery(repo, cat, sub, q) {
  if (!q) return true;
  const hay = [repo.name, repo.slug, repo.note, cat.name, sub.name].join(" ").toLowerCase();
  return q.split(/\s+/).every((term) => hay.includes(term));
}

function writeURL(catId, subId, q, push) {
  const params = new URLSearchParams();
  if (catId !== "all") params.set("c", catId);
  if (subId) params.set("s", subId);
  if (q.trim()) params.set("q", q.trim());
  const next = "#!" + params.toString();
  if (window.location.hash !== next) {
    if (push) window.history.pushState(null, "", next);
    else window.history.replaceState(null, "", next);
  }
}

function seedOf(str) {
  let h = 7;
  for (let i = 0; i < str.length; i += 1) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return (h % 7001) + 3;
}

function prefersReduced() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function paletteVars(p) {
  return { "--deep": p.deep, "--stroke": p.stroke, "--pastel": p.pastel, "--tab-ink": p.ink };
}

/* Landing shelf preview: round-robin across subcategories so the three cards
   show the breadth of the shelf, not just the first subcategory. */
function topPicks(cat, n = 3) {
  const out = [];
  let round = 0;
  while (out.length < n) {
    let added = false;
    for (const s of cat.subcategories) {
      if (out.length >= n) break;
      const repo = s.repos[round];
      if (repo) {
        out.push({ repo, sub: s });
        added = true;
      }
    }
    if (!added) break;
    round += 1;
  }
  return out;
}

export default function Page() {
  const [category, setCategory] = useState("all");
  const [sub, setSub] = useState("");
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(SEARCH_LIMIT);
  const [sheetSlug, setSheetSlug] = useState(null);
  const [copied, setCopied] = useState("");
  const [cloneFailed, setCloneFailed] = useState(false);

  const searchRef = useRef(null);
  const closeRef = useRef(null);
  const lastFocusedRef = useRef(null);
  const sheetRef = useRef(null);
  const copyTimer = useRef(null);
  const navRef = useRef(null);

  // Hydrate from URL and respond to Back / Forward
  useEffect(() => {
    const read = () => {
      const params = new URLSearchParams(window.location.hash.replace(/^#!?/, ""));
      const c = params.get("c") || "all";
      const cat = CATEGORIES.find((x) => x.id === c);
      setCategory(cat ? c : "all");
      const s = params.get("s") || "";
      setSub(cat && cat.subcategories.some((x) => x.id === s) ? s : "");
      setQuery(params.get("q") || "");
      setShown(SEARCH_LIMIT);
      setSheetSlug(null);
    };
    read();
    window.addEventListener("popstate", read);
    window.addEventListener("hashchange", read);
    return () => {
      window.removeEventListener("popstate", read);
      window.removeEventListener("hashchange", read);
    };
  }, []);

  // Reset copy feedback whenever the open note changes or closes
  useEffect(() => {
    setCopied("");
    setCloneFailed(false);
    clearTimeout(copyTimer.current);
  }, [sheetSlug]);

  // A new search term starts back at the first page of results
  useEffect(() => {
    setShown(SEARCH_LIMIT);
  }, [query]);

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  function scrollToNav() {
    requestAnimationFrame(() => {
      navRef.current?.scrollIntoView({ behavior: prefersReduced() ? "auto" : "smooth", block: "start" });
    });
  }

  function selectCategory(id) {
    setCategory(id);
    setSub("");
    setQuery("");
    setShown(SEARCH_LIMIT);
    setSheetSlug(null);
    writeURL(id, "", "", true);
    scrollToNav();
  }

  function selectSub(catId, subId) {
    setCategory(catId);
    setSub(subId);
    setQuery("");
    setShown(SEARCH_LIMIT);
    setSheetSlug(null);
    writeURL(catId, subId, "", true);
  }

  function onSearch(value) {
    setQuery(value);
    writeURL(category, sub, value, false);
  }

  function clearSearch() {
    setQuery("");
    writeURL(category, sub, "", true);
    searchRef.current?.focus();
  }

  function openSheet(slug) {
    lastFocusedRef.current = document.activeElement;
    setSheetSlug(slug);
  }

  function closeSheet() {
    setSheetSlug(null);
    requestAnimationFrame(() => {
      if (lastFocusedRef.current && document.contains(lastFocusedRef.current)) {
        lastFocusedRef.current.focus();
      }
    });
  }

  // Sheet keyboard: Escape + Tab focus trap
  useEffect(() => {
    if (!sheetSlug) return;
    closeRef.current?.focus();
    const onKey = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        closeSheet();
        return;
      }
      if (e.key === "Tab" && sheetRef.current) {
        const focusables = sheetRef.current.querySelectorAll("button, a[href]");
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheetSlug]);

  // Global search shortcut: "/" or Ctrl/⌘+K
  useEffect(() => {
    const onKey = (e) => {
      if (sheetSlug) return;
      const typing = /^(INPUT|TEXTAREA)$/.test(document.activeElement?.tagName || "");
      if ((e.key === "/" && !typing) || ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        searchRef.current?.focus();
        searchRef.current?.select();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [sheetSlug]);

  const q = query.trim().toLowerCase();
  // While searching, every shelf is searched and the crayon panel shows the neutral "all" palette.
  const palette = (!q && CATEGORIES.find((c) => c.id === category)) || ALL_PALETTE;
  const activeCat = CATEGORIES.find((c) => c.id === category) || null;
  // Subcategory pills only while browsing a shelf without a search term.
  const browsingCat = !q ? activeCat : null;
  const allTabActive = !!q || category === "all";
  const sheetRepo = sheetSlug ? REPO_INDEX.get(sheetSlug) : null;

  async function copyClone() {
    if (!sheetRepo) return;
    const cmd = `git clone https://github.com/${sheetRepo.slug}.git`;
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
    setCloneFailed(!ok);
    setCopied(ok ? "ok" : "");
    clearTimeout(copyTimer.current);
    if (ok) {
      copyTimer.current = setTimeout(() => setCopied(""), 1800);
    }
  }

  /* What the catalog shows for the current state:
     - landing : each shelf previews topPicks(3) with "See all N →"
     - category: every repo on that shelf (or one subcategory), all cards
     - search  : every match, grouped by shelf, SEARCH_LIMIT at a time */
  const view = useMemo(() => {
    if (q) {
      const matches = [];
      let total = 0;
      CATEGORIES.forEach((cat) => {
        const found = [];
        cat.subcategories.forEach((s) => {
          s.repos.forEach((repo) => {
            if (matchesQuery(repo, cat, s, q)) found.push({ repo, sub: s });
          });
        });
        if (found.length) {
          matches.push({ cat, items: found });
          total += found.length;
        }
      });
      let budget = shown;
      const groups = [];
      for (const m of matches) {
        if (budget <= 0) break;
        const items = m.items.slice(0, budget);
        budget -= items.length;
        groups.push({ cat: m.cat, items, total: m.items.length });
      }
      return { kind: "search", groups, total };
    }
    if (category === "all") {
      return {
        kind: "landing",
        groups: CATEGORIES.map((cat) => ({ cat, items: topPicks(cat, 3), total: CATEGORY_COUNT(cat) })),
        total: TOTAL_COUNT,
      };
    }
    const cat = CATEGORIES.find((c) => c.id === category) || CATEGORIES[0];
    const items = [];
    cat.subcategories.forEach((s) => {
      if (sub && s.id !== sub) return;
      s.repos.forEach((repo) => items.push({ repo, sub: s }));
    });
    return { kind: "category", groups: [{ cat, items, total: items.length }], total: items.length };
  }, [category, sub, q, shown]);

  const shownCount = view.groups.reduce((n, g) => n + g.items.length, 0);
  const remainingCount = view.kind === "search" ? view.total - shownCount : 0;

  return (
    <div className="page" style={paletteVars(palette)}>
      <a className="skip-link" href="#catalog">
        Skip to repositories
      </a>

      {/* HERO — notebook intro on the left, crayon shelf panel on the right */}
      <header className="hero">
        <div className="hero-copy">
          <div className="hero-copy-inner">
            <div className="brand-row">
              <span className="brand-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M4 19.5L19.5 4M14.5 4h5v5" />
                  <path d="M4 4l4 4M4 12l4 4" opacity=".45" />
                </svg>
              </span>
              <span className="brand-title">Repo Shelf</span>
              <span className="brand-note">sample data · design preview</span>
            </div>

            <span className="count-scribble">
              <span className="highlight-swipe">{TOTAL_COUNT} hand-picked repos ✓</span>
            </span>
            <h1 className="big-title">
              Find repos
              <span className="muted-line">worth cloning.</span>
            </h1>
            <svg className="squiggle" viewBox="0 0 300 26" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              <path pathLength="1" d="M5 17Q80 4 150 13T295 9M30 23Q140 14 260 19" />
            </svg>
            <p className="lede">
              Picked by hand and sorted by what you&apos;re building — one plain-English note per repo, stars as the
              only signal.
            </p>

            <div className="search-box">
              <SketchFrame seed={7} strokeWidth={1.6} roughness={1.8} bowing={1.2} inset={2} fill="#121317" fillStyle="solid" variants={3} />
              <svg className="search-icon" width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="8.75" cy="8.75" r="5.75" />
                <path d="M13 13l4.25 4.25" strokeLinecap="round" />
              </svg>
              <label htmlFor="search" className="sr-only">
                Search repositories
              </label>
              <input
                ref={searchRef}
                id="search"
                className="sketch-input"
                type="search"
                placeholder="Search the shelf…"
                autoComplete="off"
                spellCheck={false}
                value={query}
                onChange={(e) => onSearch(e.target.value)}
              />
              <kbd className="kbd-hint" aria-hidden="true">
                /
              </kbd>
            </div>

            <div className="stamp-row">
              <span className="stamp">Hand-picked · no junk repos</span>
            </div>
          </div>
        </div>

        <div className="hero-art" aria-hidden="true">
          <CrayonTexture />
          <CrayonShelf />
          <span className="doodle doodle-a">✦</span>
          <span className="doodle doodle-b">{"</>"}</span>
          <span className="doodle doodle-c">{"{ }"}</span>
        </div>
      </header>

      {/* BLENDED CATALOG — left category sidebar + main card catalog */}
      <div className="notebook-sheet">
        <div className="shelf-layout">
          <aside className="catalog-sidebar" ref={navRef} aria-label="Repository catalog">
            <p className="sidebar-label">Catalog</p>
            <nav className="tabs" aria-label="Categories">
              <button
                type="button"
                className={`tab${allTabActive ? " is-active" : ""}`}
                style={{ "--tab-pastel": ALL_PALETTE.pastel, "--tab-ink": ALL_PALETTE.ink }}
                aria-current={allTabActive ? "true" : undefined}
                onClick={() => selectCategory("all")}
              >
                <span className="tab-label">
                  All repos
                  {allTabActive ? (
                    <span className="tab-check" aria-hidden="true">
                      {" "}✓
                    </span>
                  ) : null}
                </span>
                <span className="tab-count">{TOTAL_COUNT}</span>
              </button>

              {CATEGORIES.map((cat) => {
                const on = !q && category === cat.id;
                return (
                  <button
                    type="button"
                    key={cat.id}
                    className={`tab${on ? " is-active" : ""}`}
                    style={{
                      "--tab-pastel": cat.pastel,
                      "--tab-ink": cat.ink,
                    }}
                    aria-current={on ? "true" : undefined}
                    onClick={() => selectCategory(cat.id)}
                  >
                    <span className="tab-label">
                      {cat.name}
                      {on ? (
                        <span className="tab-check" aria-hidden="true">
                          {" "}✓
                        </span>
                      ) : null}
                    </span>
                    <span className="tab-count">{CATEGORY_COUNT(cat)}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* CARD CATALOG */}
          <main className="catalog" id="catalog" tabIndex={-1}>
            {view.kind === "landing" ? <RepoOfTheDay /> : null}

            {browsingCat ? (
              <div className="sub-list" aria-label="Filter by subcategory">
                <button
                  type="button"
                  className={`pill${sub === "" ? " is-active" : ""}`}
                  style={{ "--tilt": "-0.5deg" }}
                  aria-current={sub === "" ? "true" : undefined}
                  onClick={() => selectSub(browsingCat.id, "")}
                >
                  <SketchFrame seed={211} {...PILL_FRAME} />
                  <span>All</span>
                  <span className="pill-count">{CATEGORY_COUNT(browsingCat)}</span>
                </button>
                {browsingCat.subcategories.map((s, i) => {
                  const on = sub === s.id;
                  return (
                    <button
                      type="button"
                      key={s.id}
                      className={`pill${on ? " is-active" : ""}`}
                      style={{ "--tilt": `${i % 2 === 0 ? "0.5deg" : "-0.4deg"}` }}
                      aria-current={on ? "true" : undefined}
                      onClick={() => selectSub(browsingCat.id, s.id)}
                    >
                      <SketchFrame seed={223 + i * 17} {...PILL_FRAME} />
                      <span>{s.name}</span>
                      <span className="pill-count">{s.repos.length}</span>
                    </button>
                  );
                })}
              </div>
            ) : q ? (
              <p className="nav-note">searching every shelf ✓</p>
            ) : null}

            {view.kind === "landing" ? <p className="pull-hint">Pull one off the shelf ↓</p> : null}
        {view.kind === "search" ? (
          <div className="catalog-head">
            <h2 className="catalog-title">Search results</h2>
            <span className="catalog-count">
              {view.total} {view.total === 1 ? "repo" : "repos"} for “{query.trim()}”
            </span>
          </div>
        ) : null}

        {view.total === 0 ? (
          <div className="empty">
            <h2>Nothing on the shelf for “{query.trim()}”</h2>
            <p>Try a shorter word, or clear the search and browse a shelf.</p>
            <button type="button" className="sketch-btn" onClick={clearSearch}>
              Clear search
            </button>
          </div>
        ) : (
          <>
            <div className="shelves">
              {view.groups.map(({ cat, items, total }) => (
                <section className="shelf" key={cat.id} style={paletteVars(cat)} aria-labelledby={`shelf-title-${cat.id}`}>
                  <div className="shelf-head">
                    <h2 id={`shelf-title-${cat.id}`}>{cat.name}</h2>
                    <span className="shelf-count">
                      {total}{" "}
                      {view.kind === "search"
                        ? total === 1
                          ? "match"
                          : "matches"
                        : total === 1
                          ? "repo"
                          : "repos"}
                    </span>
                    {view.kind === "landing" ? (
                      <button
                        type="button"
                        className="see-all"
                        onClick={() => selectCategory(cat.id)}
                        aria-label={`See all ${total} ${cat.name} repositories`}
                      >
                        See all {total} <span aria-hidden="true">→</span>
                      </button>
                    ) : null}
                  </div>
                  {view.kind === "category" && !sub ? <p className="shelf-blurb">{cat.blurb}</p> : null}

                  <div className="card-grid">
                    {items.map(({ repo }) => {
                      const seed = seedOf(repo.slug);
                      return (
                        <button
                          type="button"
                          key={repo.slug}
                          className="repo-card"
                          style={{ "--tilt": `${TILTS[seed % TILTS.length]}deg` }}
                          aria-haspopup="dialog"
                          onClick={() => openSheet(repo.slug)}
                        >
                          <SketchFrame seed={seed} {...CARD_FRAME} />
                          <span className="card-tape" aria-hidden="true" />
                          <span className="card-body">
                            <span className="repo-name">{repo.name}</span>
                            <span className="repo-note">{repo.note}</span>
                          </span>
                          <span className="card-foot">
                            <span className="repo-stars" aria-label={`${repo.stars} stars`}>
                              <SketchStar />
                              {repo.stars}
                            </span>
                            <span className="open-note" aria-hidden="true">
                              open note →
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>

            {view.kind === "search" && remainingCount > 0 ? (
              <div className="more-row">
                <button type="button" className="sketch-btn" onClick={() => setShown((n) => n + SEARCH_LIMIT)}>
                  Show {Math.min(SEARCH_LIMIT, remainingCount)} more
                  <span className="more-left">({remainingCount} left)</span>
                </button>
              </div>
            ) : null}
          </>
        )}

        <details className="why">
          <summary>Why these picks</summary>
          <p>
            Every entry answers one job in plain language. Stars are shown as a quick popularity signal only — no
            commit dates, licenses, or language badges to wade through. All repositories, descriptions and star counts
            here are sample content for design review, not live GitHub data.
          </p>
        </details>
        <BoyStoryStrip />
        <p className="footnote">Repo Shelf · Design prototype · drawn by hand, built with Next.js, Rough.js &amp; Tailwind</p>
          </main>
        </div>
      </div>

      {sheetRepo ? (
        <>
          <div className="note-backdrop" onClick={closeSheet} aria-hidden="true" />
          <aside
            ref={sheetRef}
            className="note-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="note-title"
            style={{
              "--pastel": sheetRepo.category.pastel,
              "--tab-ink": sheetRepo.category.ink,
            }}
          >
            <SketchFrame variants={1} seed={73} strokeWidth={2} roughness={2.2} bowing={1.5} inset={3} />
            <span className="tape" aria-hidden="true" />
            <button ref={closeRef} type="button" className="note-close" onClick={closeSheet} aria-label="Close details">
              <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <path d="M4.5 4.5l11 11M15.5 4.5l-11 11" strokeLinecap="round" />
              </svg>
            </button>

            <div className="note-scroll">
              <span className="note-badge">{sheetRepo.category.name}</span>
              <p className="note-slug">{sheetRepo.slug}</p>
              <h2 className="note-title" id="note-title">
                {sheetRepo.name}
              </h2>
              <p className="note-desc">{sheetRepo.note}</p>

              <div className="note-facts">
                <span>
                  {sheetRepo.category.name} / {sheetRepo.subcategory.name}
                </span>
                <span className="repo-stars" aria-label={`${sheetRepo.stars} stars`}>
                  <SketchStar />
                  {sheetRepo.stars}
                </span>
              </div>

              <p className="note-about">
                <strong className="note-about-label">Use it for:</strong> {sheetRepo.use}
              </p>

              <div className="note-actions">
                <a
                  className="blue-btn"
                  href={`https://github.com/${sheetRepo.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                    <path d="M10 1.5a8.5 8.5 0 00-2.69 16.56c.42.08.58-.18.58-.4v-1.58c-2.37.52-2.87-1-2.87-1-.39-.99-.95-1.25-.95-1.25-.77-.53.06-.52.06-.52.85.06 1.3.88 1.3.88.76 1.3 1.99.92 2.47.7.08-.55.3-.92.54-1.13-1.89-.22-3.88-.95-3.88-4.22 0-.93.33-1.7.88-2.3-.09-.22-.38-1.09.08-2.27 0 0 .72-.23 2.35.88a8.15 8.15 0 014.28 0c1.63-1.11 2.35-.88 2.35-.88.46 1.18.17 2.05.08 2.27.55.6.88 1.37.88 2.3 0 3.28-1.99 4-3.89 4.21.31.27.58.8.58 1.62v2.4c0 .22.16.49.59.4A8.5 8.5 0 0010 1.5z" />
                  </svg>
                  Open on GitHub
                </a>
                <button
                  type="button"
                  className={`copy-btn${copied === "ok" ? " is-copied" : ""}`}
                  onClick={copyClone}
                >
                  {copied === "ok" ? (
                    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M3.5 10.5l4.2 4.2L16.5 5.5" />
                    </svg>
                  ) : (
                    <svg width="15" height="15" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <rect x="7" y="6" width="10" height="11" rx="2" />
                      <path d="M13 6V5a2 2 0 00-2-2H5a2 2 0 00-2 2v7a2 2 0 002 2h1" />
                    </svg>
                  )}
                  {copied === "ok" ? "Copied!" : "Copy clone"}
                </button>
              </div>

              {cloneFailed ? (
                <p className="clone-fallback" role="status">
                  Clipboard blocked. Copy this command manually:{" "}
                  <code>git clone https://github.com/{sheetRepo.slug}.git</code>
                </p>
              ) : null}
              <span className="sr-only" role="status" aria-live="polite">
                {copied === "ok" ? "Clone command copied to clipboard." : ""}
              </span>
            </div>
          </aside>
        </>
      ) : null}
    </div>
  );
}
