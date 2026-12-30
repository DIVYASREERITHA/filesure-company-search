import type {
  Company,
  IndexedCompany,
  MatchField,
  MatchTier,
  SearchFilters,
  SearchResponse,
  SearchResult,
  SortOption,
  Suggestion,
  TypoCorrection,
} from '../types.ts';
import { damerauLevenshtein, scoreTokenMatch } from './fuzzy.ts';
import {
  BOILERPLATE_TOKENS,
  compactCin,
  getDistinctiveTokens,
  getTwinGroupKey,
  looksLikeCinQuery,
  normalizeCompanyName,
} from './normalize.ts';

export const MAX_QUERY_LENGTH = 120;
const MAX_QUERY_TOKENS = 12;

export interface SearchIndex {
  items: IndexedCompany[];
  states: string[];
  statuses: string[];
  vocabulary: string[]; // distinctive brands + sectors for "Did you mean?"
  brands: string[];
  sectors: string[];
  exampleCompanies: Company[];
  totalCount: number;
  oldNameCount: number;
  duplicateNameGroups: number;
}

/**
 * Pre-computes normalized tokens, CIN forms, and near-twin group metadata
 * once when companies.csv loads so every keystroke search finishes in ~1-3 ms.
 */
export function buildSearchIndex(companies: Company[]): SearchIndex {
  const groupCounts = new Map<string, number>();
  const groupStates = new Map<string, Set<string>>();

  for (const c of companies) {
    const key = getTwinGroupKey(c.name);
    groupCounts.set(key, (groupCounts.get(key) ?? 0) + 1);
    let set = groupStates.get(key);
    if (!set) {
      set = new Set();
      groupStates.set(key, set);
    }
    set.add(c.state);
  }

  const stateSet = new Set<string>();
  const statusSet = new Set<string>();
  const brandSet = new Set<string>();
  const sectorSet = new Set<string>();
  const vocabSet = new Set<string>();
  let oldNameCount = 0;

  const items: IndexedCompany[] = companies.map((company) => {
    stateSet.add(company.state);
    statusSet.add(company.status);
    if (company.oldName) oldNameCount++;

    const nameNormalized = normalizeCompanyName(company.name);
    const nameTokens = nameNormalized ? nameNormalized.split(' ') : [];
    const nameDistinctiveTokens = getDistinctiveTokens(nameNormalized);

    if (nameDistinctiveTokens[0]) brandSet.add(nameDistinctiveTokens[0]);
    if (nameDistinctiveTokens[1]) sectorSet.add(nameDistinctiveTokens[1]);
    for (const tok of nameDistinctiveTokens) vocabSet.add(tok);

    const oldNameNormalized = company.oldName ? normalizeCompanyName(company.oldName) : '';
    const oldNameTokens = oldNameNormalized ? oldNameNormalized.split(' ') : [];
    const oldNameDistinctiveTokens = getDistinctiveTokens(oldNameNormalized);
    for (const tok of oldNameDistinctiveTokens) vocabSet.add(tok);

    const nameGroupKey = getTwinGroupKey(company.name);

    return {
      company,
      cinCompact: compactCin(company.cin),
      cinRegNumber: company.cin.slice(-6),
      nameNormalized,
      nameDistinctive: nameDistinctiveTokens.join(' '),
      nameTokens,
      nameDistinctiveTokens,
      oldNameNormalized,
      oldNameDistinctive: oldNameDistinctiveTokens.join(' '),
      oldNameTokens,
      oldNameDistinctiveTokens,
      nameGroupKey,
      nameGroupCount: groupCounts.get(nameGroupKey) ?? 1,
      nameGroupStates: Array.from(groupStates.get(nameGroupKey) ?? []).sort(),
    };
  });

  const duplicateNameGroups = Array.from(groupCounts.values()).filter((n) => n > 1).length;

  return {
    items,
    states: Array.from(stateSet).sort(),
    statuses: Array.from(statusSet).sort((a, b) => {
      const order: Record<string, number> = {
        Active: 0,
        Amalgamated: 1,
        'Under Liquidation': 2,
        'Strike Off': 3,
      };
      return (order[a] ?? 99) - (order[b] ?? 99);
    }),
    vocabulary: Array.from(vocabSet).sort(),
    brands: Array.from(brandSet).sort(),
    sectors: Array.from(sectorSet).sort(),
    exampleCompanies: companies.slice(0, 10),
    totalCount: companies.length,
    oldNameCount,
    duplicateNameGroups,
  };
}

