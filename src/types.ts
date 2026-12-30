export type CompanyStatus =
  | 'Active'
  | 'Strike Off'
  | 'Amalgamated'
  | 'Under Liquidation';

export interface Company {
  cin: string;
  name: string;
  oldName: string | null;
  state: string;
  incorporated: string; // YYYY-MM-DD
  incorporatedYear: number;
  status: CompanyStatus;
  paidUpCapitalInr: number;
  entityType: 'Private Limited' | 'Public Limited' | 'Other';
  entityCode: string; // PTC | PLC | etc.
  listingStatus: 'Unlisted' | 'Listed' | 'Unknown';
  nicCode: string;
  rocStateCode: string;
  regNumber: string;
}

export interface IndexedCompany {
  company: Company;
  cinCompact: string;
  cinRegNumber: string;
  nameNormalized: string;
  nameDistinctive: string;
  nameTokens: string[];
  nameDistinctiveTokens: string[];
  oldNameNormalized: string;
  oldNameDistinctive: string;
  oldNameTokens: string[];
  oldNameDistinctiveTokens: string[];
  nameGroupKey: string;
  nameGroupCount: number;
  nameGroupStates: string[];
}

export type MatchField = 'cin' | 'name' | 'old_name';

export type MatchTier =
  | 'exact-cin'
  | 'exact-name'
  | 'exact-old-name'
  | 'cin-match'
  | 'name-match'
  | 'old-name-match'
  | 'fuzzy-match';

export interface TypoCorrection {
  from: string;
  to: string;
}

export interface SearchResult {
  company: Company;
  score: number;
  tier: MatchTier;
  matchedField: MatchField;
  matchLabel: string;
  /** Tokens from the company name / old name / CIN to visually highlight */
  highlightTerms: string[];
  /** Friendly spelling adjustments made during matching */
  typoCorrections: TypoCorrection[];
  /** Total companies in the dataset with the exact same normalized name */
  sameNameCount: number;
  /** True when another company in the current result set shares this normalized name */
  hasTwinInResults: boolean;
  /** Distinct explanation string for CAs / interview tracing */
  explanation: string;
}

export type SortOption = 'relevance' | 'name-asc' | 'incorporated-desc' | 'incorporated-asc' | 'capital-desc';

export interface SearchFilters {
  state: string; // '' means all
  status: string; // '' means all
}

export interface Suggestion {
  query: string;
  reason: string;
}

export interface QueryMeta {
  raw: string;
  effective: string;
  isEmpty: boolean;
  wasTruncated: boolean;
  maxLength: number;
  looksLikeCin: boolean;
}

export interface SearchResponse {
  results: SearchResult[];
  totalMatches: number;
  unfilteredMatchCount: number;
  /** Active filter count breakdown when current filters hide matches */
  hiddenByStateCount: number;
  hiddenByStatusCount: number;
  /** Facet counts computed from the matches BEFORE applying that specific facet */
  stateCounts: Record<string, number>;
  statusCounts: Record<string, number>;
  queryMeta: QueryMeta;
  suggestions: Suggestion[];
  elapsedMs: number;
  /** Spelling corrections applied across top matches (for a subtle banner) */
  topCorrections: TypoCorrection[];
  /** True if result set contains multiple companies sharing a normalized name */
  twinGroupsInResults: number;
}
