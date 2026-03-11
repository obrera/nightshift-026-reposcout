import type { ChangeEvent } from 'react';
import type { SortDirection, SortOption } from '../types';

export interface SearchState {
  query: string;
  topic: string;
  language: string;
  minStars: number;
  sort: SortOption;
  order: SortDirection;
}

interface SearchControlsProps {
  value: SearchState;
  onChange: (next: SearchState) => void;
}

const sortOptions: Array<{ value: SortOption; label: string }> = [
  { value: 'stars', label: 'Stars' },
  { value: 'forks', label: 'Forks' },
  { value: 'updated', label: 'Recently updated' },
  { value: 'help-wanted-issues', label: 'Help wanted' },
];

export function SearchControls({ value, onChange }: SearchControlsProps) {
  const update =
    (key: keyof SearchState) =>
    (event: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      const nextValue =
        key === 'minStars' ? Number(event.target.value || 0) : event.target.value;

      onChange({
        ...value,
        [key]: nextValue,
      });
    };

  return (
    <section className="panel search-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Discover</p>
          <h2>Search GitHub repositories</h2>
        </div>
        <p className="panel-copy">
          Query the public GitHub API with debounce-aware filters to stay within the
          unauthenticated rate limit.
        </p>
      </div>

      <div className="search-grid">
        <label className="field field-query">
          <span>Query</span>
          <input
            type="text"
            placeholder="react dashboard, vite starter, ai tools..."
            value={value.query}
            onChange={update('query')}
          />
        </label>

        <label className="field">
          <span>Topic</span>
          <input
            type="text"
            placeholder="react, data-viz, cli"
            value={value.topic}
            onChange={update('topic')}
          />
        </label>

        <label className="field">
          <span>Language</span>
          <input
            type="text"
            placeholder="TypeScript"
            value={value.language}
            onChange={update('language')}
          />
        </label>

        <label className="field">
          <span>Min stars</span>
          <input
            type="number"
            min="0"
            step="10"
            value={value.minStars}
            onChange={update('minStars')}
          />
        </label>

        <label className="field">
          <span>Sort by</span>
          <select value={value.sort} onChange={update('sort')}>
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Order</span>
          <select value={value.order} onChange={update('order')}>
            <option value="desc">Descending</option>
            <option value="asc">Ascending</option>
          </select>
        </label>
      </div>
    </section>
  );
}