interface FieldMatch {
  score: number;
  tier: MatchTier;
  matchLabel: string;
  highlightTerms: string[];
  typoCorrections: TypoCorrection[];
  explanation: string;
  isFullCoverage: boolean;
}

/**
 * Evaluate a query against a company's CIN (exact, prefix, serial suffix,
 * substring, or 1–2 edit typo).
 */
function matchCin(indexed: IndexedCompany, compactQuery: string, looksCin: boolean): FieldMatch | null {
  if (compactQuery.length < 3) return null;
  const { cinCompact, cinRegNumber, company } = indexed;

  if (compactQuery === cinCompact) {
    return {
      score: 1000,
      tier: 'exact-cin',
      matchLabel: 'Exact CIN',
      highlightTerms: [company.cin],
      typoCorrections: [],
      explanation: `Exact match on CIN ${company.cin}`,
      isFullCoverage: true,
    };
  }

  // Matches the 6-digit registration number at the end
  if (compactQuery.length >= 4 && cinRegNumber === compactQuery) {
    return {
      score: 800,
      tier: 'cin-match',
      matchLabel: 'Reg. No. match',
      highlightTerms: [compactQuery],
      typoCorrections: [],
      explanation: `Matches registration serial ${compactQuery} in CIN`,
      isFullCoverage: true,
    };
  }

  // Prefix match on CIN (e.g. "U63241UP2023")
  if (compactQuery.length >= 4 && cinCompact.startsWith(compactQuery)) {
    const ratio = compactQuery.length / cinCompact.length;
    return {
      score: 710 + Math.round(ratio * 80),
      tier: 'cin-match',
      matchLabel: 'Partial CIN',
      highlightTerms: [compactQuery],
      typoCorrections: [],
      explanation: `CIN starts with ${compactQuery}`,
      isFullCoverage: true,
    };
  }

  // Substring match inside CIN (e.g. "10000" or "2023PTC" or "MH1999")
  if (compactQuery.length >= 4 && cinCompact.includes(compactQuery)) {
    const ratio = compactQuery.length / cinCompact.length;
    return {
      score: 640 + Math.round(ratio * 80),
      tier: 'cin-match',
      matchLabel: 'Partial CIN',
      highlightTerms: [compactQuery],
      typoCorrections: [],
      explanation: `CIN contains "${compactQuery}"`,
      isFullCoverage: true,
    };
  }

  // Typo-tolerant CIN match for full-ish CIN queries (1–2 edits off)
  if (looksCin && compactQuery.length >= 14 && Math.abs(compactQuery.length - cinCompact.length) <= 2) {
    const dist = damerauLevenshtein(compactQuery, cinCompact, 2);
    if (dist <= 2) {
      return {
        score: 760 - dist * 55,
        tier: 'cin-match',
        matchLabel: 'Similar CIN',
        highlightTerms: [company.cin],
        typoCorrections: [{ from: compactQuery, to: company.cin }],
        explanation: `Closest CIN (${dist} character${dist === 1 ? '' : 's'} different)`,
        isFullCoverage: true,
      };
    }
  }

  return null;
}

/**
 * Evaluate a normalized query against either current name or former name.
 */
