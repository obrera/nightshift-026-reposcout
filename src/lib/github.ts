import type {
  Contributor,
  CommitItem,
  GitHubRepository,
  IssueItem,
  RepoDetails,
  SearchResponse,
  SortDirection,
  SortOption,
} from '../types';

const API_ROOT = 'https://api.github.com';
const ACCEPT_HEADERS = {
  Accept: 'application/vnd.github+json',
};

const responseCache = new Map<string, Promise<unknown>>();

export interface SearchParams {
  query: string;
  topic: string;
  language: string;
  minStars: number;
  sort: SortOption;
  order: SortDirection;
  page: number;
  perPage: number;
}

export interface GitHubApiError extends Error {
  status?: number;
  remaining?: string | null;
  resetAt?: string | null;
}

function createError(
  message: string,
  status?: number,
  remaining?: string | null,
  resetAt?: string | null,
): GitHubApiError {
  const error = new Error(message) as GitHubApiError;
  error.status = status;
  error.remaining = remaining;
  error.resetAt = resetAt;
  return error;
}

function buildSearchQuery(params: SearchParams): string {
  const parts = [params.query.trim()];

  if (params.topic.trim()) {
    parts.push(`topic:${params.topic.trim()}`);
  }

  if (params.language.trim()) {
    parts.push(`language:${params.language.trim()}`);
  }

  if (params.minStars > 0) {
    parts.push(`stars:>=${params.minStars}`);
  }

  return parts.filter(Boolean).join(' ').trim();
}

async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  if (!responseCache.has(url)) {
    responseCache.set(
      url,
      fetch(url, { headers: ACCEPT_HEADERS, signal }).then(async (response) => {
        if (!response.ok) {
          const remaining = response.headers.get('x-ratelimit-remaining');
          const resetHeader = response.headers.get('x-ratelimit-reset');
          let message = 'GitHub request failed.';

          try {
            const data = (await response.json()) as { message?: string };
            if (data.message) {
              message = data.message;
            }
          } catch {
            message = response.statusText || message;
          }

          const resetAt = resetHeader
            ? new Date(Number(resetHeader) * 1000).toISOString()
            : null;

          throw createError(message, response.status, remaining, resetAt);
        }

        return response.json() as Promise<T>;
      }),
    );
  }

  try {
    return (await responseCache.get(url)) as T;
  } catch (error) {
    responseCache.delete(url);
    throw error;
  }
}

export async function searchRepositories(
  params: SearchParams,
  signal?: AbortSignal,
): Promise<SearchResponse> {
  const q = buildSearchQuery(params);

  if (!q) {
    return {
      total_count: 0,
      incomplete_results: false,
      items: [],
    };
  }

  const searchParams = new URLSearchParams({
    q,
    sort: params.sort,
    order: params.order,
    page: String(params.page),
    per_page: String(params.perPage),
  });

  return fetchJson<SearchResponse>(`${API_ROOT}/search/repositories?${searchParams}`, signal);
}

export async function getRepositoryDetails(
  fullName: string,
  signal?: AbortSignal,
): Promise<RepoDetails> {
  const [contributors, commits, issues] = await Promise.all([
    fetchJson<Contributor[]>(
      `${API_ROOT}/repos/${fullName}/contributors?per_page=6`,
      signal,
    ),
    fetchJson<CommitItem[]>(`${API_ROOT}/repos/${fullName}/commits?per_page=8`, signal),
    fetchJson<IssueItem[]>(
      `${API_ROOT}/repos/${fullName}/issues?state=open&per_page=8&sort=created&direction=desc`,
      signal,
    ),
  ]);

  return {
    contributors,
    commits,
    issues: issues.filter((issue) => !issue.pull_request),
  };
}

export function syncRepositorySelection(
  repos: GitHubRepository[],
  selected: GitHubRepository[],
): GitHubRepository[] {
  const repoMap = new Map(repos.map((repo) => [repo.id, repo]));
  return selected.map((repo) => repoMap.get(repo.id) ?? repo);
}
