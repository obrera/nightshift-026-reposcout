import { compactNumber, formatDate, formatRepoSize } from '../lib/format';
import type { GitHubRepository } from '../types';

interface ComparisonPanelProps {
  repositories: GitHubRepository[];
  onInspect: (repo: GitHubRepository) => void;
  onRemove: (repo: GitHubRepository) => void;
}

const metrics = [
  { key: 'stargazers_count', label: 'Stars' },
  { key: 'forks_count', label: 'Forks' },
  { key: 'watchers_count', label: 'Watchers' },
  { key: 'open_issues_count', label: 'Open issues' },
  { key: 'size', label: 'Size' },
] as const;

export function ComparisonPanel({
  repositories,
  onInspect,
  onRemove,
}: ComparisonPanelProps) {
  const maxValues = metrics.reduce<Record<string, number>>((accumulator, metric) => {
    accumulator[metric.key] = Math.max(...repositories.map((repo) => repo[metric.key]), 1);
    return accumulator;
  }, {});

  return (
    <section className="panel comparison-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Compare</p>
          <h2>Up to three repositories</h2>
        </div>
        <p className="panel-copy">
          Compare health, traction, maintenance cadence, and repository footprint side by side.
        </p>
      </div>

      {repositories.length === 0 ? (
        <div className="state-card">
          Add repositories from search results to populate the comparison board.
        </div>
      ) : (
        <div className="comparison-grid">
          {repositories.map((repo) => (
            <article key={repo.id} className="compare-card">
              <div className="compare-card-top">
                <div>
                  <p className="repo-owner">{repo.owner.login}</p>
                  <h3>{repo.name}</h3>
                </div>
                <button type="button" className="icon-button" onClick={() => onRemove(repo)}>
                  Remove
                </button>
              </div>

              <div className="tag-row">
                <span className="pill">{repo.language ?? 'Unknown language'}</span>
                <span className="pill subtle">Updated {formatDate(repo.updated_at)}</span>
              </div>

              <div className="metric-stack">
                {metrics.map((metric) => {
                  const value = repo[metric.key];
                  const percentage = Math.max((value / maxValues[metric.key]) * 100, 6);
                  const displayValue =
                    metric.key === 'size' ? formatRepoSize(value) : compactNumber(value);

                  return (
                    <div key={metric.key} className="metric-row">
                      <div className="metric-labels">
                        <span>{metric.label}</span>
                        <strong>{displayValue}</strong>
                      </div>
                      <div className="metric-bar-track">
                        <div className="metric-bar-fill" style={{ width: `${percentage}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              <dl className="detail-list">
                <div>
                  <dt>Full name</dt>
                  <dd>{repo.full_name}</dd>
                </div>
                <div>
                  <dt>Homepage</dt>
                  <dd>{repo.homepage || 'None'}</dd>
                </div>
              </dl>

              <button type="button" className="button" onClick={() => onInspect(repo)}>
                Open details
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