function matchTextName(
  queryNorm: string,
  queryTokens: string[],
  queryDistinctive: string[],
  targetNorm: string,
  targetDistinctive: string[],
  targetAllTokens: string[],
  isOldName: boolean
): FieldMatch | null {
  if (!targetNorm || !queryNorm) return null;

  const baseExactTier: MatchTier = isOldName ? 'exact-old-name' : 'exact-name';
  const basePartialTier: MatchTier = isOldName ? 'old-name-match' : 'name-match';
  const fieldWord = isOldName ? 'former name' : 'name';

  // 1. Exact canonical match (handles Pvt Ltd <-> Private Limited, (India) <-> India)
  if (queryNorm === targetNorm) {
    return {
      score: isOldName ? 820 : 900,
      tier: baseExactTier,
      matchLabel: isOldName ? 'Former name' : 'Exact name',
      highlightTerms: targetDistinctive,
      typoCorrections: [],
      explanation: `Exact match on ${fieldWord} (ignoring punctuation & legal abbreviations)`,
      isFullCoverage: true,
    };
  }

  // 2. Exact match on distinctive brand + sector words (e.g. "everline foods" -> "Everline Foods Pvt Ltd")
  const targetDistinctiveStr = targetDistinctive.join(' ');
  const queryDistinctiveStr = queryDistinctive.join(' ');
  if (queryDistinctive.length > 0 && queryDistinctiveStr === targetDistinctiveStr) {
    return {
      score: isOldName ? 790 : 870,
      tier: baseExactTier,
      matchLabel: isOldName ? 'Former name' : 'Exact name',
      highlightTerms: targetDistinctive,
      typoCorrections: [],
      explanation: `Matches full ${fieldWord} core words`,
      isFullCoverage: true,
    };
  }

  // 3. Boilerplate-only query (e.g. user literally types "private limited" or "india")
  if (queryDistinctive.length === 0) {
    const allPresent = queryTokens.every((qt) => targetAllTokens.includes(qt));
    if (!allPresent) return null;
    return {
      score: isOldName ? 260 : 320,
      tier: basePartialTier,
      matchLabel: isOldName ? 'Former name' : 'Legal suffix',
      highlightTerms: queryTokens,
      typoCorrections: [],
      explanation: `Contains "${queryTokens.join(' ')}" in ${fieldWord}`,
      isFullCoverage: true,
    };
  }

  // 4. Token-level scoring with joined-pair recovery (e.g. "blue peek" -> "bluepeak")
  const usedTargetIdx = new Set<number>();
  const matchedHighlight = new Set<string>();
  const corrections: TypoCorrection[] = [];

  let matchedWeight = 0;
  let totalQueryWeight = 0;
  let exactOrPrefixCount = 0;
  let fuzzyCount = 0;
  let matchedCount = 0;

  let qi = 0;
  while (qi < queryDistinctive.length) {
    const qt = queryDistinctive[qi];
    totalQueryWeight += 1;

    // Try combining current + next query token against a single target token ("blue"+"peek" -> "bluepeak")
    let bestJoinedScore = 0;
    let bestJoinedIdx = -1;
    let bestJoinedToken = '';
    if (qi + 1 < queryDistinctive.length) {
      const joined = qt + queryDistinctive[qi + 1];
      for (let ti = 0; ti < targetDistinctive.length; ti++) {
        if (usedTargetIdx.has(ti)) continue;
        const tt = targetDistinctive[ti];
        if (Math.abs(joined.length - tt.length) <= 2 && tt.length >= 6) {
          const res = scoreTokenMatch(joined, tt);
          if (res.score >= 0.8 && res.score > bestJoinedScore) {
            bestJoinedScore = res.score;
            bestJoinedIdx = ti;
            bestJoinedToken = tt;
          }
        }
      }
    }

    // Score single token
    let bestScore = 0;
    let bestKind: 'exact' | 'prefix' | 'substring' | 'fuzzy' | 'none' = 'none';
    let bestIdx = -1;
    let bestTargetToken = '';

    for (let ti = 0; ti < targetDistinctive.length; ti++) {
      if (usedTargetIdx.has(ti)) continue;
      const tt = targetDistinctive[ti];
      const res = scoreTokenMatch(qt, tt);
      if (res.score > bestScore) {
        bestScore = res.score;
        bestKind = res.kind;
        bestIdx = ti;
        bestTargetToken = tt;
      }
    }

    // Prefer joined match if it cleanly beats single match
    if (bestJoinedIdx !== -1 && bestJoinedScore >= 0.82 && bestJoinedScore > bestScore + 0.05) {
      totalQueryWeight += 1; // consumed second query token too
      matchedWeight += bestJoinedScore * 2;
      matchedCount += 2;
      fuzzyCount += 1;
      usedTargetIdx.add(bestJoinedIdx);
      matchedHighlight.add(bestJoinedToken);
      corrections.push({
        from: `${qt} ${queryDistinctive[qi + 1]}`,
        to: bestJoinedToken,
      });
      qi += 2;
      continue;
    }

    if (bestIdx !== -1 && bestScore > 0) {
      usedTargetIdx.add(bestIdx);
      matchedWeight += bestScore;
      matchedCount += 1;
      matchedHighlight.add(bestTargetToken);

      if (bestKind === 'exact' || bestKind === 'prefix') {
        exactOrPrefixCount += 1;
      } else {
        fuzzyCount += 1;
        if (bestKind === 'fuzzy' && qt !== bestTargetToken) {
          corrections.push({ from: qt, to: bestTargetToken });
        }
      }
    }

    qi += 1;
  }

  if (matchedCount === 0) return null;

  const queryCoverage = matchedCount / queryDistinctive.length;
  const avgScore = matchedWeight / totalQueryWeight;

  // Reject weak partial noise on multi-word queries
  if (queryDistinctive.length >= 2 && matchedCount === 1) {
    // Only keep single-token match from a multi-word query if it is a strong match
    // on a distinctive token (length >= 4), so e.g. "Chandika Logistics" still
    // surfaces Chandika companies clearly below exact matches instead of empty void.
    const matchedSingle = Array.from(matchedHighlight)[0] ?? '';
    if (avgScore < 0.38 || matchedSingle.length < 4) return null;
  }

  // Slight bonus if all boilerplate words requested by user (like "private", "limited") also match
  const queryBoilerplate = queryTokens.filter((t) => BOILERPLATE_TOKENS.has(t));
  let suffixBonus = 0;
  if (queryBoilerplate.length > 0) {
    const bpMatches = queryBoilerplate.filter((bp) => targetAllTokens.includes(bp)).length;
    suffixBonus = (bpMatches / queryBoilerplate.length) * 35;
  }

  // Target completeness bonus (prefer shorter/tighter target when query matches everything)
  const targetCoverage = matchedCount / Math.max(1, targetDistinctive.length);

  // Score band selection
  const allMatched = queryCoverage === 1;
  const hasTypos = fuzzyCount > 0;

  let baseScore: number;
  let tier: MatchTier;
  let matchLabel: string;

  if (allMatched && !hasTypos) {
    baseScore = isOldName ? 560 : 630;
    tier = basePartialTier;
    matchLabel = isOldName ? 'Former name' : exactOrPrefixCount === queryDistinctive.length ? 'Name match' : 'Partial match';
  } else if (allMatched && hasTypos) {
    baseScore = isOldName ? 410 : 480;
    tier = 'fuzzy-match';
    matchLabel = isOldName ? 'Former name (typo)' : 'Spelling match';
  } else {
    baseScore = isOldName ? 220 : 280;
    tier = 'fuzzy-match';
    matchLabel = isOldName ? 'Partial former name' : 'Partial match';
  }

  const finalScore = Math.round(
    baseScore + avgScore * 120 + targetCoverage * 35 + suffixBonus
  );

  const explanationParts: string[] = [];
  if (corrections.length > 0) {
    const corrText = corrections.map((c) => `"${c.from}" → "${c.to}"`).join(', ');
    explanationParts.push(`Adjusted spelling (${corrText}) in ${fieldWord}`);
  } else if (allMatched) {
    explanationParts.push(`Matched all search terms in ${fieldWord}`);
  } else {
    explanationParts.push(`Matched ${matchedCount} of ${queryDistinctive.length} terms in ${fieldWord}`);
  }

  return {
    score: finalScore,
    tier,
    matchLabel,
    highlightTerms: Array.from(matchedHighlight),
    typoCorrections: corrections,
    explanation: explanationParts.join(' · '),
    isFullCoverage: allMatched,
  };
}

