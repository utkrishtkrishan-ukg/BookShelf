import {
  fetchGitHubJson,
  GITHUB_CACHE_HEADERS,
  GITHUB_CACHE_SECONDS,
  githubErrorResponse,
  githubSearchPath,
  publicRepository,
} from "../../../../lib/github";

const CACHE_SECONDS = GITHUB_CACHE_SECONDS;
const TRENDING_PAGE_SIZE = 30;
const TRENDING_RESULT_LIMIT = 10;

function daysAgo(days) {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - days);
  return date.toISOString().slice(0, 10);
}

async function findTrending(query, sort, trendLabel) {
  const result = await fetchGitHubJson(
    githubSearchPath(query, {
      perPage: TRENDING_PAGE_SIZE,
      sort,
    }),
    { revalidate: CACHE_SECONDS },
  );
  return (result.items || []).map((repository) => ({
    ...publicRepository(repository),
    trend_label: trendLabel,
  }));
}

export async function GET() {
  const since = daysAgo(30);
  try {
    const [newAndPopular, recentlyActive] = await Promise.all([
      findTrending(
        `created:>=${since} stars:>10 fork:false`,
        "stars",
        "New and popular",
      ),
      findTrending(
        `pushed:>=${since} stars:>100 fork:false`,
        "stars",
        "Recently active",
      ),
    ]);

    const unique = new Map();
    for (const repository of [...newAndPopular, ...recentlyActive]) {
      const topics = repository.topics.map((topic) => topic.toLowerCase());
      const label = topics.some((topic) =>
        /(^|[-])(ai|agent|agents|llm|machine-learning)([-]|$)/.test(topic),
      )
        ? "AI and agents"
        : topics.some((topic) =>
            /(^|[-])(developer-tools|frontend|cli|web-development)([-]|$)/.test(topic),
          )
          ? "Developer tools"
          : repository.trend_label;
      const previous = unique.get(repository.id);
      if (!previous || label === "AI and agents" || label === "Developer tools") {
        unique.set(repository.id, { ...repository, trend_label: label });
      }
    }
    const items = [...unique.values()].sort((first, second) => {
      const firstPriority =
        first.trend_label === "AI and agents"
          ? 2
          : first.trend_label === "Developer tools"
            ? 1
            : 0;
      const secondPriority =
        second.trend_label === "AI and agents"
          ? 2
          : second.trend_label === "Developer tools"
            ? 1
            : 0;
      return (
        secondPriority - firstPriority ||
        new Date(second.updated_at).getTime() -
          new Date(first.updated_at).getTime() ||
        second.stargazers_count - first.stargazers_count
      );
    });
    return Response.json(
      {
        items: items.slice(0, TRENDING_RESULT_LIMIT),
        refreshed_at: new Date().toISOString(),
        window_days: 30,
      },
      {
        headers: GITHUB_CACHE_HEADERS,
      },
    );
  } catch (error) {
    return githubErrorResponse(error);
  }
}
