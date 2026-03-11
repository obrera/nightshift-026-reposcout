import { compactNumber, formatRelativeDate } from '../lib/format';
import type { GitHubRepository } from '../types';

interface RepositoryGridProps {
  repositories: GitHubRepository[];
  selectedIds: number[];
  activeRepoId: number | null;
  loading: boolean;
  error: string | null;
  totalCount: number;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onToggleSelect: (repo: GitHubRepository) => void;
  onInspect: (repo: GitHubRepository) => void;
}

export function RepositoryGrid({
  repositories,
  selectedIds,
  activeRepoId,
  loading,
  error,
  totalCount,
  page,
  totalPages,
  onPageChange,
  onToggleSelect,
  onInspect,
}: RepositoryGridProps) {
  return (
    <section className="panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Results</p>
          <h2>Browse candidates</h2>
        </div>
        <p className="panel-copy">
          {totalCount > 0 ? `${compactNumber(totalCount)} matches` : 'Start with a query or topic.'}
        </p>
      </div>

      {loading ? <div className="state-card">Searching GitHub repositories...</div> : null}
      {!loading && error ? <div className="state-card error-state">{error}</div> : null}
      {!loading && !error && repositories.length === 0 ? (
        <div className="state-card">
          No repositories yet. Try a broader query, add a topic, or reduce the star threshold.
        </div>
      ) : null}

      {!loading && !error && repositories.length > 0 ? (
        <>
          <div className="repo-grid">
            {repositories.map((repo) => {
              const selected = selectedIds.includes(repo.id);
              const active = activeRepoId === repo.id;

              return (
                <article
                  key={repo.id}
                  className={`repo-card${selected ? ' selected' : ''}${active ? ' active' : ''}`}
                >
                  <div className="repo-card-header">
                    <img src={repo.owner.avatar_url} alt="" className="avatar" />
                    <div>
                      <p className="repo-owner">{repo.owner.login}</p>
                      <h3>{repo.name}</h3>
                    </div>
                  </div>

                  <p className="repo-description">
                    {repo.description ?? 'No description provided for this repository.'}
                  </p>

                  <div className="tag-row">
                    {repo.language ? <span className="pill">{repo.language}</span> : null}
                    {repo.topics?.slice(0, 3).map((topic) => (
                      <span key={topic} className="pill subtle">
                        {topic}
                      </span>
                    ))}
                  </div>

                  <dl className="repo-stats">
                    <div>
                      <dt>Stars</dt>
                      <dd>{compactNumber(repo.stargazers_count)}</dd>
                    </div>
                    <div>
                      <dt>Forks</dt>
                      <dd>{compactNumber(repo.forks_count)}</dd>
                    </div>
                    <div>
                      <dt>Issues</dt>
                      <dd>{compactNumber(repo.open_issues_count)}</dd>
                    </div>
                    <div>
                      <dt>Updated</dt>
                      <dd>{formatRelativeDate(repo.updated_at)}</dd>
                    </div>
                  </dl>

                  <div className="repo-actions">
                    <button type="button" className="button ghost" onClick={() => onInspect(repo)}>
                      Inspect
                    </button>
                    <button
                      type="button"
                      className="button"
                      onClick={() => onToggleSelect(repo)}
                    >
                      {selected ? 'Remove' : 'Compare'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="pagination">
            <button
              type="button"
              className="button ghost"
              onClick={() => onPageChange(page - 1)}
              disabled={page <= 1}
            >
              Previous
            </button>
            <span>
              Page {page} of {totalPages}
            </span>
            <button
              type="button"
              className="button ghost"
              onClick={() => onPageChange(page + 1)}
              disabled={page >= totalPages}
            >
              Next
            </button>
          </div>
        </>
      ) : null}
    </section>
  );
}
