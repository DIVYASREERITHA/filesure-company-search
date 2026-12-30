import { FilterX, SearchX, Sparkles } from 'lucide-react';
import type { SearchFilters, Suggestion } from '../types.ts';

interface EmptyStateProps {
  query: string;
  filters: SearchFilters;
  unfilteredMatchCount: number;
  hiddenByStateCount: number;
  hiddenByStatusCount: number;
  suggestions: Suggestion[];
  onClearState: () => void;
  onClearStatus: () => void;
  onClearAllFilters: () => void;
  onResetSearch: () => void;
  onPickSuggestion: (query: string) => void;
}

export function EmptyState({
  query,
  filters,
  unfilteredMatchCount,
  hiddenByStateCount,
  hiddenByStatusCount,
  suggestions,
  onClearState,
  onClearStatus,
  onClearAllFilters,
  onResetSearch,
  onPickSuggestion,
}: EmptyStateProps) {
  const hasFilters = Boolean(filters.state || filters.status);
  const displayQuery = query.length > 60 ? `${query.slice(0, 60)}…` : query;

  return (
    <div className="empty-card" role="status" aria-live="polite">
      <div className="empty-icon-wrap">
        {hasFilters && unfilteredMatchCount > 0 ? (
          <FilterX size={24} />
        ) : (
          <SearchX size={24} />
        )}
      </div>

      <h3 className="empty-title">
        {query
          ? `No companies match “${displayQuery}”`
          : 'No companies match your selected filters'}
      </h3>

      <p className="empty-subtitle">
        {hasFilters && unfilteredMatchCount > 0
          ? `Your active filters are hiding ${unfilteredMatchCount} matching ${
              unfilteredMatchCount === 1 ? 'company' : 'companies'
            } in the registry.`
          : 'Check the spelling, try a shorter brand name, search a former name, or enter a 6-digit registration number.'}
      </p>

      {hasFilters && unfilteredMatchCount > 0 && (
        <div className="empty-recovery-box">
          <div style={{ fontSize: 13, color: '#1e3a8a' }}>
            <strong>{unfilteredMatchCount}</strong>{' '}
            {unfilteredMatchCount === 1 ? 'match found' : 'matches found'} across all states &amp;
            statuses
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {filters.state && hiddenByStateCount > 0 && (
              <button type="button" className="btn btn-secondary" onClick={onClearState}>
                All states (+{hiddenByStateCount})
              </button>
            )}
            {filters.status && hiddenByStatusCount > 0 && (
              <button type="button" className="btn btn-secondary" onClick={onClearStatus}>
                All statuses (+{hiddenByStatusCount})
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={onClearAllFilters}>
              Clear all filters
            </button>
          </div>
        </div>
      )}

      {!hasFilters && suggestions.length > 0 && (
        <>
          <div
            style={{
              marginTop: 20,
              fontSize: 12,
              fontWeight: 600,
              color: 'var(--text-muted)',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <Sparkles size={13} />
            Try one of these instead
          </div>
          <div className="suggestion-grid">
            {suggestions.map((s) => (
              <button
                key={s.query}
                type="button"
                className="suggestion-btn"
                onClick={() => onPickSuggestion(s.query)}
              >
                <span>{s.query}</span>
                <span className="suggestion-reason">· {s.reason}</span>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="empty-actions">
        {hasFilters && unfilteredMatchCount === 0 && (
          <button type="button" className="btn btn-secondary" onClick={onClearAllFilters}>
            Clear filters
          </button>
        )}
        <button type="button" className="btn btn-secondary" onClick={onResetSearch}>
          Browse all 600 companies
        </button>
      </div>

      <div className="empty-tips">
        <p className="empty-tips-title">Search tips</p>
        <ul>
          <li>Type a company name with or without <strong>Pvt Ltd</strong>, <strong>Private Limited</strong>, or <strong>(India)</strong>.</li>
          <li>Search a <strong>former name</strong> (90 records include previous names, e.g. <em>Everline Foods Pvt Ltd</em>).</li>
          <li>Paste a full 21-character <strong>CIN</strong>, a partial prefix, or just the last <strong>6-digit serial</strong>.</li>
        </ul>
      </div>
    </div>
  );
}
