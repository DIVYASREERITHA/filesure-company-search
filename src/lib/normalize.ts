/**
 * Normalization helpers tailored for Indian corporate names and CINs.
 *
 * Handles:
 *  - Case folding & accent stripping
 *  - Parenthetical "(India)" -> "india"
 *  - Punctuation cleanup ("Pvt. Ltd." -> "private limited")
 *  - Common Indian legal abbreviations ("pvt", "ltd", "p ltd", "co", "corp")
 *  - Separating distinctive brand/sector tokens from legal boilerplate
 */

const TOKEN_ABBREVIATIONS: Record<string, string> = {
  pvt: 'private',
  priv: 'private',
  prvt: 'private',
  pte: 'private',
  ltd: 'limited',
  lmtd: 'limited',
  lim: 'limited',
  co: 'company',
  corp: 'corporation',
  inc: 'incorporated',
  ind: 'india',
  intl: 'international',
  tech: 'technology',
  infra: 'infra',
  log: 'logistics',
  hc: 'healthcare',
  chem: 'chemicals',
  pkg: 'packaging',
  elec: 'electricals',
  sw: 'software',
};

export const BOILERPLATE_TOKENS = new Set([
  'private',
  'limited',
  'india',
  'company',
  'corporation',
  'and',
  'the',
  'of',
  'p',
  'l',
]);

/**
 * Strip diacritics, normalize punctuation and whitespace, and lowercase.
 */
export function basicClean(input: string): string {
  return input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Compact alphanumeric key for CIN comparisons (ignores spaces, dashes, punctuation).
 */
export function compactCin(input: string): string {
  return input.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

/**
 * Full canonical normalization for Indian company names.
 * E.g. "Quillon Agro (India) Pvt. Ltd." -> "quillon agro india private limited"
 */
export function normalizeCompanyName(input: string): string {
  const cleaned = basicClean(input);
  if (!cleaned) return '';

  const rawTokens = cleaned.split(' ');
  const normalized: string[] = [];

  for (let i = 0; i < rawTokens.length; i++) {
    const token = rawTokens[i];
    // Expand "p ltd" -> "private limited"
    if (token === 'p' && rawTokens[i + 1] && (rawTokens[i + 1] === 'ltd' || rawTokens[i + 1] === 'limited')) {
      normalized.push('private');
      continue;
    }
    normalized.push(TOKEN_ABBREVIATIONS[token] ?? token);
  }

  return normalized.join(' ');
}

/**
 * Returns normalized tokens with legal boilerplate removed (brand + sector words).
 * E.g. "Everline Foods Pvt Ltd" -> ["everline", "foods"]
 */
export function getDistinctiveTokens(normalizedName: string): string[] {
  if (!normalizedName) return [];
  return normalizedName.split(' ').filter((t) => t.length > 0 && !BOILERPLATE_TOKENS.has(t));
}

/**
 * Canonical grouping key for detecting near-twin companies across the registry.
 * "Indrayani Packaging (India) Private Limited" and
 * "Indrayani Packaging India Private Limited" share the same group key.
 */
export function getTwinGroupKey(name: string): string {
  return normalizeCompanyName(name);
}

/**
 * Heuristic check for whether a query looks like a CIN (full or partial) or
 * registration number so we can prioritize and explain CIN matching cleanly.
 */
export function looksLikeCinQuery(raw: string): boolean {
  const compact = compactCin(raw);
  if (compact.length < 4) return false;
  // Full or prefix of MCA CIN: starts with U/L followed by digits
  if (/^[UL]\d{2,}/.test(compact)) return true;
  // Purely numeric registration serial (4-6 digits)
  if (/^\d{4,6}$/.test(compact)) return true;
  // Contains PTC/PLC combined with digits
  if (/(PTC|PLC)\d*/.test(compact) && /\d/.test(compact)) return true;
  // Mixed letters & digits with length >= 6 and at least 3 digits
  const digitCount = (compact.match(/\d/g) ?? []).length;
  return compact.length >= 6 && digitCount >= 3;
}
