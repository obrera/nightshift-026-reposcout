export type SortOption = 'stars' | 'forks' | 'updated' | 'help-wanted-issues';
export type SortDirection = 'desc' | 'asc';

export interface GitHubOwner {
  login: string;
  avatar_url: string;
  html_url: string;
}

export interface GitHubRepository {
  id: number;
  name: string;
  full_name: string;
  description: string | null;
  html_url: string;
  homepage: string | null;
  language: string | null;
  stargazers_count: number;
  forks_count: number;
  watchers_count: number;
  open_issues_count: number;
  size: number;
  updated_at: string;
  pushed_at: string;
  topics?: string[];
  owner: GitHubOwner;
}

export interface SearchResponse {
  total_count: number;
  incomplete_results: boolean;
  items: GitHubRepository[];
}

export interface Contributor {
  id: number;
  login: string;
  avatar_url: string;
  html_url: string;
  contributions: number;
}

export interface CommitAuthor {
  name: string;
  date: string;
}

export interface CommitItem {
  sha: string;
  html_url: string;
  commit: {
    message: string;
    author: CommitAuthor;
  };
  author: {
    login: string;
    avatar_url: string;
    html_url: string;
  } | null;
}

export interface IssueItem {
  id: number;
  number: number;
  title: string;
  html_url: string;
  comments: number;
  created_at: string;
  user: {
    login: string;
    avatar_url: string;
    html_url: string;
  };
  labels: Array<{
    id: number;
    name: string;
    color: string;
  }>;
  pull_request?: Record<string, unknown>;
}

export interface RepoDetails {
  contributors: Contributor[];
  commits: CommitItem[];
  issues: IssueItem[];
}
