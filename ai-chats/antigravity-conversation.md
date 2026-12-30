# AI Chat Export — FileSure Company Search (Antigravity)

> **Export method:** Exported directly from Antigravity's raw session log (`transcript_full.jsonl`) by a Python script — messages are verbatim and not rewritten or summarized.
> **Redaction note:** A GitHub Personal Access Token pasted in User Message 2 was replaced with `[REDACTED_GITHUB_TOKEN]` before committing to a public repository. All other user and assistant messages are unedited.
> **Conversation ID:** `75067167-cd7e-44f0-bbcf-a0e970aa93c1`

---

## User (Message 1) — `2026-12-30T02:51:10Z`

Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.
FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.
Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.
There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Thursday, 31 December at 11:59 pm India time.
The task: build a company search
People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:
Find companies by name, old name or company number, even with a spelling mistake
Show enough to tell two similar companies apart
Filter by state and status
Make it clear when nothing matches, and what to try next
[Download the company list (CSV)](https://careers.filesure.in/public/data/companies.csv)
Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:
How clear and pleasant it is to use, the first time, with no instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long
What to send
Live link to the page. It must open for anyone, without signing in.
Code repository. A public GitHub link, with all your code pushed.
Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.
Without the AI chats and the video, the project is not reviewed.
The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.
We’d like to hear the story of your project:
What you built. Open the page and use it, the way a customer would.
How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
The decisions you made. What did you choose, and why? What did you decide against?
How you steered the AI. What did you ask for, and where did you have to change its direction?
What the AI got wrong. Show us a real example.
How you fixed it. How did you notice, and what did you do?
Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.
If you read from a script, we can’t take your project forward, because we can’t tell what you understand.
The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.
What we look at
Does it work? We’ll search for misspelt names, old names and near-twins.
Is it well designed? Would a first-time visitor understand it and enjoy it?
How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
Do you understand what you built? Can you explain it simply?

*Attached file(s):* `text/csv`

---

<details><summary>Tool actions executed (40)</summary>

- `run_command`: List workspace files
- `run_command`: Check installed dev tools
- `update_steps`: 6 steps updated
- `run_command`: Extract companies CSV from transcript
- `run_command`: Extract CSV from user message
- `run_command`: Inspect transcript structure
- `run_command`: Extract exact CSV from full transcript
- `run_command`: Check user message fields in transcript
- `run_command`: Analyze companies CSV dataset
- `update_steps`: 6 steps updated
- `write_file`: c:\Users\HAI\Downloads\Filesure\package.json
- `write_file`: c:\Users\HAI\Downloads\Filesure\tsconfig.json
- `write_file`: c:\Users\HAI\Downloads\Filesure\vite.config.ts
- `write_file`: c:\Users\HAI\Downloads\Filesure\index.html
- `write_file`: c:\Users\HAI\Downloads\Filesure\public\favicon.svg
- `write_file`: c:\Users\HAI\Downloads\Filesure\.gitignore
- `update_steps`: 6 steps updated
- `run_command`: Install npm dependencies
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\types.ts
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\lib\csv.ts
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\lib\format.ts
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\lib\normalize.ts
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\lib\fuzzy.ts
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\lib\searchEngine.ts
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\lib\__tests__\searchEngine.test.ts
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\styles.css
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\components\HighlightText.tsx
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\components\StatusBadge.tsx
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\components\CompanyDetailDrawer.tsx
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\components\CompareModal.tsx
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\components\EmptyState.tsx
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\App.tsx
- `write_file`: c:\Users\HAI\Downloads\Filesure\src\main.tsx
- `manage_task`: status 75067167-cd7e-44f0-bbcf-a0e970aa93c1/task-28
- `manage_task`: kill 75067167-cd7e-44f0-bbcf-a0e970aa93c1/task-28
- `run_command`: Install npm dependencies
- `write_file`: c:\Users\HAI\Downloads\Filesure\netlify.toml
- `write_file`: c:\Users\HAI\Downloads\Filesure\vercel.json
- `write_file`: c:\Users\HAI\Downloads\Filesure\.github\workflows\deploy.yml
- `write_file`: c:\Users\HAI\Downloads\Filesure\README.md

</details>

## Assistant (Message 1) — `2026-12-30T02:55:55Z`

I've extracted the 600-company dataset into [companies.csv](file:///c:/Users/HAI/Downloads/Filesure/public/data/companies.csv), implemented the modular TypeScript search engine and responsive FileSure UI, and started `npm install` in the background. I'll run the test suite and build as soon as installation finishes.

---

<details><summary>Tool actions executed (7)</summary>

- `update_steps`: 6 steps updated
- `run_command`: Run unit tests and production build
- `run_command`: Inspect test results verbosely
- `edit_file`: c:\Users\HAI\Downloads\Filesure\src\lib\searchEngine.ts
- `edit_file`: c:\Users\HAI\Downloads\Filesure\src\lib\__tests__\searchEngine.test.ts
- `edit_file`: c:\Users\HAI\Downloads\Filesure\src\lib\searchEngine.ts
- `run_command`: Run unit tests and production build

</details>

## Assistant (Message 2) — `2026-12-30T02:57:44Z`

The search precision fix worked — all 17 unit tests passed. Waiting for the TypeScript check and production build to finish.

---

<details><summary>Tool actions executed (2)</summary>

- `edit_file`: c:\Users\HAI\Downloads\Filesure\tsconfig.json
- `run_command`: Type-check and build production bundle

</details>

## Assistant (Message 3) — `2026-12-30T02:58:04Z`

`tsc --noEmit` succeeded after excluding the Node-based test file from browser type-checking. Waiting for the Vite production build to finish.

---

<details><summary>Tool actions executed (8)</summary>

- `run_command`: Verify built dist directory contents
- `edit_file`: c:\Users\HAI\Downloads\Filesure\src\lib\__tests__\searchEngine.test.ts
- `run_command`: Run expanded search precision tests
- `run_command`: Smoke-test built preview server endpoints
- `run_command`: Smoke-test built preview server endpoints
- `run_command`: Smoke-test built preview server endpoints
- `run_command`: Smoke-test built preview server endpoints
- `update_steps`: 6 steps updated

</details>

## Assistant (Message 4) — `2026-12-30T02:59:25Z`

I've built the **FileSure Company Registry Search** web application over the 600-company dataset in [companies.csv](file:///c:/Users/HAI/Downloads/Filesure/public/data/companies.csv).

### What was built

- **Modular client-side search engine** (zero backend, sub-millisecond indexing, ~1–3 ms queries):
  - [csv.ts](file:///c:/Users/HAI/Downloads/Filesure/src/lib/csv.ts) — RFC-4180 CSV parser plus 21-character Indian CIN decoder (listing status, 5-digit NIC code, RoC state code, incorporation year, `PTC`/`PLC` entity type, 6-digit registration serial).
  - [normalize.ts](file:///c:/Users/HAI/Downloads/Filesure/src/lib/normalize.ts) — Case folding, punctuation cleanup, `(India)` → `India`, Indian legal suffix expansion (`Pvt Ltd` ↔ `Private Limited`, `Co`, `Ind`), and twin-group key generation (132 exact duplicate name groups; 417 unique normalized names across 600 records).
  - [fuzzy.ts](file:///c:/Users/HAI/Downloads/Filesure/src/lib/fuzzy.ts) — Optimal String Alignment (Damerau-Levenshtein) distance with early exit, catching insertions, deletions, substitutions, and adjacent transpositions (`Chnadika Texiles` → `Chandika Textiles`).
  - [searchEngine.ts](file:///c:/Users/HAI/Downloads/Filesure/src/lib/searchEngine.ts) — Multi-signal scoring across current name, former name (`old_name`), and CIN (exact, 6-digit serial, prefix, mid-CIN substring, and 1–2 edit typo recovery). Includes split-word recovery (`Blue Peak` → `Bluepeak`, `West Brooke` → `Westbrooke`), full-coverage precision pruning for multi-word queries, live facet counts before each filter, spelling correction banners, and vocabulary-based *Did you mean…* suggestions.
  - [format.ts](file:///c:/Users/HAI/Downloads/Filesure/src/lib/format.ts) — Indian numbering (`₹4.29 Cr`, `₹85.0 L`, exact `₹` INR), readable dates, company age, and 6-segment CIN anatomy.

- **Search UI designed for CAs, lawyers & business owners**:
  - [App.tsx](file:///c:/Users/HAI/Downloads/Filesure/src/App.tsx) & [styles.css](file:///c:/Users/HAI/Downloads/Filesure/src/styles.css) — Clean slate/cobalt registry aesthetic, instant search bar with `/` and `Cmd/Ctrl+K` focus shortcuts, one-click example chips, live state/status filters with facet counts, sorting, shareable URL query params (`?q=&state=&status=&sort=`), pagination (25/page), desktop ledger table, and responsive mobile card stack with collapsible filter drawer.
  - [CompanyDetailDrawer.tsx](file:///c:/Users/HAI/Downloads/Filesure/src/components/CompanyDetailDrawer.tsx) — Slide-over master data view with decoded 6-segment CIN breakdown, former name history, copy-to-clipboard, match explanation, and a button to view all companies sharing the same name.
  - [CompareModal.tsx](file:///c:/Users/HAI/Downloads/Filesure/src/components/CompareModal.tsx) — Side-by-side comparison for up to 3 selected companies that highlights rows where records differ (great for exact near-twins like the 5 *Manthan Logistics Private Limited* entries).
  - [EmptyState.tsx](file:///c:/Users/HAI/Downloads/Filesure/src/components/EmptyState.tsx) — Actionable recovery when filters hide matches (shows exact hidden counts with one-click clear buttons) or when nothing matches (clickable suggestions + search tips).
  - [HighlightText.tsx](file:///c:/Users/HAI/Downloads/Filesure/src/components/HighlightText.tsx) & [StatusBadge.tsx](file:///c:/Users/HAI/Downloads/Filesure/src/components/StatusBadge.tsx) — Safe React-node highlighting (no `dangerouslySetInnerHTML`) and semantic status badges with both color and indicator dot.

- **Real catch during testing (fixed before wrapping up)**:
  - The initial unit test for `"Everline Foods Pvt Ltd"` filtered to `Gujarat` + `Active` unexpectedly returned **7 results** instead of **0**, because partial multi-word matching was surfacing unrelated `* Foods` companies (like *Sahyadriya Foods India Limited*). I replaced that with an explicit `isFullCoverage` flag in [searchEngine.ts](file:///c:/Users/HAI/Downloads/Filesure/src/lib/searchEngine.ts) so multi-word queries prune partial-only noise whenever full matches exist (and prefer non-sector brand tokens when falling back, e.g., `"Chandika Logistics"`).

- **Deployment & documentation**:
  - [vite.config.ts](file:///c:/Users/HAI/Downloads/Filesure/vite.config.ts) uses `base: './'` so the built bundle works identically on GitHub Pages subpaths and root domains.
  - Added [vercel.json](file:///c:/Users/HAI/Downloads/Filesure/vercel.json), [netlify.toml](file:///c:/Users/HAI/Downloads/Filesure/netlify.toml), [.github/workflows/deploy.yml](file:///c:/Users/HAI/Downloads/Filesure/.github/workflows/deploy.yml), and [README.md](file:///c:/Users/HAI/Downloads/Filesure/README.md).

### Verification

- **Unit tests** (`npm test` — [searchEngine.test.ts](file:///c:/Users/HAI/Downloads/Filesure/src/lib/__tests__/searchEngine.test.ts)): **23/23 passed** (CSV integrity, CIN exact/serial/mid-string/typo, old names, `(India)` normalization, transpositions, US spelling, split words, near-twins, filter recovery counts, unrelated real-world names like Reliance/Infosys/Tata, regex special chars, whitespace-only, and >120-char truncation).
- **Type-check & build** (`npm run build`): Passed cleanly (`dist/index.html` 1.03 kB, CSS 24.51 kB / 5.29 kB gzip, JS 198.87 kB / 62.16 kB gzip).
- **Preview smoke test**: Verified `vite preview` serves `/`, `/data/companies.csv` (61,117 bytes), and `/favicon.svg` with HTTP `200`. *(Not yet visually inspected in a real browser — run `npm run dev` to check desktop and mobile layouts in your browser before publishing.)*

### Remaining steps for your submission

1. **Test locally**: Run `npm run dev` and inspect both desktop and mobile viewports (DevTools responsive mode) — try empty, typo, old-name, near-twin comparison, and very long pasted text.
2. **Push to a public GitHub repo**: Initialize git (if needed) and push all code.
3. **Deploy live**: Connect the repo to **Vercel** or **Netlify** (configs are ready), or enable **GitHub Pages → Source: GitHub Actions** using the included workflow. Verify the live link opens without signing in.
4. **Export your unedited AI chat(s)**: Save the full conversation(s) as `.md` files inside an `ai-chats/` folder in your repository and verify your own messages appear in full.
5. **Record your unscripted walkthrough video** (~5 min, max 10 min) showing the live app, tracing one search from input to result, explaining your design choices, and talking through a real bug/fix (like the multi-word precision fix caught by our unit test).

If you'd like me to inspect or polish any UI detail, add more test cases, or set up git initialization, let me know.

---

## User (Message 2) — `2026-12-30T02:59:46Z`

[REDACTED_GITHUB_TOKEN] git hub token

---

<details><summary>Tool actions executed (6)</summary>

- `run_command`: Check git and GitHub CLI status
- `run_command`: Check git author configuration
- `run_command`: Initialize git repo and stage files
- `run_command`: Create initial git commit
- `run_command`: Create GitHub repo, push code, and enable Pages
- `run_command`: Verify git config safety and Pages workflow run

</details>

## Assistant (Message 5) — `2026-12-30T03:02:51Z`

Your code is now pushed to GitHub and GitHub Pages deployment is triggered.

### Links
- **Public repository:** https://github.com/DIVYASREERITHA/filesure-company-search
- **Live site (GitHub Pages):** https://divyasreeritha.github.io/filesure-company-search/
- **Deployment workflow run:** https://github.com/DIVYASREERITHA/filesure-company-search/actions/runs/52667664556

*(Wait a minute or two for the workflow to finish running tests, building, and deploying, then open the live site link in an incognito window to confirm it loads without signing in.)*

### Important: revoke your GitHub token now
Because you pasted a live Personal Access Token in this chat — and FileSure asks you to save this conversation into `ai-chats/` inside your **public** repository:
1. Go to **GitHub → Settings → Developer settings → Personal access tokens** and **revoke/delete** that token immediately.
2. Note: I did **not** write the token into any project file or `.git/config` (confirmed: `origin` is the clean HTTPS URL with no credentials embedded).
3. Before committing any exported chat Markdown to your public repo, double-check that the revoked token isn't sitting there active (and revoking it guarantees it can't be misused either way).

### Remaining submission items
1. Verify the live GitHub Pages URL works on both laptop and phone (in incognito mode).
2. Export your full AI chat(s) as `.md` into an `ai-chats/` folder in the repo and push.
3. Record your unscripted **5-minute walkthrough video** (demo the app, trace one search from input to result, explain your choices, and share the `"Everline Foods Pvt Ltd"` precision bug + fix we caught in tests).

---

## User (Message 3) — `2026-12-30T03:03:17Z`

run

---

<details><summary>Tool actions executed (2)</summary>

- `run_command`: Check live GitHub Pages deployment status
- `run_command`: Start local Vite dev server

</details>

## Assistant (Message 6) — `2026-12-30T03:03:41Z`

Your app is running both locally and live online:

- **Local dev server:** http://localhost:5173/ (started in the background)
- **Live GitHub Pages site:** https://divyasreeritha.github.io/filesure-company-search/ (returning HTTP `200`, CSV verified at 61,117 bytes; latest [workflow run](https://github.com/DIVYASREERITHA/filesure-company-search/actions/runs/52667664556) is finishing up)

### Quick things to test
- `Manthan Logistics` — 5 exact near-twins; check 2–3 boxes and click **Compare side-by-side**
- `Chnadika Texiles` — typo + transposition recovery with correction banner
- `Everline Foods Pvt Ltd` — former-name match (`Quillon Agro India Private Limited`)
- `U63241UP2023PTC100000` — exact CIN lookup + click the row to see the 6-segment CIN breakdown
- `Blue Peak Software` — split-word recovery
- `Everline Foods Pvt Ltd` with **State: Gujarat** + **Status: Active** — zero-match recovery banner showing the hidden match
- Resize the window (or toggle mobile view in DevTools) to check the card stack and collapsible filter drawer

Let me know if you want to tweak anything or stop the local dev server.

---

## User (Message 4) — `2026-12-30T03:07:11Z`

did you create it according  to the cinditions i have given Company search
Thank you for applying to FileSure. This is your take-home project: one task, about 3 hours.
FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.
Use AI. We expect it. Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.
There is one task. It takes about 3 hours. Send everything from the [Send your work](https://careers.filesure.in/project/send) tab by Thursday, 31 December at 11:59 pm India time.
The task: build a company search
People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:
Find companies by name, old name or company number, even with a spelling mistake
Show enough to tell two similar companies apart
Filter by state and status
Make it clear when nothing matches, and what to try next
[Download the company list (CSV)](https://careers.filesure.in/public/data/companies.csv)
Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).
How we assess the project. AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:
How clear and pleasant it is to use, the first time, with no instructions
Layout, typography, spacing and colour
How it looks and works on a phone as well as on a laptop
What it shows when the input is empty, wrong, or very long
What to send
Live link to the page. It must open for anyone, without signing in.
Code repository. A public GitHub link, with all your code pushed.
Your full AI chats. Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, and also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
A video where you show us your project, as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.
Without the AI chats and the video, the project is not reviewed.
The video: show us your project, as you would in a live interview
Imagine we are sitting across from you and we say, “Show us what you built.” Share your screen, turn your camera on, and talk us through it. About 5 minutes is enough, 10 at most.
We’d like to hear the story of your project:
What you built. Open the page and use it, the way a customer would.
How the parts connect. Trace one example from input to result. What could go wrong and how would you check it? You can use AI throughout. You don’t need to write or explain individual lines of code.
The decisions you made. What did you choose, and why? What did you decide against?
How you steered the AI. What did you ask for, and where did you have to change its direction?
What the AI got wrong. Show us a real example.
How you fixed it. How did you notice, and what did you do?
Talk to us, don’t read to us. In an interview you wouldn’t read your answers from a page, so please don’t do it here, and don’t ask AI to write a script. A few points on paper are fine. So are pauses, small mistakes and simple English. You built this, so nobody can explain it better than you.
If you read from a script, we can’t take your project forward, because we can’t tell what you understand.
The next round: live, with your AI tools
If we shortlist you, we meet for 30 minutes on a video call. You share your screen, and we ask you to change something in your own page, live, using whatever AI tools you like, while you talk us through it.
What we look at
Does it work? We’ll search for misspelt names, old names and near-twins.
Is it well designed? Would a first-time visitor understand it and enjoy it?
How do you prompt? Clear asks, good context, steering the AI when it goes wrong, not just accepting its first answer.
Do you understand what you built? Can you explain it simply?

---

<details><summary>Tool actions executed (2)</summary>

- `run_command`: Audit live GitHub Pages deployment and assets
- `run_command`: Audit live GitHub Pages deployment and assets

</details>

## Assistant (Message 7) — `2026-12-30T03:08:25Z`

Here is an honest checklist against every requirement in the FileSure brief:

### 1. Core task & functionality (20 pts)

| Requirement | Status | How it works |
| --- | --- | --- |
| Search over all 600 companies from `companies.csv` | Done & verified | Loaded at runtime from [companies.csv](file:///c:/Users/HAI/Downloads/Filesure/public/data/companies.csv) (600 rows, 10 states, 4 statuses, 90 former names). |
| Search by **name**, **old name**, or **company number (CIN)** | Done & verified | [searchEngine.ts](file:///c:/Users/HAI/Downloads/Filesure/src/lib/searchEngine.ts) scores all three fields, normalizes `Pvt Ltd` ↔ `Private Limited` and `(India)` ↔ `India`, and ranks current names ahead when an old name matches another company's current name. |
| Handle **spelling mistakes** | Done & verified | [fuzzy.ts](file:///c:/Users/HAI/Downloads/Filesure/src/lib/fuzzy.ts) uses Damerau-Levenshtein distance (insertions, deletions, substitutions, transpositions like `Chnadika Texiles`), plus split-word recovery (`Blue Peak` → `Bluepeak`) and 1–2 char CIN typo recovery. |
| Show enough to **tell two similar companies apart** | Done & verified | Every row/card shows **CIN** (copyable), **State & RoC code**, **Status badge**, **Incorporation date & age**, **Paid-up capital (`₹ Cr` / `₹ L`)**, **Entity type**, **Former name**, and a `share name` badge. Users can also open the **detail drawer** (6-segment CIN breakdown) or select up to 3 entities for a **side-by-side comparison modal** highlighting differing rows. |
| **Filter by state and status** | Done & verified | State dropdown (10 states) + status filter pills (4 statuses) with live facet counts computed before each filter, active filter chips, reset button, and shareable URL query params (`?q=&state=&status=&sort=`). |
| **Clear when nothing matches & what to try next** | Done & verified | [EmptyState.tsx](file:///c:/Users/HAI/Downloads/Filesure/src/components/EmptyState.tsx) distinguishes between *hidden by filters* (shows exact hidden count + one-click clear buttons) and *no match at all* (*Did you mean…* suggestions + search tips). |

### 2. Edge cases & UX (Architecture 20 pts · Presentation 15 pts · Design 10 pts)

| Requirement | Status | Details |
| --- | --- | --- |
| **Empty input** | Done & verified | Shows registry overview stats (600 total, 339 active, 90 with former names, shared-name groups) and browseable paginated directory (25/page) with example search chips. |
| **Wrong / gibberish / regex input** | Done & verified | Tested with `Reliance Industries`, `Infosys Limited`, `Tata Consultancy Services`, `zzzzxqwertymnbvc`, and `((.*+?^${}\|[]\\))` — returns 0 results cleanly with suggestions and no crashes. |
| **Very long input** | Done & verified | Queries over 120 characters are safely truncated with a polite yellow banner explaining only the first 120 characters were used. |
| **Clear with no instructions, layout, typography, colour** | Built — please eyeball in browser | Clean slate/cobalt registry styling, `Inter` + `JetBrains Mono` (`tabular-nums`), semantic status pills with dots + text. |
| **Works on phone as well as laptop** | Built — please test on phone / DevTools | Desktop ledger table switches to a card stack + collapsible filter drawer below `768px` (`16px` input text avoids iOS auto-zoom). I did not run a visual browser screenshot check, so open it in DevTools mobile view or on your phone to confirm spacing. |
| **Automated tests & architecture** | Done & verified | 23/23 Vitest tests pass in [searchEngine.test.ts](file:///c:/Users/HAI/Downloads/Filesure/src/lib/__tests__/searchEngine.test.ts); `tsc --noEmit` and `vite build` pass; GitHub Actions run succeeded. |

### 3. Submission deliverables

| Requirement | Status | Action needed |
| --- | --- | --- |
| **Live link (no sign-in)** | Done & verified | https://divyasreeritha.github.io/filesure-company-search/ (workflow run `52667664556` **completed / success**; HTML, JS, CSS, favicon, and CSV all return HTTP `200`). |
| **Public GitHub repository** | Done & verified | https://github.com/DIVYASREERITHA/filesure-company-search (`origin` has no embedded token). |
| **Full AI chats in `ai-chats/` (`.md`)** | **Not done yet (only you can do this)** | FileSure warns submissions are **not reviewed without this**. Export this full unedited conversation as Markdown into `ai-chats/` in the repo and push it — **after revoking your pasted GitHub token** in GitHub → Settings → Developer settings → Personal access tokens. |
| **Video (~5 min, max 10 min, unscripted)** | **Not done yet (only you can do this)** | Screen + camera walkthrough showing the app live, tracing one search from input to result, explaining choices, and mentioning what went wrong & how you fixed it. Do not read from a script. |
| **Submit form** | **Not done yet** | Submit everything at `careers.filesure.in/project/send` before **Thursday, 31 December, 11:59 pm IST**. |

### Honest note on AI Steering (35 points — the largest weight!)
Because this was built mostly from a single paste of the brief, **your AI Steering score depends heavily on how you test, inspect, and steer it from here.** Before recording your video, open the app (http://localhost:5173/ or the live URL), try breaking it yourself (on phone too), and ask for any real changes or improvements you spot — things you genuinely noticed and directed!

---

## User (Message 5) — `2026-12-30T03:16:49Z`

Your AI chats
Use each chat’s Share button and paste that link, one on each line, up to 10. The address in your browser bar is private. Also save each chat as a Markdown file (.md) in a folder named ai-chats in your repository, with a chat-export browser extension. We don’t accept a project without it: we can’t always open share links, and a chat we can’t read counts as not sent

---

<details><summary>Tool actions executed (4)</summary>

- `run_command`: Inspect transcript entries for export
- `run_command`: Export verbatim conversation log to ai-chats Markdown
- `write_file`: C:\Users\HAI\.gemini\antigravity\brain\75067167-cd7e-44f0-bbcf-a0e970aa93c1\scratch\export_chat.py
- `run_command`: Export verbatim conversation log to ai-chats Markdown

</details>
