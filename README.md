# FileSure — Company Registry Search

A fast, zero-backend company search interface built over FileSure's dataset of **600 synthetic Indian companies** (`public/data/companies.csv`). Designed for CAs, lawyers, and business owners who need to quickly find the right entity — even when typing abbreviations, old names, partial CINs, or spelling mistakes — and confidently tell near-twin companies apart.

## Features

- **Multi-field fuzzy search** across:
  - **Current name** — handles punctuation, `(India)` vs `India`, and abbreviations (`Pvt Ltd` ↔ `Private Limited`, `Co`, `Ind`)
  - **Former name (`old_name`)** — clearly flagged with a `Former name` badge; exact current-name matches rank ahead when an old name matches another company's current name
  - **CIN (21-character MCA number)** — supports exact lookup (case/space-insensitive), prefix lookup, 6-digit registration number lookup, substring match, and 1–2 character typo recovery
  - **Typo tolerance** — Optimal String Alignment (Damerau-Levenshtein) handles insertions, deletions, substitutions, and adjacent transpositions (`Chnadika Texiles` → `Chandika Textiles`), plus split-word recovery (`Blue Peak` → `Bluepeak`)
- **Near-twin disambiguation**:
  - 132 exact duplicate name groups exist in the dataset (e.g., 5 companies named *Manthan Logistics Private Limited*).
  - Every row surfaces **CIN** (copyable), **State & RoC code**, **Status badge**, **Incorporation date & age**, **Paid-up capital (₹ Cr / ₹ L)**, **Entity type**, and **Former name**
  - Select up to **3 companies** for a **side-by-side comparison modal** that highlights differing rows
  - Slide-over **detail drawer** with a 6-segment decoded CIN breakdown and a quick link to view all companies sharing the same name
- **State & status filtering with live facet counts**:
  - Filter by any of the 10 states and 4 statuses (`Active`, `Amalgamated`, `Under Liquidation`, `Strike Off`)
  - Sort by best match, name, incorporation date, or paid-up capital
  - Shareable URL query parameters (`?q=&state=&status=&sort=`)
  - Collapsible filter drawer on mobile screens
- **Actionable empty states & edge cases**:
  - When filters hide matches, shows exact counts outside active filters with one-click clear buttons
  - When nothing matches, suggests close brand/sector alternatives (*Did you mean…*) and search tips
  - Gracefully handles empty/whitespace queries, regex metacharacters, and very long pasted text (120-character cap with notice)

## Architecture

```
public/data/companies.csv      Single source of truth (fetched at runtime)
src/
  types.ts                     Domain types & search contract
  lib/
    csv.ts                     RFC-4180 parser + 21-char Indian CIN decoder
    format.ts                  Indian currency (₹ Cr/L), date, age, CIN segments
    normalize.ts               Case folding, Indian legal suffix expansion, twin keys
    fuzzy.ts                   Damerau-Levenshtein with early exit & token scoring
    searchEngine.ts            Index builder, multi-signal ranker, facet counts, suggestions
    __tests__/
      searchEngine.test.ts     Vitest suite covering CIN, old names, typos, twins, edge cases
  components/
    HighlightText.tsx          Safe React match highlighter (no innerHTML)
    StatusBadge.tsx            Accessible status pills
    EmptyState.tsx             Recovery UI for filtered-out & zero-match searches
    CompanyDetailDrawer.tsx    Master data summary + decoded CIN breakdown
    CompareModal.tsx           Side-by-side near-twin diff table
  App.tsx                      State orchestration, URL sync, keyboard shortcuts, layout
  styles.css                   Design tokens, responsive table/card layout
```

## Search Pipeline (input → ranked results)

1. **Sanitize & detect intent**: Trim, cap length at 120 chars (flagging truncation if exceeded), detect CIN-like queries.
2. **Normalize**: Expand Indian corporate abbreviations (`pvt` → `private`, `ltd` → `limited`, `(india)` → `india`) and separate distinctive tokens (brand/sector) from boilerplate tokens.
3. **Score per field**:
   - `matchCin` — exact (1000), 6-digit registration serial (800), prefix/substring, or 1–2 edit typo.
   - `matchTextName` — exact canonical match (900 current / 820 former), distinctive token match with joined-pair recovery (`blue peek` → `bluepeak`), and Damerau-Levenshtein fuzzy scoring.
4. **Filter & facet**: Compute `stateCounts` and `statusCounts` *before* applying each facet so users always see how many matches live in other states/statuses.
5. **Sort & explain**: Rank by score, floating `Active` entities ahead on exact relevance ties, attach `matchLabel`, `typoCorrections`, `sameNameCount`, and `hasTwinInResults`.
6. **Recover on zero results**: Surface filter-clearing actions if unfiltered matches exist; otherwise generate vocabulary-based *Did you mean* suggestions.

## Local Development

```bash
npm install
npm run dev      # Start local dev server
npm test         # Run unit tests (Vitest)
npm run build    # Type-check and build production bundle to dist/
```

## Deployment

Vite is configured with `base: './'`, so the built `dist/` folder works on both root domains and subpath hosts:

- **Vercel / Netlify**: Connect this GitHub repo — `vercel.json` and `netlify.toml` are already configured.
- **GitHub Pages**: Push to `main` and enable *Pages → Source: GitHub Actions* in repository settings (`.github/workflows/deploy.yml` runs tests, builds, and deploys automatically).

## Submission Checklist

- [ ] Deploy live link (open to anyone without sign-in)
- [ ] Push repository to a public GitHub URL
- [ ] Export your **full, unedited AI chat(s)** as Markdown into `ai-chats/`
- [ ] Record an unscripted **5-minute walkthrough video** demonstrating the app
