import {
  fetchGitHubJson,
  GITHUB_CACHE_HEADERS,
  GITHUB_CACHE_SECONDS,
  githubErrorResponse,
  githubSearchPath,
  publicRepository,
} from "../../../../lib/github";

const CATEGORY_QUERIES = {
  frontend: "topic:frontend",
  backend: "topic:backend",
  devops: "topic:devops",
  testing: "topic:testing",
  tooling: "topic:cli",
  ai: "topic:machine-learning",
  "game-dev": "topic:gamedev",
  cybersecurity: "topic:cybersecurity",
  iot: "topic:iot",
  "ai-skills": "topic:ai-agents",
  mobile: "topic:mobile",
};

const PAGE_SIZE = 50;
const MAX_RESULTS = 1000;
const SEARCH_CACHE_SECONDS = GITHUB_CACHE_SECONDS;

export async function GET(request) {
  const params = new URL(request.url).searchParams;
  const query = (params.get("q") || "").trim();
  const category = params.get("category") || "all";
  const page = Number.parseInt(params.get("page") || "1", 10);

  if (query.length > 200) {
    return Response.json(
      { error: "Search terms must be 200 characters or fewer." },
      { status: 400 },
    );
  }
  if (!Number.isInteger(page) || page < 1 || page > 20) {
    return Response.json(
      { error: "Page must be a number between 1 and 20." },
      { status: 400 },
    );
  }
  if (category !== "all" && !CATEGORY_QUERIES[category]) {
    return Response.json(
      { error: "Choose a valid repository category." },
      { status: 400 },
    );
  }

  const searchTerms = query
    ? `${query} in:name,description,readme`
    : "stars:>100";
  const categoryTerms =
    category === "all" ? "" : CATEGORY_QUERIES[category];
  const githubQuery = [searchTerms, categoryTerms, "fork:false"]
    .filter(Boolean)
    .join(" ");

  try {
    const result = await fetchGitHubJson(
      githubSearchPath(githubQuery, {
        page,
        perPage: PAGE_SIZE,
        sort: query ? undefined : "stars",
      }),
      { revalidate: SEARCH_CACHE_SECONDS },
    );
    const totalCount = Math.min(result.total_count || 0, MAX_RESULTS);
    const maxPages = Math.ceil(totalCount / PAGE_SIZE);
    return Response.json(
      {
        items: (result.items || []).map(publicRepository),
        total_count: result.total_count || 0,
        incomplete_results: Boolean(result.incomplete_results),
        page,
        per_page: PAGE_SIZE,
        max_pages: maxPages,
        has_previous_page: page > 1,
        has_next_page: page < maxPages,
      },
      { headers: GITHUB_CACHE_HEADERS },
    );
  } catch (error) {
    return githubErrorResponse(error);
  }
}
