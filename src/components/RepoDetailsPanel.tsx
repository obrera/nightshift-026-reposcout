import { compactNumber, formatDate } from '../lib/format';
import type { GitHubRepository, RepoDetails } from '../types';

interface RepoDetailsPanelProps {
  repository: GitHubRepository | null;
  details: RepoDetails | null;
  loading: boolean;
  error: string | null;
}

export function RepoDetailsPanel({
  repository,
  details,
  loading,
  error,
}: RepoDetailsPanelProps) {
  return (
    <section className="panel details-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Inspect</p>
          <h2>Repository deep dive</h2>
        </div>
        <p className="panel-copy">
          Contributors, latest commits, and current open issues for the selected repository.
        </p>
      </div>

      {!repository ? (
        <div className="state-card">
          Pick a repository from search results or comparison cards to inspect its activity.
        </div>
      ) : null}

      {repository && loading ? (
        <div className="state-card">Loading contributors, commits, and issues...</div>
      ) : null}

      {repository && !loading && error ? (
        <div className="state-card error-state">{error}</div>
      ) : null}

      {repository && !loading && !error && details ? (
        <div className="details-content">
          <header className="details-header">
            <div>
              <p className="repo-owner">{repository.owner.login}</p>
              <h3>{repository.full_name}</h3>
              <p className="repo-description">
                {repository.description ?? 'No description provided for this repository.'}
              </p>
            </div>

            <dl className="details-summary">
              <div>
                <dt>Stars</dt>
                <dd>{compactNumber(repository.stargazers_count)}</dd>
              </div>
              <div>
                <dt>Forks</dt>
                <dd>{compactNumber(repository.forks_count)}</dd>
              </div>
              <div>
                <dt>Watchers</dt>
                <dd>{compactNumber(repository.watchers_count)}</dd>
              </div>
              <div>
                <dt>Updated</dt>
                <dd>{formatDate(repository.updated_at)}</dd>
              </div>
            </dl>
          </header>

          <div className="details-grid">
            <section className="details-card">
              <h4>Top contributors</h4>
              <ul className="details-list">
                {details.contributors.length === 0 ? (
                  <li className="muted-row">No contributor data returned by GitHub.</li>
                ) : (
                  details.contributors.map((contributor) => (
                    <li key={contributor.id}>
                      <div className="list-identity">
                        <img src={contributor.avatar_url} alt="" className="avatar small" />
                        <a href={contributor.html_url} target="_blank" rel="noreferrer">
                          {contributor.login}
                        </a>
                      </div>
                      <span>{compactNumber(contributor.contributions)} commits</span>
                    </li>
                  ))
                )}
              </ul>
            </section>

            <section className="details-card">
              <h4>Latest commits</h4>
              <ul className="details-list">
                {details.commits.length === 0 ? (
                  <li className="muted-row">No recent commits were returned.</li>
                ) : (
                  details.commits.map((commit) => (
                    <li key={commit.sha}>
                      <div>
                        <a href={commit.html_url} target="_blank" rel="noreferrer">
                          {commit.commit.message.split('\n')[0]}
                        </a>
                        <p className="muted-text">
                          {commit.author?.login ?? commit.commit.author.name} •{' '}
                          {formatDate(commit.commit.author.date)}
                        </p>
                      </div>
                      <code>{commit.sha.slice(0, 7)}</code>
                    </li>
                  ))
                )}
              </ul>
            </section>

            <section className="details-card">
              <h4>Open issues</h4>
              <ul className="details-list">
                {details.issues.length === 0 ? (
                  <li className="muted-row">No open issues surfaced in the latest API response.</li>
                ) : (
                  details.issues.map((issue) => (
                    <li key={issue.id}>
                      <div>
                        <a href={issue.html_url} target="_blank" rel="noreferrer">
                          #{issue.number} {issue.title}
                        </a>
                        <p className="muted-text">
                          Opened {formatDate(issue.created_at)} by {issue.user.login}
                        </p>
                      </div>
                      <span>{compactNumber(issue.comments)} comments</span>
                    </li>
                  ))
                )}
              </ul>
            </section>
          </div>
        </div>
      ) : null}
    </section>
  );
}
