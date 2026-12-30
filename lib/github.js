const GITHUB_API = "https://api.github.com";
export const GITHUB_CACHE_SECONDS = 3600; // 1 hour
const STALE_FALLBACK_SECONDS = 86400; // 24 hours fallback if GitHub rate-limits or errors
const MAX_CACHE_ENTRIES = 500;

export const GITHUB_CACHE_HEADERS = {
  "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=7200",
};

const globalStore = globalThis;
const memoryCache =
  globalStore.__goodRepoGitHubCache ||
  (globalStore.__goodRepoGitHubCache = new Map());
const inFlightRequests =
  globalStore.__goodRepoGitHubInFlight ||
  (globalStore.__goodRepoGitHubInFlight = new Map());

function setCachedEntry(key, data, ttlSeconds) {
  if (memoryCache.size >= MAX_CACHE_ENTRIES && !memoryCache.has(key)) {
    const oldestKey = memoryCache.keys().next().value;
    if (oldestKey !== undefined) memoryCache.delete(oldestKey);
  }
  const now = Date.now();
  memoryCache.set(key, {
    data,
    expiresAt: now + ttlSeconds * 1000,
    staleUntil: now + STALE_FALLBACK_SECONDS * 1000,
  });
}

export class GitHubApiError extends Error {
  constructor(message, status, code, retryAfter = null) {
    super(message);
    this.name = "GitHubApiError";
    this.status = status;
    this.code = code;
    this.retryAfter = retryAfter;
  }
}

async function performGitHubFetch(path, revalidate) {
  const headers = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "GoodRepo",
  };
  if (process.env.GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  }

  const response = await fetch(`${GITHUB_API}${path}`, {
    headers,
    ...(Number.isInteger(revalidate) && revalidate > 0
      ? { next: { revalidate } }
      : { cache: "no-store" }),
  });
  const body = await response.text();
  let payload = null;
  if (body) {
    try {
      payload = JSON.parse(body);
    } catch {
      throw new GitHubApiError(
        "GitHub returned an unreadable response.",
        502,
        "INVALID_RESPONSE",
      );
    }
  }

  if (!response.ok) {
    const upstreamMessage = payload?.message || "";
    const isRateLimited =
      response.status === 429 ||
      (response.status === 403 &&
        (response.headers.get("x-ratelimit-remaining") === "0" ||
          response.headers.has("retry-after") ||
          /rate limit|abuse detection/i.test(upstreamMessage)));
    const retryAfter = response.headers.get("retry-after");
    throw new GitHubApiError(
      upstreamMessage || "GitHub API request failed.",
      isRateLimited ? 429 : response.status,
      isRateLimited ? "RATE_LIMITED" : "UPSTREAM_ERROR",
      retryAfter,
    );
  }

  return payload;
}

export async function fetchGitHubJson(
  path,
  { revalidate = GITHUB_CACHE_SECONDS } = {},
) {
  const useCache = Number.isInteger(revalidate) && revalidate > 0;
  const now = Date.now();
  const cached = useCache ? memoryCache.get(path) : null;

  if (cached && now < cached.expiresAt) {
    return cached.data;
  }

  if (useCache && inFlightRequests.has(path)) {
    return inFlightRequests.get(path);
  }

  const requestPromise = (async () => {
    try {
      const payload = await performGitHubFetch(path, revalidate);
      if (useCache) {
        setCachedEntry(path, payload, revalidate);
      }
      return payload;
    } catch (error) {
      // If GitHub rate-limits or fails temporarily, serve stale cached data if available
      if (cached && Date.now() < cached.staleUntil) {
        return cached.data;
      }
      throw error;
    } finally {
      if (useCache) {
        inFlightRequests.delete(path);
      }
    }
  })();

  if (useCache) {
    inFlightRequests.set(path, requestPromise);
  }

  return requestPromise;
}

export function publicRepository(repository) {
  return {
    id: repository.id,
    name: repository.name,
    full_name: repository.full_name,
    owner: {
      login: repository.owner?.login || "",
      avatar_url: repository.owner?.avatar_url || "",
    },
    html_url: repository.html_url,
    description: repository.description || "",
    stargazers_count: repository.stargazers_count || 0,
    forks_count: repository.forks_count || 0,
    open_issues_count: repository.open_issues_count || 0,
    language: repository.language || "",
    topics: Array.isArray(repository.topics) ? repository.topics : [],
    updated_at: repository.updated_at || "",
    created_at: repository.created_at || "",
    default_branch: repository.default_branch || "main",
    license: repository.license?.spdx_id || "",
    homepage: repository.homepage || "",
  };
}

export function githubErrorResponse(error) {
  if (error instanceof GitHubApiError) {
    const status =
      error.code === "RATE_LIMITED"
        ? 429
        : error.status === 404
          ? 404
          : error.status === 401
            ? 401
            : 502;
    const message =
      error.code === "RATE_LIMITED"
        ? "GitHub temporarily rate-limited requests. Add a server-side GITHUB_TOKEN in .env.local for a higher limit, or wait for the limit to reset."
        : error.status === 404
          ? "The repository could not be found or is private."
          : error.status === 401
            ? "GitHub rejected the configured token. Check GITHUB_TOKEN in .env.local and restart the app."
            : "GitHub could not complete this request. Please try again.";
    const headers = error.retryAfter
      ? { "Retry-After": error.retryAfter }
      : undefined;
    return Response.json({ error: message }, { status, headers });
  }

  console.error("GitHub request failed:", error);
  return Response.json(
    { error: "GitHub is temporarily unavailable. Please try again." },
    { status: 502 },
  );
}

export function githubSearchPath(query, { page = 1, perPage = 30, sort } = {}) {
  const params = new URLSearchParams({
    q: query,
    page: String(page),
    per_page: String(perPage),
  });
  if (sort) {
    params.set("sort", sort);
    params.set("order", "desc");
  }
  return `/search/repositories?${params.toString()}`;
}