function compareResults(a: SearchResult, b: SearchResult, sort: SortOption): number {
  if (sort === 'name-asc') {
    const n = a.company.name.localeCompare(b.company.name);
    return n !== 0 ? n : a.company.cin.localeCompare(b.company.cin);
  }
  if (sort === 'incorporated-desc') {
    const d = b.company.incorporated.localeCompare(a.company.incorporated);
    return d !== 0 ? d : a.company.cin.localeCompare(b.company.cin);
  }
  if (sort === 'incorporated-asc') {
    const d = a.company.incorporated.localeCompare(b.company.incorporated);
    return d !== 0 ? d : a.company.cin.localeCompare(b.company.cin);
  }
  if (sort === 'capital-desc') {
    const c = b.company.paidUpCapitalInr - a.company.paidUpCapitalInr;
    return c !== 0 ? c : a.company.cin.localeCompare(b.company.cin);
  }

  // Default: relevance
  if (b.score !== a.score) return b.score - a.score;

  // For identical relevance scores (e.g. near-twin exact matches), float Active
  // entities ahead so CAs see operating companies first.
  const aActive = a.company.status === 'Active' ? 0 : 1;
  const bActive = b.company.status === 'Active' ? 0 : 1;
  if (aActive !== bActive) return aActive - bActive;

  const n = a.company.name.localeCompare(b.company.name);
  if (n !== 0) return n;
  return a.company.cin.localeCompare(b.company.cin);
}

