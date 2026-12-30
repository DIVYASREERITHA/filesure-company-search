/**
 * Optimal String Alignment (restricted Damerau-Levenshtein) distance.
 * Treats insertion, deletion, substitution, AND adjacent transposition
 * (e.g., "chnadika" -> "chandika", "treding" -> "trading") as cost 1.
 *
 * Includes early-exit row-minimum guard so impossible matches bail out fast.
 */
export function damerauLevenshtein(a: string, b: string, maxDist = Infinity): number {
  const la = a.length;
  const lb = b.length;

  if (a === b) return 0;
  if (Math.abs(la - lb) > maxDist) return maxDist + 1;
  if (la === 0) return lb;
  if (lb === 0) return la;

  const prevPrev = new Array<number>(lb + 1);
  let prev = new Array<number>(lb + 1);
  let curr = new Array<number>(lb + 1);

  for (let j = 0; j <= lb; j++) prev[j] = j;

  for (let i = 1; i <= la; i++) {
    curr[0] = i;
    let rowMin = curr[0];
    const ca = a.charCodeAt(i - 1);

    for (let j = 1; j <= lb; j++) {
      const cb = b.charCodeAt(j - 1);
      const cost = ca === cb ? 0 : 1;

      let best = prev[j] + 1; // deletion
      const ins = curr[j - 1] + 1; // insertion
      const sub = prev[j - 1] + cost; // substitution
      if (ins < best) best = ins;
      if (sub < best) best = sub;

      if (
        i > 1 &&
        j > 1 &&
        ca === b.charCodeAt(j - 2) &&
        a.charCodeAt(i - 2) === cb
      ) {
        const trans = prevPrev[j - 2] + 1;
        if (trans < best) best = trans;
      }

      curr[j] = best;
      if (best < rowMin) rowMin = best;
    }

    if (rowMin > maxDist) return maxDist + 1;

    // Rotate rows without allocating new arrays
    for (let j = 0; j <= lb; j++) prevPrev[j] = prev[j];
    const tmp = prev;
    prev = curr;
    curr = tmp;
  }

  return prev[lb];
}

/**
 * Allowed edit distance scaled gently by word length so short words don't
 * produce noisy false positives while longer brand names tolerate 2 typos.
 */
export function maxEditsForLength(len: number): number {
  if (len <= 2) return 0;
  if (len <= 4) return 1;
  if (len <= 8) return 2;
  return 3;
}

/**
 * Normalized similarity score in [0, 1] for a single query token vs a target token.
 * Evaluates exact, prefix, substring, and Damerau-Levenshtein fuzzy similarity.
 */
export function scoreTokenMatch(
  queryToken: string,
  targetToken: string
): { score: number; kind: 'exact' | 'prefix' | 'substring' | 'fuzzy' | 'none'; distance: number } {
  if (queryToken === targetToken) {
    return { score: 1.0, kind: 'exact', distance: 0 };
  }

  // Prefix match (great for type-as-you-go: "vasund" -> "vasundhra")
  if (queryToken.length >= 3 && targetToken.startsWith(queryToken)) {
    const ratio = queryToken.length / targetToken.length;
    return { score: 0.86 + 0.12 * ratio, kind: 'prefix', distance: 0 };
  }

  // Target is a prefix of a slightly over-typed query token (e.g. "agroo" -> "agro")
  if (targetToken.length >= 4 && queryToken.startsWith(targetToken) && queryToken.length - targetToken.length <= 2) {
    return { score: 0.82, kind: 'fuzzy', distance: queryToken.length - targetToken.length };
  }

  // Fuzzy match via Damerau-Levenshtein
  const maxLen = Math.max(queryToken.length, targetToken.length);
  const maxDist = maxEditsForLength(maxLen);
  if (maxDist > 0) {
    const dist = damerauLevenshtein(queryToken, targetToken, maxDist);
    if (dist <= maxDist) {
      const sim = 1 - dist / maxLen;
      // Only accept if similarity is meaningfully high
      if (sim >= 0.55) {
        return { score: 0.55 + 0.35 * sim, kind: 'fuzzy', distance: dist };
      }
    }
  }

  // Substring match inside longer words (e.g. "peak" inside "bluepeak", "field" inside "lotusfield")
  if (queryToken.length >= 4 && targetToken.includes(queryToken)) {
    const ratio = queryToken.length / targetToken.length;
    return { score: 0.62 + 0.2 * ratio, kind: 'substring', distance: 0 };
  }

  return { score: 0, kind: 'none', distance: Infinity };
}
