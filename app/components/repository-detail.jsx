"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import SiteHeader from "./site-header";
import { useSavedRepos } from "./saved-repos-provider";

function readmeIntroduction(markdown = "") {
  const cleaned = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/^#{1,6}\s+/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*>\s?/gm, "")
    .replace(/[`*_~]/g, "")
    .replace(/\r/g, "");
  return (
    cleaned
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.replace(/\s+/g, " ").trim())
      .find((paragraph) => paragraph.length > 40) || ""
  ).slice(0, 550);
}

function usagePrompt(detail, introduction, tool) {
  const { repository, is_agent_skill: isAgentSkill, skill_paths: skillPaths, structure = [] } = detail;
  const topics = (repository.topics || []).slice(0, 8).join(", ");
  const structurePreview = structure.slice(0, 20).join(", ");

  const contextLines = [
    `Repository: ${repository.full_name}`,
    `URL: ${repository.html_url}`,
    repository.description ? `Description: ${repository.description}` : null,
    repository.language ? `Primary Language: ${repository.language}` : null,
    repository.license ? `License: ${repository.license}` : null,
    topics ? `Topics: ${topics}` : null,
    structurePreview ? `Key Paths: ${structurePreview}` : null,
    !repository.description && introduction ? `Overview: ${introduction}` : null,
  ]
    .filter(Boolean)
    .join("\n");

  if (isAgentSkill) {
    const skillList = skillPaths.map((path) => `- ${path}`).join("\n");
    const installTargets = {
      "Any AI Assistant": "your agent's configured skills directory (or follow the repository's install instructions)",
      Antigravity: ".agent/skills/<skill-name>/",
      "Claude Code": ".claude/skills/<skill-name>/",
      Cursor: ".cursor/skills/<skill-name>/",
    };
    const installPath = installTargets[tool] || installTargets["Any AI Assistant"];

    return `You are an expert AI coding assistant. Help me install, understand, and use this AI agent skill effectively.

## Repository Context
${contextLines}

## Detected Skill Files
${skillList}

## Instructions
1. Inspect the repository README and the listed SKILL.md files before making any changes.
2. Explain what this skill does, when to trigger it, and what inputs, tools, or permissions it requires.
3. Install the complete skill folder (preserving any scripts, references, or assets it depends on) for ${tool} at ${installPath} in this workspace, following any repository-specific setup steps.
4. Verify any required dependencies or environment variables and explain them to me before running setup commands.
5. Give me 2–3 concrete example prompts showing how to use this skill effectively in my workflow.
6. Safety: Do not execute untrusted scripts, expose secrets, or overwrite existing files without asking me first.`;
  }

  return `You are an expert AI coding assistant. Help me understand, set up, and use this GitHub repository effectively.

## Repository Context
${contextLines}

## Instructions
1. Clone or fetch ${repository.html_url} into a separate directory (do not modify my current workspace yet) and inspect its README, license, entry points, and configuration files.
2. Summarize what this project does, its core architecture, and any prerequisites (runtime versions, API keys, environment variables).
3. Explain the safest setup, dependency installation, and test/verification commands, and ask before running them.
4. Show me a minimal, working example of how to run this project or integrate it into my existing codebase.
5. Highlight any limitations, license constraints, or gotchas I should know before adopting it.
6. Safety: Do not change my current project files, expose secrets, or run destructive commands without asking me first.`;
}

function formatNumber(value = 0) {
  return new Intl.NumberFormat("en", {
    notation: value >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(value);
}

function formatDate(value) {
  if (!value) return "Not provided";
  return new Intl.DateTimeFormat("en", {
    dateStyle: "medium",
  }).format(new Date(value));
}

export default function RepositoryDetail({ owner, repo }) {
  const { isSaved, ready, removeRepo, saveRepo, storageError } = useSavedRepos();
  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedTool, setSelectedTool] = useState("Any AI Assistant");
  const [notice, setNotice] = useState("");
  const [actionError, setActionError] = useState("");
  const [promptVisible, setPromptVisible] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadRepository() {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(
          `/api/github/repositories/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`,
          { signal: controller.signal },
        );
        const payload = await response.json();
        if (!response.ok) {
          throw new Error(payload.error || "Repository details could not be loaded.");
        }
        setDetail(payload);
      } catch (loadError) {
        if (loadError.name !== "AbortError") {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Repository details could not be loaded.",
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadRepository();
    return () => controller.abort();
  }, [owner, repo]);

  const introduction = readmeIntroduction(detail?.readme);

  const prompt = useMemo(() => {
    if (!detail) return "";
    return usagePrompt(detail, introduction, selectedTool);
  }, [detail, introduction, selectedTool]);

  const repository = detail?.repository;
  const saved = repository ? isSaved(repository.full_name) : false;
  const purpose =
    repository?.description ||
    introduction ||
    "This repository does not include a short description. Review its README and source files to understand its intended use.";
  const audience = repository
    ? [
        repository.language,
        ...(repository.topics || []).slice(0, 3).map((topic) =>
          topic.replaceAll("-", " "),
        ),
      ].filter(Boolean)
    : [];

  function toggleSaved() {
    if (!repository) return;
    setActionError("");
    try {
      if (saved) {
        removeRepo(repository.full_name);
        setNotice("Removed from Saved Repos.");
      } else {
        saveRepo(repository);
        setNotice("Saved for later.");
      }
    } catch {
      setActionError("Your saved repositories could not be updated in local storage.");
    }
  }

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(prompt);
      setPromptVisible(true);
      setNotice(
        detail.is_agent_skill
          ? `${selectedTool} skill prompt copied.`
          : "Repository prompt copied.",
      );
      setActionError("");
    } catch {
      setPromptVisible(true);
      setNotice("Clipboard access is unavailable. Copy the prompt below.");
    }
  }

  return (
    <main className="app-shell">
      <SiteHeader activeView="" />
      {loading ? (
        <div className="detail-loading" aria-label="Loading repository details">
          <div className="detail-skeleton skeleton" />
          <div className="detail-skeleton skeleton" />
          <div className="detail-skeleton skeleton" />
        </div>
      ) : error ? (
        <section className="detail-error" role="alert">
          <span className="eyebrow">REPOSITORY COULD NOT BE OPENED</span>
          <h1>We could not load this repository.</h1>
          <p>{error}</p>
          <Link className="button button-dark" href="/">Back to discovery</Link>
        </section>
      ) : repository ? (
        <div className="detail-layout">
          <aside className="detail-sidebar">
            <Link className="back-link" href="/">
              <span aria-hidden="true">←</span> Back to discovery
            </Link>
            <section className="detail-info-card">
              <span className="section-label">REPOSITORY INFORMATION</span>
              <div className="detail-owner">
                {repository.owner.avatar_url ? (
                  <img
                    src={repository.owner.avatar_url}
                    alt=""
                    width="38"
                    height="38"
                  />
                ) : (
                  <span className="repo-avatar" aria-hidden="true">
                    {repository.owner.login.slice(0, 1).toUpperCase()}
                  </span>
                )}
                <span>{repository.owner.login}</span>
              </div>
              <dl className="info-list">
                <div><dt>Stars</dt><dd>★ {formatNumber(repository.stargazers_count)}</dd></div>
                <div><dt>Forks</dt><dd>{formatNumber(repository.forks_count)}</dd></div>
                <div><dt>Language</dt><dd>{repository.language || "Not specified"}</dd></div>
                <div><dt>License</dt><dd>{repository.license || "Not specified"}</dd></div>
                <div><dt>Updated</dt><dd>{formatDate(repository.updated_at)}</dd></div>
              </dl>
              {repository.topics.length > 0 && (
                <div className="topic-list detail-topics">
                  {repository.topics.slice(0, 8).map((topic) => (
                    <span className="topic-chip" key={topic}>{topic}</span>
                  ))}
                </div>
              )}
              <a
                className="button button-outline full-width"
                href={repository.html_url}
                target="_blank"
                rel="noreferrer"
              >
                View on GitHub <span aria-hidden="true">↗</span>
              </a>
              <button
                className={saved ? "button button-saved full-width" : "button button-light full-width"}
                onClick={toggleSaved}
                disabled={!ready}
              >
                {saved ? "Remove from Saved Repos" : "Save Repository"}
              </button>
              {actionError && <p className="inline-error" role="alert">{actionError}</p>}
              {storageError && <p className="inline-error" role="alert">{storageError}</p>}
              {notice && <p className="inline-notice" role="status">{notice}</p>}
            </section>
          </aside>

          <article className="detail-content">
            <div className="detail-heading">
              {detail.is_agent_skill && (
                <span className="skill-badge"><span aria-hidden="true">✦</span> AI AGENT SKILL</span>
              )}
              <span className="section-label">GITHUB REPOSITORY</span>
              <h1>{repository.full_name}</h1>
              <p>{repository.description || "No description provided by the repository owner."}</p>
            </div>

            {detail.analysis_warnings.length > 0 && (
              <div className="analysis-warning" role="status">
                {detail.analysis_warnings.join(" ")}
              </div>
            )}

            <section className="detail-section">
              <span className="section-label">REPOSITORY OVERVIEW</span>
              <h2>What Is This Used For?</h2>
              <p className="purpose-copy">{purpose}</p>
              <div className="purpose-grid">
                <div>
                  <span>WHY IT HELPS</span>
                  <p>
                    Start with an existing open-source solution instead of
                    building every part yourself. Review the project
                    documentation and license before adopting it.
                  </p>
                </div>
                <div>
                  <span>WHO BENEFITS</span>
                  <p>
                    {audience.length
                      ? `Developers building with ${audience.join(", ")} can use this project as a starting point.`
                      : "This can help developers evaluating open-source solutions in this area."}
                  </p>
                </div>
              </div>
            </section>

            <section className="smart-use-card">
              <div>
                <span className="section-label">READY WHEN YOU ARE</span>
                <h2>{detail.is_agent_skill ? "Put this skill to work." : "Start with a useful plan."}</h2>
                <p>
                  {detail.is_agent_skill
                    ? "Choose your coding tool. We will prepare an installation prompt using the detected skill files."
                    : "Copy a prompt with the repository URL and safe steps to clone, understand, configure, and use it."}
                </p>
              </div>
              <div className="prompt-controls">
                {detail.is_agent_skill && (
                  <label className="tool-select">
                    <span>AI CODING TOOL</span>
                    <select
                      value={selectedTool}
                      onChange={(event) => {
                        setSelectedTool(event.target.value);
                        setNotice("");
                      }}
                    >
                      <option>Any AI Assistant</option>
                      <option>Antigravity</option>
                      <option>Claude Code</option>
                      <option>Cursor</option>
                    </select>
                  </label>
                )}
                <button className="button button-orange prompt-button" onClick={copyPrompt}>
                  {detail.is_agent_skill ? "Use This Skill" : "Use This Repo"}
                  <span aria-hidden="true">↗</span>
                </button>
              </div>
              {promptVisible && (
                <textarea
                  className="prompt-preview"
                  value={prompt}
                  readOnly
                  aria-label="Generated prompt"
                  onFocus={(event) => event.target.select()}
                />
              )}
            </section>

          </article>
        </div>
      ) : null}
      <footer className="app-footer">
        <Link className="brand footer-brand" href="/">
          <span className="brand-icon" aria-hidden="true">
            <span className="brand-icon-bar" />
            <span className="brand-icon-lines">
              <i />
              <i />
            </span>
          </span>
          <span>GOOD REPO</span>
        </Link>
        <span>OPEN SOURCE, EASIER TO UNDERSTAND.</span>
      </footer>
    </main>
  );
}
