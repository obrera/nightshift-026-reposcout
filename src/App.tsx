import { useEffect, useMemo, useState } from 'react';
import { ComparisonPanel } from './components/ComparisonPanel';
import { RepoDetailsPanel } from './components/RepoDetailsPanel';
import {
  SearchControls,
  type SearchState,
} from './components/SearchControls';
import { RepositoryGrid } from './components/RepositoryGrid';
import { getRepositoryDetails, searchRepositories, syncRepositorySelection } from './lib/github';
import { compactNumber } from './lib/format';
import type { GitHubApiError } from './lib/github';
import type { GitHubRepository, RepoDetails } from './types';

const PER_PAGE = 12;
const MAX_COMPARE = 3;

const initialSearch: SearchState = {
  query: 'react dashboard',
  topic: 'react',
  language: 'TypeScript',
  minStars: 500,
  sort: 'stars',
  order: 'desc',
};

function getErrorMessage(error: unknown): string {
  if (error instanceof Error) {
    const apiError = error as GitHubApiError;

    if (apiError.resetAt) {
      const resetTime = new Intl.DateTimeFormat('en', {
        hour: 'numeric',
        minute: '2-digit',
      }).format(new Date(apiError.resetAt));

      return `${apiError.message} Rate limit resets around ${resetTime}.`;
    }

    return error.message;
  }

  return 'Something went wrong while talking to GitHub.';
}

export default function App() {
  const [search, setSearch] = useState<SearchState>(initialSearch);
  const [page, setPage] = useState(1);
  const [debouncedSearch, setDebouncedSearch] = useState<SearchState>(initialSearch);
  const [repositories, setRepositories] = useState<GitHubRepository[]>([]);
  const [selectedRepositories, setSelectedRepositories] = useState<GitHubRepository[]>([]);
  const [activeRepository, setActiveRepository] = useState<GitHubRepository | null>(null);
  const [repoDetails, setRepoDetails] = useState<RepoDetails | null>(null);
  const [searchLoading, setSearchLoading] = useState(false);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [detailsError, setDetailsError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 500);

    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();

    setSearchLoading(true);
    setSearchError(null);

    searchRepositories(
      {
        ...debouncedSearch,
        page,
        perPage: PER_PAGE,
      },
      controller.signal,
    )
      .then((response) => {
        setRepositories(response.items);
        setSelectedRepositories((current) => syncRepositorySelection(response.items, current));
        setTotalCount(Math.min(response.total_count, 1000));
        setActiveRepository((current) => {
          if (response.items.length === 0) {
            return null;
          }

          if (!current) {
            return response.items[0];
          }

          return response.items.find((repo) => repo.id === current.id) ?? response.items[0];
        });
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }

        setRepositories([]);
        setTotalCount(0);
        setActiveRepository(null);
        setRepoDetails(null);
        setSearchError(getErrorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setSearchLoading(false);
        }
      });

    return () => controller.abort();
  }, [debouncedSearch, page]);

  useEffect(() => {
    if (!activeRepository) {
      return;
    }

    const controller = new AbortController();

    setDetailsLoading(true);
    setDetailsError(null);

    getRepositoryDetails(activeRepository.full_name, controller.signal)
      .then((details) => {
        setRepoDetails(details);
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }

        setRepoDetails(null);
        setDetailsError(getErrorMessage(error));
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setDetailsLoading(false);
        }
      });

    return () => controller.abort();
  }, [activeRepository]);

  const totalPages = useMemo(() => Math.max(1, Math.ceil(totalCount / PER_PAGE)), [totalCount]);

  const selectedIds = useMemo(
    () => selectedRepositories.map((repository) => repository.id),
    [selectedRepositories],
  );

  function handleSearchChange(next: SearchState) {
    setSearch(next);
  }

  function handleToggleSelect(repository: GitHubRepository) {
    setSelectedRepositories((current) => {
      const exists = current.some((item) => item.id === repository.id);

      if (exists) {
        return current.filter((item) => item.id !== repository.id);
      }

      if (current.length >= MAX_COMPARE) {
        return [...current.slice(1), repository];
      }

      return [...current, repository];
    });
  }

  function handleInspect(repository: GitHubRepository) {
    setActiveRepository(repository);
  }

  return (
    <div className="app-shell">
      <div className="background-orb orb-one" />
      <div className="background-orb orb-two" />

      <header className="hero">
        <div>
          <p className="eyebrow">RepoScout</p>
          <h1>GitHub discovery, comparison, and inspection in one dark-mode workspace.</h1>
          <p className="hero-copy">
            Search public repositories, compare up to three candidates, and inspect the most
            recent contributor, commit, and issue activity without leaving the dashboard.
          </p>
        </div>

        <div className="hero-metrics panel">
          <div>
            <span>Compare slots</span>
            <strong>
              {selectedRepositories.length}/{MAX_COMPARE}
            </strong>
          </div>
          <div>
            <span>Search cap</span>
            <strong>{compactNumber(totalCount)}</strong>
          </div>
          <div>
            <span>Focus repo</span>
            <strong>{activeRepository?.name ?? 'None'}</strong>
          </div>
        </div>
      </header>

      <main className="dashboard">
        <SearchControls value={search} onChange={handleSearchChange} />

        <div className="dashboard-grid">
          <RepositoryGrid
            repositories={repositories}
            selectedIds={selectedIds}
            activeRepoId={activeRepository?.id ?? null}
            loading={searchLoading}
            error={searchError}
            totalCount={totalCount}
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            onToggleSelect={handleToggleSelect}
            onInspect={handleInspect}
          />

          <ComparisonPanel
            repositories={selectedRepositories}
            onInspect={handleInspect}
            onRemove={handleToggleSelect}
          />
        </div>

        <RepoDetailsPanel
          repository={activeRepository}
          details={repoDetails}
          loading={detailsLoading}
          error={detailsError}
        />
      </main>
    </div>
  );
}
