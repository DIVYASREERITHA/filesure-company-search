import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parseCompaniesCsv } from '../csv.ts';
import { buildSearchIndex, MAX_QUERY_LENGTH, searchCompanies } from '../searchEngine.ts';

const csvPath = resolve(process.cwd(), 'public/data/companies.csv');
const csvText = readFileSync(csvPath, 'utf-8');
const companies = parseCompaniesCsv(csvText);
const index = buildSearchIndex(companies);

const noFilters = { state: '', status: '' };

describe('FileSure CSV integrity', () => {
  it('loads all 600 companies with valid decoded CIN metadata', () => {
    expect(companies).toHaveLength(600);
    expect(index.oldNameCount).toBe(90);
    expect(index.states).toHaveLength(10);
    expect(index.statuses).toEqual([
      'Active',
      'Amalgamated',
      'Under Liquidation',
      'Strike Off',
    ]);
    const first = companies.find((c) => c.cin === 'U63241UP2023PTC100000');
    expect(first).toBeDefined();
    expect(first?.entityType).toBe('Private Limited');
    expect(first?.rocStateCode).toBe('UP');
    expect(first?.regNumber).toBe('100000');
  });
});

describe('CIN lookup', () => {
  it('finds exact CIN regardless of case or spaces', () => {
    const res = searchCompanies(index, 'u63241 up 2023 ptc 100000', noFilters);
    expect(res.results[0]?.company.cin).toBe('U63241UP2023PTC100000');
    expect(res.results[0]?.matchedField).toBe('cin');
    expect(res.results[0]?.tier).toBe('exact-cin');
  });

  it('finds company by 6-digit registration number', () => {
    const res = searchCompanies(index, '100685', noFilters);
    expect(res.results[0]?.company.cin).toBe('U16488TG1997PTC100685');
  });

  it('recovers from a 1-character typo in a full CIN', () => {
    const res = searchCompanies(index, 'U63241UP2023PTC100009', noFilters);
    expect(res.results[0]?.company.cin).toBe('U63241UP2023PTC100000');
    expect(res.results[0]?.matchLabel).toBe('Similar CIN');
  });
});

describe('Old name & abbreviation handling', () => {
  it('matches former name with Pvt Ltd abbreviation cleanly without sector noise', () => {
    const res = searchCompanies(index, 'Everline Foods Pvt Ltd', noFilters);
    const match = res.results.find((r) => r.company.cin === 'U91543WB1991PTC100411');
    expect(match).toBeDefined();
    expect(match?.matchedField).toBe('old_name');
    expect(match?.matchLabel).toBe('Former name');
    expect(res.results.length).toBeLessThanOrEqual(5);
  });

  it('ranks current name match above former name match when both exist', () => {
    const res = searchCompanies(index, 'Udayan Healthcare Limited', noFilters);
    expect(res.results[0]?.company.name).toBe('Udayan Healthcare Limited');
    expect(res.results[0]?.matchedField).toBe('name');
    const former = res.results.find((r) => r.company.cin === 'U86586MH2014PLC102740');
    expect(former).toBeDefined();
    expect(former?.matchedField).toBe('old_name');
  });

  it('normalizes (India) parentheses seamlessly', () => {
    const res = searchCompanies(index, 'Girnar Infra India Limited', noFilters);
    const match = res.results.find((r) => r.company.name === 'Girnar Infra (India) Limited');
    expect(match).toBeDefined();
    expect(match?.tier).toBe('exact-name');
  });
});

describe('Typo tolerance & fuzzy matching', () => {
  it('catches transpositions and missing letters', () => {
    const res = searchCompanies(index, 'Chnadika Texiles', noFilters);
    expect(res.results.length).toBeGreaterThan(0);
    expect(res.results[0]?.company.name).toContain('Chandika Textiles');
    expect(res.topCorrections.length).toBeGreaterThan(0);
  });

  it('catches phonetic/vowel mistakes like Vasundra and Kaverya', () => {
    const r1 = searchCompanies(index, 'Vasundra Chemcals', noFilters);
    expect(r1.results[0]?.company.name).toContain('Vasundhra Chemicals');

    const r2 = searchCompanies(index, 'Kaverya Tradng', noFilters);
    expect(r2.results[0]?.company.name).toContain('Kaveriya Trading');
  });

  it('handles split words like "Blue Peak" -> "Bluepeak"', () => {
    const res = searchCompanies(index, 'Blue Peak Software', noFilters);
    expect(res.results[0]?.company.name).toContain('Bluepeak Software');
  });

  it('handles US spelling "Harborly" -> "Harbourly"', () => {
    const res = searchCompanies(index, 'Harborly Agro', noFilters);
    expect(res.results[0]?.company.name).toContain('Harbourly Agro');
  });
});

