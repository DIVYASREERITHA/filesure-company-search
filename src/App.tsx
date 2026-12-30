import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  GitCompareArrows,
  History,
  Info,
  Layers,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from 'lucide-react';
import type { Company, SearchFilters, SearchResult, SortOption } from './types.ts';
import { parseCompaniesCsv } from './lib/csv.ts';
import {
  formatCapitalShort,
  formatCompanyAge,
  formatDate,
  getStatusSlug,
} from './lib/format.ts';
import { buildSearchIndex, searchCompanies, type SearchIndex } from './lib/searchEngine.ts';
import { HighlightText } from './components/HighlightText.tsx';
import { StatusBadge } from './components/StatusBadge.tsx';
import { EmptyState } from './components/EmptyState.tsx';
import { CompanyDetailDrawer } from './components/CompanyDetailDrawer.tsx';
import { CompareModal } from './components/CompareModal.tsx';

const PAGE_SIZE = 25;
const MAX_COMPARE = 3;

const EXAMPLE_SEARCHES: Array<{ query: string; tag: string }> = [
  { query: 'Manthan Logistics', tag: 'Near-twins' },
  { query: 'Chnadika Texiles', tag: 'Typo' },
  { query: 'Everline Foods Pvt Ltd', tag: 'Old name' },
  { query: 'U63241UP2023PTC100000', tag: 'CIN' },
  { query: 'Blue Peak Software', tag: 'Spacing' },
];

function getInitialParams() {
  const params = new URLSearchParams(window.location.search);
  const sortParam = params.get('sort') as SortOption | null;
  const validSorts: SortOption[] = [
    'relevance',
    'name-asc',
    'incorporated-desc',
    'incorporated-asc',
    'capital-desc',
  ];
  return {
    q: params.get('q') ?? '',
    state: params.get('state') ?? '',
    status: params.get('status') ?? '',
    sort: sortParam && validSorts.includes(sortParam) ? sortParam : 'relevance',
  };
}

function getMatchTagClass(result: SearchResult): string {
  if (result.matchedField === 'cin') return 'match-tag--cin';
  if (result.matchedField === 'old_name') return 'match-tag--old';
  if (result.tier === 'fuzzy-match') return 'match-tag--fuzzy';
  return 'match-tag--exact';
}