/**
 * Generates helpful "Did you mean?" suggestions when zero results match.
 */
function generateSuggestions(
  index: SearchIndex,
  queryDistinctive: string[],
  rawLooksCin: boolean
): Suggestion[] {
  const suggestions: Suggestion[] = [];
  const seen = new Set<string>();

  const add = (query: string, reason: string) => {
    const key = query.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    suggestions.push({ query, reason });
  };

  if (rawLooksCin) {
    add('U63241UP2023PTC100000', 'Example full 21-character CIN');
    add('100685', 'Search by last 6-digit registration number');
    return suggestions;
  }

  // Relaxed vocabulary distance check (up to 3 edits) to recover severe typos
  const scored: Array<{ word: string; dist: number; isBrand: boolean }> = [];
  const brandSet = new Set(index.brands);

  for (const qt of queryDistinctive.slice(0, 4)) {
    if (qt.length < 3) continue;
    for (const vocab of index.vocabulary) {
      const maxD = vocab.length >= 7 ? 3 : 2;
      const dist = damerauLevenshtein(qt, vocab, maxD);
      if (dist <= maxD) {
        scored.push({ word: vocab, dist, isBrand: brandSet.has(vocab) });
      }
    }
  }

  scored.sort((a, b) => a.dist - b.dist || Number(b.isBrand) - Number(a.isBrand));
  for (const item of scored) {
    const titleWord = item.word.charAt(0).toUpperCase() + item.word.slice(1);
    add(titleWord, item.isBrand ? 'Similar company name' : 'Similar sector');
    if (suggestions.length >= 4) break;
  }

  // If still empty (total gibberish), provide curated starter searches
  if (suggestions.length === 0) {
    add('Chandika Textiles', 'Multiple similar companies');
    add('Everline Foods Pvt Ltd', 'Former name example');
    add('Bluepeak', 'Browse brand family');
    add('U63241UP2023PTC100000', 'Exact CIN lookup');
  }

  return suggestions;
}

