import {
  fetchGitHubJson,
  GITHUB_CACHE_HEADERS,
  GITHUB_CACHE_SECONDS,
  githubErrorResponse,
  publicRepository,
  GitHubApiError,
} from "../../../../../../lib/github";

function validPart(value) {
  return /^[A-Za-z0-9_.-]{1,100}$/.test(value);
}

async function optionalGitHubJson(path, warning, warnings) {
  try {
    return await fetchGitHubJson(path, { revalidate: GITHUB_CACHE_SECONDS });
  } catch (error) {
    if (error instanceof GitHubApiError && error.status === 404) {
      warnings.push(warning);
      return null;
    }
    throw error;
  }
}

function decodeReadme(readme) {
  if (!readme?.content || readme.encoding !== "base64") return "";
  return Buffer.from(readme.content, "base64")
    .toString("utf8")
    .slice(0, 30000);
}

function isSkillRepository(repository, readme, skillPaths) {
  if (skillPaths.length === 0) return false;
  const searchableText = [
    repository.name,
    repository.description,
    ...(repository.topics || []),
    readme.slice(0, 4000),
  ]
    .join(" ")
    .toLowerCase();
  const explicitSkillSignal =
    /\b(?:agent skills?|ai skills?|coding agent skills?|claude skills?|skills? for claude)\b/.test(
      searchableText,
    ) ||
    (/(?:^|\/)(?:skills|agent-skills?|claude-skills?)$/i.test(
      repository.full_name,
    ) &&
      /\b(claude|coding agent|ai agent)\b/.test(searchableText));
  const skillTopic = (repository.topics || []).some((topic) =>
    /^(?:agent|ai|claude|coding)[-_]skills?$/.test(topic),
  );
  return explicitSkillSignal || skillTopic;
}

export async function GET(_request, { params }) {
  const { owner, repo } = await params;
  if (!validPart(owner) || !validPart(repo)) {
    return Response.json(
      { error: "Enter a valid GitHub repository URL." },
      { status: 400 },
    );
  }

  const basePath = `/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
  const warnings = [];
  try {
    const repository = await fetchGitHubJson(basePath, {
      revalidate: GITHUB_CACHE_SECONDS,
    });
    const [readmeResult, treeResult] = await Promise.all([
      optionalGitHubJson(
        `${basePath}/readme`,
        "A README file was not available to analyze.",
        warnings,
      ),
      optionalGitHubJson(
        `${basePath}/git/trees/${encodeURIComponent(repository.default_branch)}?recursive=1`,
        "Repository file structure was not available to analyze.",
        warnings,
      ),
    ]);
    const readme = decodeReadme(readmeResult);
    const paths = (treeResult?.tree || []).map((entry) => entry.path);
    const detectedSkillPaths = paths.filter((path) => /(^|\/)SKILL\.md$/i.test(path));
    const isAgentSkill = isSkillRepository(
      repository,
      readme,
      detectedSkillPaths,
    );
    const visiblePaths = paths
      .filter(
        (path) =>
          path.split("/").length <= 2 ||
          detectedSkillPaths.includes(path),
      )
      .slice(0, 40);

    return Response.json(
      {
        repository: publicRepository(repository),
        readme,
        structure: visiblePaths,
        structure_truncated: Boolean(treeResult?.truncated),
        is_agent_skill: isAgentSkill,
        skill_paths: isAgentSkill ? detectedSkillPaths.slice(0, 20) : [],
        analysis_warnings: warnings,
      },
      { headers: GITHUB_CACHE_HEADERS },
    );
  } catch (error) {
    return githubErrorResponse(error);
  }
}