export function App() {
  const initial = useMemo(getInitialParams, []);

  const [index, setIndex] = useState<SearchIndex | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [query, setQuery] = useState(initial.q);
  const [filters, setFilters] = useState<SearchFilters>({
    state: initial.state,
    status: initial.status,
  });
  const [sort, setSort] = useState<SortOption>(initial.sort);
  const [page, setPage] = useState(1);

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [activeCin, setActiveCin] = useState<string | null>(null);
  const [compareCins, setCompareCins] = useState<string[]>([]);
  const [compareOpen, setCompareOpen] = useState(false);
  const [copiedCin, setCopiedCin] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);
  const copyTimerRef = useRef<number | null>(null);

  // Load CSV dataset from public/data/companies.csv (single source of truth)
  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const res = await fetch('./data/companies.csv');
      if (!res.ok) {
        throw new Error(`Could not load company registry (HTTP ${res.status}).`);
      }
      const text = await res.text();
      const companies = parseCompaniesCsv(text);
      setIndex(buildSearchIndex(companies));
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Failed to load company data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  // Sync URL query params for shareable search links
  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (filters.state) params.set('state', filters.state);
    if (filters.status) params.set('status', filters.status);
    if (sort !== 'relevance') params.set('sort', sort);
    const qs = params.toString();
    const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ''}${window.location.hash}`;
    window.history.replaceState(null, '', nextUrl);
  }, [query, filters, sort]);

  // Keyboard shortcuts: "/" or Cmd/Ctrl+K focuses search input
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const inInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
      } else if (e.key === '/' && !inInput && !activeCin && !compareOpen) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCin, compareOpen]);

  // Reset pagination whenever query / filters / sort change
  useEffect(() => {
    setPage(1);
  }, [query, filters, sort]);

  const response = useMemo(() => {
    if (!index) return null;
    return searchCompanies(index, query, filters, sort);
  }, [index, query, filters, sort]);

  const totalPages = response ? Math.max(1, Math.ceil(response.totalMatches / PAGE_SIZE)) : 1;
  const safePage = Math.min(page, totalPages);
  const pageStart = (safePage - 1) * PAGE_SIZE;
  const pagedResults = response ? response.results.slice(pageStart, pageStart + PAGE_SIZE) : [];

  const activeResult = useMemo<SearchResult | null>(() => {
    if (!activeCin || !response || !index) return null;
    const foundInResponse = response.results.find((r) => r.company.cin === activeCin);
    if (foundInResponse) return foundInResponse;
    const foundItem = index.items.find((i) => i.company.cin === activeCin);
    if (!foundItem) return null;
    return {
      company: foundItem.company,
      score: 0,
      tier: 'name-match',
      matchedField: 'name',
      matchLabel: '',
      highlightTerms: [],
      typoCorrections: [],
      sameNameCount: foundItem.nameGroupCount,
      hasTwinInResults: false,
      explanation: '',
    };
  }, [activeCin, response, index]);

  const compareCompanies = useMemo<Company[]>(() => {
    if (!index) return [];
    const byCin = new Map(index.items.map((i) => [i.company.cin, i.company]));
    return compareCins.map((cin) => byCin.get(cin)).filter((c): c is Company => Boolean(c));
  }, [compareCins, index]);

  const handleCopyCin = useCallback((cin: string) => {
    if (navigator.clipboard?.writeText) {
      void navigator.clipboard.writeText(cin).catch(() => {});
    }
    setCopiedCin(cin);
    if (copyTimerRef.current) window.clearTimeout(copyTimerRef.current);
    copyTimerRef.current = window.setTimeout(() => setCopiedCin(null), 1600);
  }, []);

  const handleToggleCompare = useCallback((cin: string) => {
    setCompareCins((prev) => {
      if (prev.includes(cin)) return prev.filter((id) => id !== cin);
      if (prev.length >= MAX_COMPARE) return prev;
      return [...prev, cin];
    });
  }, []);

  const handleApplyQuery = useCallback((nextQuery: string) => {
    setQuery(nextQuery);
    searchInputRef.current?.focus();
  }, []);

  const handleClearFilters = useCallback(() => {
    setFilters({ state: '', status: '' });
  }, []);

  const handleResetAll = useCallback(() => {
    setQuery('');
    setFilters({ state: '', status: '' });
    setSort('relevance');
    searchInputRef.current?.focus();
  }, []);

  const activeFilterCount = Number(Boolean(filters.state)) + Number(Boolean(filters.status));

  // Overview stats (computed once from full index)
  const registryStats = useMemo(() => {
    if (!index) return null;
    const activeCount = index.items.filter((i) => i.company.status === 'Active').length;
    return {
      total: index.totalCount,
      active: activeCount,
      oldNames: index.oldNameCount,
      duplicateGroups: index.duplicateNameGroups,
    };
  }, [index]);

  return (
    <div className="app-shell">
      {/* Slim Brand Header */}
      <header className="topbar">
        <div className="topbar-inner">
          <a
            href="#top"
            className="brand-group"
            onClick={(e) => {
              e.preventDefault();
              handleResetAll();
            }}
          >
            <svg
              className="brand-logo"
              viewBox="0 0 32 32"
              fill="none"
              aria-hidden="true"
            >
              <rect width="32" height="32" rx="8" fill="#1D4ED8" />
              <path
                d="M9 9.5C9 8.67 9.67 8 10.5 8H21.5C22.33 8 23 8.67 23 9.5V22.5C23 23.33 22.33 24 21.5 24H10.5C9.67 24 9 23.33 9 22.5V9.5Z"
                fill="#FFFFFF"
                fillOpacity="0.16"
              />
              <path
                d="M12.5 12H20.5M12.5 16H18.5M12.5 20H16"
                stroke="#FFFFFF"
                strokeWidth="2.2"
                strokeLinecap="round"
              />
              <circle cx="21" cy="20" r="3" fill="#38BDF8" />
            </svg>
            <span className="brand-name">FileSure</span>
            <span className="brand-divider" aria-hidden="true" />
            <span className="brand-sub">Company Registry Search</span>
          </a>

          <div className="topbar-meta" title="Loaded directly from companies.csv in your browser">
            <span className="topbar-dot" aria-hidden="true" />
            <span className="tabular">
              {index ? `${index.totalCount} records · Demo` : 'Loading…'}
            </span>
          </div>
        </div>
      </header>

      {/* Hero Search Band */}
      <section className="hero" aria-label="Company search">
        <div className="hero-inner">
          <h1 className="hero-title">Find any Indian company, even with typos or old names</h1>
          <p className="hero-desc">
            Search by registered name, former name, or 21-character CIN. Abbreviations like{' '}
            <strong>Pvt Ltd</strong> and minor spelling mistakes work automatically.
          </p>

          <div className="search-box-wrap">
            <Search size={19} className="search-icon" aria-hidden="true" />
            <label htmlFor="company-search-input" className="sr-only">
              Search by company name, old name, or CIN
            </label>
            <input
              id="company-search-input"
              ref={searchInputRef}
              type="text"
              className="search-input"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search company name, former name, or CIN (e.g. Chnadika, Everline Foods, 100685)…"
              autoComplete="off"
              spellCheck={false}
            />
            <div className="search-actions">
              {query.length > 0 ? (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => {
                    setQuery('');
                    searchInputRef.current?.focus();
                  }}
                  aria-label="Clear search query"
                  title="Clear search"
                >
                  <X size={16} />
                </button>
              ) : (
                <span className="kbd-hint" aria-hidden="true" title="Press / to focus search">
                  /
                </span>
              )}
            </div>
          </div>

          <div className="example-row" aria-label="Example searches">
            <span className="example-label">Try:</span>
            {EXAMPLE_SEARCHES.map((ex) => (
              <button
                key={ex.query}
                type="button"
                className="example-chip"
                onClick={() => {
                  setFilters({ state: '', status: '' });
                  handleApplyQuery(ex.query);
                }}
              >
                <span>{ex.query}</span>
                <span className="example-chip-tag">{ex.tag}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="main">
        {loading && (
          <div className="state-panel" role="status">
            <div className="spinner" aria-hidden="true" />
            <div style={{ fontWeight: 600, fontSize: 15 }}>Loading company registry…</div>
            <div style={{ color: 'var(--text-muted)', marginTop: 4, fontSize: 13 }}>
              Indexing 600 companies for instant fuzzy search
            </div>
          </div>
        )}

        {!loading && loadError && (
          <div className="state-panel" role="alert">
            <AlertTriangle size={28} color="#dc2626" style={{ marginBottom: 8 }} />
            <div style={{ fontWeight: 700, fontSize: 16 }}>Unable to load companies</div>
            <div style={{ color: 'var(--text-muted)', marginTop: 4, marginBottom: 14 }}>
              {loadError}
            </div>
            <button type="button" className="btn btn-primary" onClick={() => void loadData()}>
              Try again
            </button>
          </div>
        )}

        {!loading && !loadError && index && response && (
          <>
            {/* Compact Overview Stats when browsing all records */}
            {response.queryMeta.isEmpty && !filters.state && !filters.status && registryStats && (
              <div className="stats-strip" aria-label="Registry overview">
                <div className="stat-card">
                  <span className="stat-label">Total companies</span>
                  <span className="stat-value tabular">{registryStats.total}</span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Active companies</span>
                  <span className="stat-value tabular" style={{ color: 'var(--status-active-text)' }}>
                    {registryStats.active}
                  </span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">With former names</span>
                  <span className="stat-value tabular" style={{ color: '#5b21b6' }}>
                    {registryStats.oldNames}
                  </span>
                </div>
                <div className="stat-card">
                  <span className="stat-label">Shared-name groups</span>
                  <span className="stat-value tabular" style={{ color: '#92400e' }}>
                    {registryStats.duplicateGroups}
                  </span>
                </div>
              </div>
            )}

            {/* Very long input notice */}
            {response.queryMeta.wasTruncated && (
              <div className="notice-banner notice-warn" role="status">
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  Your search was very long, so only the first{' '}
                  <strong>{response.queryMeta.maxLength} characters</strong> were used to keep
                  results fast. Try pasting just the company name or 21-character CIN.
                </div>
              </div>
            )}

            {/* Fuzzy spelling correction notice */}
            {response.topCorrections.length > 0 && (
              <div className="notice-banner notice-info" role="status">
                <Sparkles size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  Showing closest spelling matches:{' '}
                  {response.topCorrections.map((c, idx) => (
                    <span key={`${c.from}-${c.to}`}>
                      {idx > 0 && ', '}
                      <strong>“{c.from}”</strong> → <strong>“{c.to}”</strong>
                    </span>
                  ))}
                  .
                </div>
              </div>
            )}

            {/* Filter Toolbar */}
            <section className="toolbar" aria-label="Filters and sorting">
              <div className="toolbar-top">
                <button
                  type="button"
                  className="mobile-filter-toggle"
                  aria-expanded={mobileFiltersOpen}
                  onClick={() => setMobileFiltersOpen((v) => !v)}
                >
                  <SlidersHorizontal size={15} />
                  Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
                </button>

                <div className="control-group" style={{ marginLeft: 'auto' }}>
                  <label htmlFor="sort-select" className="control-label">
                    Sort
                  </label>
                  <select
                    id="sort-select"
                    className="select-input"
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortOption)}
                  >
                    <option value="relevance">
                      {response.queryMeta.isEmpty ? 'Default (A–Z)' : 'Best match'}
                    </option>
                    <option value="name-asc">Name (A–Z)</option>
                    <option value="incorporated-desc">Newest incorporated</option>
                    <option value="incorporated-asc">Oldest incorporated</option>
                    <option value="capital-desc">Highest capital</option>
                  </select>
                </div>
              </div>

              <div className={`toolbar-filters-body ${mobileFiltersOpen ? 'is-open' : ''}`}>
                <div className="filter-controls">
                  <div className="control-group">
                    <label htmlFor="state-filter" className="control-label">
                      State
                    </label>
                    <select
                      id="state-filter"
                      className="select-input"
                      value={filters.state}
                      onChange={(e) =>
                        setFilters((prev) => ({ ...prev, state: e.target.value }))
                      }
                    >
                      <option value="">All states</option>
                      {index.states.map((st) => (
                        <option key={st} value={st}>
                          {st} ({response.stateCounts[st] ?? 0})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="status-pills" role="group" aria-label="Filter by status">
                    <button
                      type="button"
                      className={`status-filter-pill ${filters.status === '' ? 'is-active' : ''}`}
                      onClick={() => setFilters((prev) => ({ ...prev, status: '' }))}
                    >
                      All statuses
                    </button>
                    {index.statuses.map((st) => {
                      const count = response.statusCounts[st] ?? 0;
                      const slug = getStatusSlug(st);
                      return (
                        <button
                          key={st}
                          type="button"
                          className={`status-filter-pill ${
                            filters.status === st ? 'is-active' : ''
                          }`}
                          onClick={() =>
                            setFilters((prev) => ({
                              ...prev,
                              status: prev.status === st ? '' : st,
                            }))
                          }
                        >
                          <span
                            className={`pill-dot pill-dot--${slug}`}
                            aria-hidden="true"
                          />
                          <span>{st}</span>
                          <span className="pill-count">{count}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {activeFilterCount > 0 && (
                <div className="toolbar-bottom">
                  <div className="active-chips">
                    <span className="control-label">Active:</span>
                    {filters.state && (
                      <span className="active-chip">
                        State: {filters.state}
                        <button
                          type="button"
                          aria-label={`Remove state filter ${filters.state}`}
                          onClick={() => setFilters((prev) => ({ ...prev, state: '' }))}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    )}
                    {filters.status && (
                      <span className="active-chip">
                        Status: {filters.status}
                        <button
                          type="button"
                          aria-label={`Remove status filter ${filters.status}`}
                          onClick={() => setFilters((prev) => ({ ...prev, status: '' }))}
                        >
                          <X size={12} />
                        </button>
                      </span>
                    )}
                  </div>
                  <button type="button" className="btn-link" onClick={handleClearFilters}>
                    Reset filters
                  </button>
                </div>
              )}
            </section>

            {/* Results Meta Bar */}
            {response.totalMatches > 0 && (
              <div className="results-meta">
                <div className="results-count" aria-live="polite">
                  Showing{' '}
                  <strong className="tabular">
                    {pageStart + 1}–{Math.min(pageStart + PAGE_SIZE, response.totalMatches)}
                  </strong>{' '}
                  of <strong className="tabular">{response.totalMatches}</strong>{' '}
                  {response.totalMatches === 1 ? 'company' : 'companies'}
                  {!response.queryMeta.isEmpty && (
                    <span className="results-time tabular">
                      · {response.elapsedMs} ms
                    </span>
                  )}
                </div>

                {response.twinGroupsInResults > 0 && !response.queryMeta.isEmpty && (
                  <div className="twin-alert-pill">
                    <Layers size={14} aria-hidden="true" />
                    <span>
                      Similar names in results — check CIN, state, status &amp; capital
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Empty State */}
            {response.totalMatches === 0 ? (
              <EmptyState
                query={query.trim()}
                filters={filters}
                unfilteredMatchCount={response.unfilteredMatchCount}
                hiddenByStateCount={response.hiddenByStateCount}
                hiddenByStatusCount={response.hiddenByStatusCount}
                suggestions={response.suggestions}
                onClearState={() => setFilters((prev) => ({ ...prev, state: '' }))}
                onClearStatus={() => setFilters((prev) => ({ ...prev, status: '' }))}
                onClearAllFilters={handleClearFilters}
                onResetSearch={handleResetAll}
                onPickSuggestion={(s) => {
                  setFilters({ state: '', status: '' });
                  handleApplyQuery(s);
                }}
              />
            ) : (
              <>
                {/* Desktop Ledger Table */}
                <div className="table-card">
                  <table className="results-table">
                    <thead>
                      <tr>
                        <th style={{ width: 42 }}>
                          <span className="sr-only">Compare</span>
                        </th>
                        <th>Company</th>
                        <th>CIN</th>
                        <th>State</th>
                        <th>Status</th>
                        <th>Incorporated</th>
                        <th className="num">Paid-up Capital</th>
                      </tr>
                    </thead>
                    <tbody>
                      {pagedResults.map((res) => {
                        const { company } = res;
                        const isSelected = compareCins.includes(company.cin);
                        const isCopied = copiedCin === company.cin;
                        const compareDisabled = !isSelected && compareCins.length >= MAX_COMPARE;

                        return (
                          <tr
                            key={company.cin}
                            className={isSelected ? 'is-selected' : undefined}
                            onClick={() => setActiveCin(company.cin)}
                          >
                            <td
                              onClick={(e) => e.stopPropagation()}
                              style={{ paddingTop: 15 }}
                            >
                              <input
                                type="checkbox"
                                className="compare-check"
                                checked={isSelected}
                                disabled={compareDisabled}
                                onChange={() => handleToggleCompare(company.cin)}
                                aria-label={`Select ${company.name} to compare`}
                                title={
                                  compareDisabled
                                    ? 'You can compare up to 3 companies'
                                    : 'Compare side-by-side'
                                }
                              />
                            </td>

                            <td>
                              <div className="company-cell-title">
                                <HighlightText
                                  text={company.name}
                                  terms={
                                    res.matchedField === 'name' ? res.highlightTerms : []
                                  }
                                />
                              </div>

                              {company.oldName && (
                                <div className="old-name-line">
                                  <History size={12} aria-hidden="true" />
                                  <span>
                                    Formerly{' '}
                                    <HighlightText
                                      text={company.oldName}
                                      terms={
                                        res.matchedField === 'old_name'
                                          ? res.highlightTerms
                                          : []
                                      }
                                    />
                                  </span>
                                </div>
                              )}

                              <div className="company-cell-sub">
                                <span>{company.entityType}</span>
                                {res.matchLabel && (
                                  <span
                                    className={`match-tag ${getMatchTagClass(res)}`}
                                    title={res.explanation}
                                  >
                                    {res.matchLabel}
                                  </span>
                                )}
                                {res.sameNameCount > 1 && (
                                  <span
                                    className="twin-badge"
                                    title={`${res.sameNameCount} companies in the registry share this exact name`}
                                  >
                                    <Layers size={11} aria-hidden="true" />
                                    {res.hasTwinInResults
                                      ? `${res.sameNameCount} share name`
                                      : `1 of ${res.sameNameCount} named`}
                                  </span>
                                )}
                              </div>
                            </td>

                            <td>
                              <div className="cin-wrap">
                                <span className="cin-code">
                                  <HighlightText
                                    text={company.cin}
                                    terms={
                                      res.matchedField === 'cin' ? res.highlightTerms : []
                                    }
                                  />
                                </span>
                                <button
                                  type="button"
                                  className={`copy-icon-btn ${isCopied ? 'is-copied' : ''}`}
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleCopyCin(company.cin);
                                  }}
                                  aria-label={`Copy CIN ${company.cin}`}
                                  title={isCopied ? 'Copied!' : 'Copy CIN'}
                                >
                                  {isCopied ? <Check size={13} /> : <Copy size={13} />}
                                </button>
                              </div>
                            </td>

                            <td>
                              <div className="cell-primary">{company.state}</div>
                              <div className="cell-secondary mono">{company.rocStateCode}</div>
                            </td>

                            <td>
                              <StatusBadge status={company.status} />
                            </td>

                            <td>
                              <div className="cell-primary tabular">
                                {formatDate(company.incorporated)}
                              </div>
                              <div className="cell-secondary tabular">
                                {formatCompanyAge(company.incorporated)}
                              </div>
                            </td>

                            <td className="num">
                              <div className="cell-primary tabular">
                                {formatCapitalShort(company.paidUpCapitalInr)}
                              </div>
                              <div className="cell-secondary">Paid-up</div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Card Stack */}
                <div className="mobile-cards">
                  {pagedResults.map((res) => {
                    const { company } = res;
                    const isSelected = compareCins.includes(company.cin);
                    const isCopied = copiedCin === company.cin;
                    const compareDisabled = !isSelected && compareCins.length >= MAX_COMPARE;

                    return (
                      <article
                        key={company.cin}
                        className={`company-card ${isSelected ? 'is-selected' : ''}`}
                        onClick={() => setActiveCin(company.cin)}
                      >
                        <div className="card-header">
                          <h3 className="card-title">
                            <HighlightText
                              text={company.name}
                              terms={res.matchedField === 'name' ? res.highlightTerms : []}
                            />
                          </h3>
                          <StatusBadge status={company.status} />
                        </div>

                        {company.oldName && (
                          <div className="old-name-line" style={{ marginTop: 6 }}>
                            <History size={12} aria-hidden="true" />
                            <span>
                              Formerly{' '}
                              <HighlightText
                                text={company.oldName}
                                terms={
                                  res.matchedField === 'old_name' ? res.highlightTerms : []
                                }
                              />
                            </span>
                          </div>
                        )}

                        <div className="card-tags">
                          <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                            {company.entityType}
                          </span>
                          {res.matchLabel && (
                            <span className={`match-tag ${getMatchTagClass(res)}`}>
                              {res.matchLabel}
                            </span>
                          )}
                          {res.sameNameCount > 1 && (
                            <span className="twin-badge">
                              <Layers size={11} aria-hidden="true" />
                              {res.sameNameCount} share name
                            </span>
                          )}
                        </div>

                        <div className="card-cin-row" onClick={(e) => e.stopPropagation()}>
                          <span className="cin-code" style={{ fontSize: 12 }}>
                            <HighlightText
                              text={company.cin}
                              terms={res.matchedField === 'cin' ? res.highlightTerms : []}
                            />
                          </span>
                          <button
                            type="button"
                            className={`copy-icon-btn ${isCopied ? 'is-copied' : ''}`}
                            onClick={() => handleCopyCin(company.cin)}
                            aria-label={`Copy CIN ${company.cin}`}
                          >
                            {isCopied ? <Check size={14} /> : <Copy size={14} />}
                          </button>
                        </div>

                        <div className="card-grid">
                          <div>
                            <div className="card-metric-label">State</div>
                            <div className="card-metric-value">{company.state}</div>
                          </div>
                          <div>
                            <div className="card-metric-label">Capital</div>
                            <div className="card-metric-value tabular">
                              {formatCapitalShort(company.paidUpCapitalInr)}
                            </div>
                          </div>
                          <div>
                            <div className="card-metric-label">Incorporated</div>
                            <div className="card-metric-value tabular">
                              {formatDate(company.incorporated)}
                            </div>
                          </div>
                        </div>

                        <div className="card-footer">
                          <span
                            style={{
                              fontSize: 12,
                              color: 'var(--brand-600)',
                              fontWeight: 600,
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 4,
                            }}
                          >
                            <Info size={13} />
                            View details
                          </span>
                          <button
                            type="button"
                            className={`card-compare-btn ${isSelected ? 'is-selected' : ''}`}
                            disabled={compareDisabled}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleCompare(company.cin);
                            }}
                          >
                            <GitCompareArrows size={13} />
                            {isSelected ? 'Comparing' : 'Compare'}
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                  <nav className="pagination" aria-label="Search results pagination">
                    <div className="pagination-info tabular">
                      Page <strong>{safePage}</strong> of <strong>{totalPages}</strong>
                    </div>
                    <div className="pagination-controls">
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={safePage <= 1}
                        onClick={() => {
                          setPage((p) => Math.max(1, p - 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        <ChevronLeft size={15} />
                        Previous
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        disabled={safePage >= totalPages}
                        onClick={() => {
                          setPage((p) => Math.min(totalPages, p + 1));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                      >
                        Next
                        <ChevronRight size={15} />
                      </button>
                    </div>
                  </nav>
                )}
              </>
            )}
          </>
        )}
      </main>

      {/* Floating Compare Tray */}
      {compareCompanies.length > 0 && (
        <div className="compare-tray" role="region" aria-label="Compare selected companies">
          <span className="compare-tray-text tabular">
            {compareCompanies.length} of {MAX_COMPARE} selected
          </span>
          <button
            type="button"
            className="btn btn-primary"
            style={{ height: 32, padding: '0 12px', fontSize: 12, borderRadius: '9999px' }}
            disabled={compareCompanies.length < 2}
            onClick={() => setCompareOpen(true)}
          >
            <GitCompareArrows size={14} />
            {compareCompanies.length < 2 ? 'Pick 1 more to compare' : 'Compare side-by-side'}
          </button>
          <button
            type="button"
            className="btn-clear-tray"
            onClick={() => setCompareCins([])}
          >
            Clear
          </button>
        </div>
      )}

      {/* Company Detail Drawer */}
      <CompanyDetailDrawer
        result={activeResult}
        copiedCin={copiedCin}
        isSelectedForCompare={activeResult ? compareCins.includes(activeResult.company.cin) : false}
        compareFull={compareCins.length >= MAX_COMPARE}
        onClose={() => setActiveCin(null)}
        onCopyCin={handleCopyCin}
        onToggleCompare={handleToggleCompare}
        onSearchExactName={(name) => {
          setFilters({ state: '', status: '' });
          setQuery(name);
        }}
      />

      {/* Side-by-side Comparison Modal */}
      {compareOpen && (
        <CompareModal
          companies={compareCompanies}
          onClose={() => setCompareOpen(false)}
          onRemove={(cin) =>
            setCompareCins((prev) => {
              const next = prev.filter((id) => id !== cin);
              if (next.length < 2) setCompareOpen(false);
              return next;
            })
          }
        />
      )}

      <footer className="footer">
        <div className="footer-inner">
          <span>
            <strong>FileSure</strong> · Synthetic dataset of 600 Indian companies (demo only)
          </span>
          <span>Client-side fuzzy search · Name, former name &amp; CIN</span>
        </div>
      </footer>
    </div>
  );
}
export default App;