/**
 * Executes the complete search pipeline over the in-memory company index.
 */
export function searchCompanies(
  index: SearchIndex,
  rawQuery: string,
  filters: SearchFilters,
  sort: SortOption = 'relevance'
): SearchResponse {
  const start = typeof performance !== 'undefined' ? performance.now() : Date.now();

  const trimmed = rawQuery.trim();
  const wasTruncated = trimmed.length > MAX_QUERY_LENGTH;
  const effective = wasTruncated ? trimmed.slice(0, MAX_QUERY_LENGTH) : trimmed;
  const isEmpty = effective.length === 0;
  const looksCin = !isEmpty && looksLikeCinQuery(effective);

  // Build candidate matches BEFORE state/status filtering so we can report
  // exact facet counts and "X matches exist outside current filters".
  let allMatches: SearchResult[] = [];
  const fullCoverageCins = new Set<string>();
  let queryDistinctive: string[] = [];

  if (isEmpty) {
    allMatches = index.items.map((item) => ({
      company: item.company,
      score: item.company.status === 'Active' ? 10 : 1,
      tier: 'name-match' as const,
      matchedField: 'name' as const,
      matchLabel: '',
      highlightTerms: [],
      typoCorrections: [],
      sameNameCount: item.nameGroupCount,
      hasTwinInResults: false,
      explanation: 'All companies in registry',
    }));
  } else {
    const compactQuery = compactCin(effective);
    const queryNorm = normalizeCompanyName(effective);
    const queryTokens = queryNorm ? queryNorm.split(' ').slice(0, MAX_QUERY_TOKENS) : [];
    queryDistinctive = getDistinctiveTokens(queryNorm).slice(0, MAX_QUERY_TOKENS);

    for (const item of index.items) {
      let best: (FieldMatch & { field: MatchField }) | null = null;

      // 1. CIN matching
      const cinMatch = matchCin(item, compactQuery, looksCin);
      if (cinMatch) {
        best = { ...cinMatch, field: 'cin' };
      }

      // 2. Current name matching
      if (!looksCin || compactQuery.length < 18) {
        const nameMatch = matchTextName(
          queryNorm,
          queryTokens,
          queryDistinctive,
          item.nameNormalized,
          item.nameDistinctiveTokens,
          item.nameTokens,
          false
        );
        if (nameMatch && (!best || nameMatch.score > best.score)) {
          best = { ...nameMatch, field: 'name' };
        }

        // 3. Old name matching
        if (item.oldNameNormalized) {
          const oldMatch = matchTextName(
            queryNorm,
            queryTokens,
            queryDistinctive,
            item.oldNameNormalized,
            item.oldNameDistinctiveTokens,
            item.oldNameTokens,
            true
          );
          if (oldMatch && (!best || oldMatch.score > best.score)) {
            best = { ...oldMatch, field: 'old_name' };
          }
        }
      }

      if (best) {
        if (best.isFullCoverage) {
          fullCoverageCins.add(item.company.cin);
        }
        allMatches.push({
          company: item.company,
          score: best.score,
          tier: best.tier,
          matchedField: best.field,
          matchLabel: best.matchLabel,
          highlightTerms: best.highlightTerms,
          typoCorrections: best.typoCorrections,
          sameNameCount: item.nameGroupCount,
          hasTwinInResults: false,
          explanation: best.explanation,
        });
      }
    }

    // Precision pruning for multi-word queries:
    // If full-coverage matches exist (e.g., exact/fuzzy match on ALL distinctive
    // words like "Everline" + "Foods", or a CIN match), drop weaker partial-only
    // matches (like unrelated "* Foods" or "Everline *" companies) so CAs see
    // crisp, high-signal results and accurate filter recovery counts.
    if (queryDistinctive.length >= 2 && allMatches.length > 0) {
      if (fullCoverageCins.size > 0) {
        allMatches = allMatches.filter((m) => fullCoverageCins.has(m.company.cin));
      } else {
        // No company matched all words: keep matches on non-sector (brand) tokens
        // so "Chandika Logistics" surfaces Chandika companies rather than every
        // unrelated Logistics company.
        const sectorSet = new Set(index.sectors);
        const nonSectorMatches = allMatches.filter((m) =>
          m.highlightTerms.some((t) => !sectorSet.has(t))
        );
        if (nonSectorMatches.length > 0) {
          allMatches = nonSectorMatches;
        }
      }
    }
  }

  // Facet counts:
  //  - stateCounts reflects counts across states respecting current `status` filter
  //  - statusCounts reflects counts across statuses respecting current `state` filter
  const stateCounts: Record<string, number> = {};
  const statusCounts: Record<string, number> = {};
  for (const s of index.states) stateCounts[s] = 0;
  for (const st of index.statuses) statusCounts[st] = 0;

  let hiddenByStateCount = 0;
  let hiddenByStatusCount = 0;

  for (const res of allMatches) {
    const matchesState = !filters.state || res.company.state === filters.state;
    const matchesStatus = !filters.status || res.company.status === filters.status;

    if (matchesStatus) {
      stateCounts[res.company.state] = (stateCounts[res.company.state] ?? 0) + 1;
    }
    if (matchesState) {
      statusCounts[res.company.status] = (statusCounts[res.company.status] ?? 0) + 1;
    }
    if (!matchesState && matchesStatus) hiddenByStateCount++;
    if (matchesState && !matchesStatus) hiddenByStatusCount++;
  }

  const filtered = allMatches.filter((res) => {
    if (filters.state && res.company.state !== filters.state) return false;
    if (filters.status && res.company.status !== filters.status) return false;
    return true;
  });

  // Sort results
  filtered.sort((a, b) => compareResults(a, b, isEmpty && sort === 'relevance' ? 'name-asc' : sort));

  // Flag near-twin companies appearing together in the filtered result set
  const resultGroupCounts = new Map<string, number>();
  for (const res of filtered) {
    const key = getTwinGroupKey(res.company.name);
    resultGroupCounts.set(key, (resultGroupCounts.get(key) ?? 0) + 1);
  }
  let twinGroupsInResults = 0;
  for (const count of resultGroupCounts.values()) {
    if (count > 1) twinGroupsInResults++;
  }
  for (const res of filtered) {
    const key = getTwinGroupKey(res.company.name);
    res.hasTwinInResults = (resultGroupCounts.get(key) ?? 0) > 1;
  }

  // Collect unique top spelling corrections (only show when top result actually used fuzzy adjustment)
  const topCorrections: TypoCorrection[] = [];
  if (!isEmpty && filtered.length > 0 && filtered[0].typoCorrections.length > 0) {
    const seenCorr = new Set<string>();
    for (const c of filtered[0].typoCorrections) {
      const k = `${c.from}->${c.to}`;
      if (!seenCorr.has(k)) {
        seenCorr.add(k);
        topCorrections.push(c);
      }
    }
  }

  const suggestions =
    filtered.length === 0 && !isEmpty
      ? generateSuggestions(index, queryDistinctive, looksCin)
      : [];

  const end = typeof performance !== 'undefined' ? performance.now() : Date.now();

  return {
    results: filtered,
    totalMatches: filtered.length,
    unfilteredMatchCount: allMatches.length,
    hiddenByStateCount,
    hiddenByStatusCount,
    stateCounts,
    statusCounts,
    queryMeta: {
      raw: rawQuery,
      effective,
      isEmpty,
      wasTruncated,
      maxLength: MAX_QUERY_LENGTH,
      looksLikeCin: looksCin,
    },
    suggestions,
    elapsedMs: Math.max(0.1, Number((end - start).toFixed(2))),
    topCorrections,
    twinGroupsInResults,
  };
}
