"use client";

import Link from "next/link";

function formattedStars(count = 0) {
  return new Intl.NumberFormat("en", {
    notation: count >= 1000 ? "compact" : "standard",
    maximumFractionDigits: 1,
  }).format(count);
}

function updatedLabel(date) {
  if (!date) return "Updated date unavailable";
  const days = Math.max(
    0,
    Math.floor((Date.now() - new Date(date).getTime()) / 86400000),
  );
  if (days === 0) return "Updated today";
  if (days === 1) return "Updated yesterday";
  if (days < 30) return `Updated ${days} days ago`;
  return `Updated ${new Intl.DateTimeFormat("en", {
    month: "short",
    year: "numeric",
  }).format(new Date(date))}`;
}

export function RepositoryCard({
  repository,
  saved,
  onSave,
  onRemove,
  actionError,
  eyebrow,
  saveDisabled = false,
}) {
  const owner = repository.owner?.login || repository.full_name.split("/")[0];
  const name = repository.name || repository.full_name.split("/").at(-1);
  const detailHref = `/repo/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`;

  return (
    <article className="repository-card">
      <div className="repository-card-head">
        <div className="repo-owner">
          {repository.owner?.avatar_url ? (
            <img src={repository.owner.avatar_url} alt="" width="30" height="30" />
          ) : (
            <span className="repo-avatar" aria-hidden="true">{owner.slice(0, 1).toUpperCase()}</span>
          )}
          <span>{owner}</span>
        </div>
        <button
          className={saved ? "save-button saved" : "save-button"}
          onClick={() => (saved ? onRemove(repository.full_name) : onSave(repository))}
          aria-label={`${saved ? "Remove" : "Save"} ${repository.full_name}`}
          title={saved ? "Remove saved repository" : "Save repository"}
          disabled={saveDisabled}
        >
          <span aria-hidden="true">{saved ? "★" : "☆"}</span>
          {saved ? "Saved" : "Save"}
        </button>
      </div>

      {eyebrow && <span className="repo-eyebrow">{eyebrow}</span>}
      <Link className="repo-title-link" href={detailHref}>
        <h3>{repository.full_name}</h3>
      </Link>
      <p className="repo-description">
        {repository.description || "No description provided by the repository owner."}
      </p>

      <div className="repo-metadata">
        <span className="repo-stars"><b aria-hidden="true">★</b> {formattedStars(repository.stargazers_count)}</span>
        {repository.language && (
          <span className="repo-language">
            <i aria-hidden="true" />
            {repository.language}
          </span>
        )}
        <span className="repo-updated">{updatedLabel(repository.updated_at)}</span>
      </div>

      {repository.topics?.length > 0 && (
        <div className="topic-list" aria-label="Repository topics">
          {repository.topics.slice(0, 4).map((topic) => (
            <span className="topic-chip" key={topic}>{topic}</span>
          ))}
        </div>
      )}

      <div className="repo-card-footer">
        <Link className="details-link" href={detailHref}>
          Repository details <span aria-hidden="true">↗</span>
        </Link>
        <span className="repo-forks">{formattedStars(repository.forks_count)} forks</span>
      </div>
      {actionError && <p className="inline-error" role="alert">{actionError}</p>}
    </article>
  );
}

export function LoadingCards() {
  return (
    <div className="repository-grid" aria-label="Loading repositories">
      {Array.from({ length: 9 }, (_, index) => (
        <div className="repository-card skeleton-card" key={index} aria-hidden="true">
          <span className="skeleton skeleton-owner" />
          <span className="skeleton skeleton-title" />
          <span className="skeleton skeleton-description" />
          <span className="skeleton skeleton-description short" />
          <span className="skeleton skeleton-footer" />
        </div>
      ))}
    </div>
  );
}