describe('Near-twins & filtering', () => {
  it('flags exact near-twin groups in results', () => {
    const res = searchCompanies(index, 'Manthan Logistics Private Limited', noFilters);
    const exactTwins = res.results.filter(
      (r) => r.company.name === 'Manthan Logistics Private Limited'
    );
    expect(exactTwins).toHaveLength(5);
    expect(exactTwins.every((r) => r.hasTwinInResults)).toBe(true);
    expect(exactTwins.every((r) => r.sameNameCount === 5)).toBe(true);
  });

  it('filters by state and status and reports hidden matches when zero results match', () => {
    const res = searchCompanies(index, 'Everline Foods Pvt Ltd', {
      state: 'Gujarat',
      status: 'Active',
    });
    expect(res.totalMatches).toBe(0);
    expect(res.unfilteredMatchCount).toBeGreaterThan(0);
    expect(res.hiddenByStateCount).toBeGreaterThan(0);
  });
});

describe('Edge cases', () => {
  it('treats empty or whitespace-only queries as full browse mode', () => {
    const res = searchCompanies(index, '     ', noFilters);
    expect(res.queryMeta.isEmpty).toBe(true);
    expect(res.totalMatches).toBe(600);
  });

  it('returns zero results with suggestions for nonsense queries', () => {
    const res = searchCompanies(index, 'zzzzxqwertymnbvc', noFilters);
    expect(res.totalMatches).toBe(0);
    expect(res.suggestions.length).toBeGreaterThan(0);
  });

  it('safely handles special regex characters without throwing', () => {
    expect(() =>
      searchCompanies(index, '((.*+?^${}|[]\\))', noFilters)
    ).not.toThrow();
  });

  it('gracefully truncates very long queries', () => {
    const veryLong = 'Chandika Textiles '.repeat(30);
    const res = searchCompanies(index, veryLong, noFilters);
    expect(res.queryMeta.wasTruncated).toBe(true);
    expect(res.queryMeta.effective.length).toBeLessThanOrEqual(MAX_QUERY_LENGTH);
  });

  it('returns zero results for unrelated real-world company names', () => {
    for (const q of ['Reliance Industries', 'Infosys Limited', 'Tata Consultancy Services']) {
      const res = searchCompanies(index, q, noFilters);
      expect(res.totalMatches).toBe(0);
      expect(res.suggestions.length).toBeGreaterThan(0);
    }
  });

  it('surfaces brand matches rather than unrelated sector matches when brand+sector combo does not exist', () => {
    const res = searchCompanies(index, 'Chandika Logistics', noFilters);
    expect(res.totalMatches).toBeGreaterThan(0);
    expect(res.results.every((r) => /chandika/i.test(r.company.name) || /chandika/i.test(r.company.oldName ?? ''))).toBe(true);
  });

  it('matches US spelling on a former name (Harborly Electricals)', () => {
    const res = searchCompanies(index, 'Harborly Electricals', noFilters);
    const oldMatch = res.results.find((r) => r.company.cin === 'U16488TG1997PTC100685');
    expect(oldMatch).toBeDefined();
    expect(oldMatch?.matchedField).toBe('old_name');
  });

  it('matches split brand + sector queries like "West Brooke Steels"', () => {
    const res = searchCompanies(index, 'West Brooke Steels', noFilters);
    expect(res.totalMatches).toBeGreaterThan(0);
    expect(res.results[0]?.company.name).toContain('Westbrooke Steels');
  });

  it('handles mid-CIN substring lookup (TG1997PTC)', () => {
    const res = searchCompanies(index, 'TG1997PTC', noFilters);
    expect(res.totalMatches).toBeGreaterThan(0);
    expect(res.results[0]?.company.cin).toContain('TG1997PTC');
  });

  it('handles boilerplate-only query (pvt ltd) without crashing', () => {
    const res = searchCompanies(index, 'pvt ltd', noFilters);
    expect(res.totalMatches).toBeGreaterThan(0);
  });
});
