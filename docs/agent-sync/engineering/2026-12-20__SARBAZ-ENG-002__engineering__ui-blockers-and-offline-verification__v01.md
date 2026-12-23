---
schema_version: "1.0.0"
document_id: "DOC-ENG-002"
task_id: "SARBAZ-ENG-002"
category: "engineering"
version_id: "v01"
original_title: "SARBAZ-ENG-002 — UI Blocker Fixes (UI-01, UI-02) & Offline Verification"
original_filename: "SARBAZ-ENG-002-ui-blockers-and-offline-verification.md"
original_format: "text/markdown"
conversion_method: "none (verbatim raw UTF-8 bytes copied after YAML provenance header)"
logical_source_ref: "My games/Sarbaz Sefr/03_ENGINEERING_REPORTS/SARBAZ-ENG-002-ui-blockers-and-offline-verification.md"
source_revision: "1"
source_created_at: "2026-12-20T21:20:30.185Z"
source_modified_at: "2026-12-20T21:20:30.185Z"
mirrored_at: "2026-12-20T21:20:45Z"
source_url: "[REDACTED — PRIVATE DRIVE URL]"
source_sha256: "80d8640f9686581cda09f839c832e7a8db7a2be0e9d8d1e83cedbf0f425dcd16"
mirror_sha256: "RECORDED_IN_SYNC_MANIFEST_AND_SYNC_LOG"
hash_scope: "source=raw unmodified Drive bytes (17271 B); mirror=complete committed UTF-8 file including this header (recorded in SYNC-MANIFEST.md and SYNC-LOG.md)"
redaction_status: "NONE"
redactions_applied: "none (0 sensitive matches in pre-mirror security scan)"
supersedes: "NONE"
approval_ref: "CEO-CHAT-2026-12-20-ENG-002-AUTHORIZED"
provenance_note: "Implementation report anchored on code commit 02c0acc4b1bdab596c90a3736b41fe648df710da. Ready for Independent QA; NOT accepted and PR #1 NOT merged."
---

# SARBAZ-ENG-002 — UI Blocker Fixes (`UI-01`, `UI-02`) & Offline Verification

## Document Control

- **Task ID:** `SARBAZ-ENG-002`
- **Document ID:** `DOC-ENG-002` (`v01`)
- **Generated (UTC):** `2026-12-20T21:19:17Z`
- **Status:** `READY_FOR_INDEPENDENT_QA` *(NOT accepted; PR #1 NOT merged; Independent QA verification required before acceptance or merge)*
- **Repository:** `eric0crowley/Victor-on-the-way-to-military-` (`PUBLIC`)
- **Working Branch:** `arena/215414f8-victor-on-the-way-to-military`
- **Base `main` SHA:** `4fd13414a79e3d2e5639d6daff1797933722c02e`
- **Prior Game Source Baseline SHA:** `4156fd8c6093688867ba2dc715b13e5ebfba0445`
- **Prior Docs/Mirror HEAD SHA:** `7afb49bc303c245e74e0123d5628f45d491b6f55` *(preserved untouched along with `5d67142` and `9552cbb`)*
- **Implementation Code Commit SHA:** `02c0acc4b1bdab596c90a3736b41fe648df710da`
- **Pull Request:** PR #1 (`OPEN`, non-draft, unmerged) — `https://github.com/eric0crowley/Victor-on-the-way-to-military-/pull/1`
- **Branch-Constraint Disclosure:** The execution platform enforces a hard single-branch constraint that restricts all commits, pushes, and PR updates to `arena/215414f8-victor-on-the-way-to-military` (PR #1). Creating an isolated engineering branch or opening a second PR was therefore not permitted by the runtime environment. All prior docs/sync commits (`5d67142`, `9552cbb`, `7afb49b`) were preserved intact with zero reset, rebase, overwrite, or force-push.
- **Physical Device Verification:** `NOT TESTED` (all browser tests executed in headless Chromium `158.0.8127.0` with emulated viewports only; no physical iOS/Android hardware claims are made).

---

## Executive Summary

All three authorized items in `SARBAZ-ENG-002` are implemented cleanly via CSS-only responsive adjustments and offline verification script alignment — with **zero** modifications to React/JSX components, gameplay mechanics, boss combat, `UX-03` boss HUD layout, Persian dialogue, story content, or audio:

1. **`UI-01` (Completion Overlay Accessibility):** Fixed across **112 / 112** tested cells (14 stages × 4 viewports × windowed & fullscreen, `1,200ms` settle after overlay render). Upgraded from **64 / 112** passing cells before (`48` failing) (`844×390` win `11/14`, `390×844` win `6/14`, `667×375` win `0/14` & fs `5/14`, `320×568` win `0/14`) to **112 / 112 immediate hit-test PASS** (`0` page overflow, `0` internal scroll required at default text size, while safe internal scrolling remains enabled for zoomed text / shorter windows).
2. **`UI-02` (Menu & Cutscene Controls):** Fixed across **24 / 24** menu button checks (6 controls × 4 viewports) and **32 / 32** cutscene checks (4 cutscenes × `ادامه` & `رد کردن` × 4 viewports), with zero outer page overflow (`doc.scrollHeight === window.innerHeight` on all 4 viewports).
3. **Offline Verification (`31` vs `51` mismatch):** Resolved stale assertion (`expected: 31`, `actual: 51`) in `scripts/verify-offline.mjs`, tightened `scripts/audit-offline-static.mjs` from `>= 51` to exact `=== 51`, added `embeddedImageCount`, `embeddedFontCount`, and `sha256` to `artifacts/offline-verification.json`, rebuilt `public/sarbaz-sefr.html` & `dist/sarbaz-sefr.html`, and verified byte-identical reproducible output across two consecutive builds (`7,011,965` bytes, SHA-256 `9f8eb81b99563189364bc5a7abfce3e3f0460273b410e9cf3b867837d283a7a7`, `0` network requests, `0` browser errors).

---

## Changed-File Inventory (`02c0acc4b1bdab596c90a3736b41fe648df710da`)

`6 files changed, 211 insertions(+), 10 deletions(-)`

| File | Change Summary | Scope Check |
|---|---|---|
| `src/index.css` | Updated `.state-overlay` (`align-items: flex-start; overflow-y: auto; overflow-x: hidden; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;`) and `.state-content` (`margin: auto 0; max-width: 100%;`) for safe internal scrolling without top-edge clipping. | `UI-01` |
| `src/styles/game-layers.css` | Appended `SARBAZ-ENG-002` responsive block: short-height (`max-height: 500px`) `.game-console`/`.game-stage` fit (`100svh`), compact `UI-02` menu/cutscene sizing for narrow (`<=680px`/`<=360px`) and short-height (`<=500px`) viewports, two-column short-landscape & compact narrow-portrait `UI-01` `.complete-overlay` layout with scrollable `.letter` (`max-height: 44px` at `<=360px`). | `UI-01`, `UI-02` |
| `scripts/verify-offline.mjs` | Updated `expectedEmbeddedImages` `31` → `51` (accurate 51-asset description), enforced `expectedEmbeddedFonts = 3`, added `BASE_URL` env override (default `http://localhost:5173`), added `embeddedImageCount`, `embeddedFontCount`, and `sha256` to `artifacts/offline-verification.json`. | Offline verification |
| `scripts/audit-offline-static.mjs` | Tightened `embeddedImages >= 51` → exact `assert.equal(embeddedImages, 51, ...)` and added `sha256` to JSON output. | Offline verification |
| `public/sarbaz-sefr.html` | Rebuilt single-file offline HTML bundle from updated CSS (`7,011,965` bytes; byte-identical to `dist/sarbaz-sefr.html`). | Offline artifact |
| `artifacts/offline-verification.json` | Regenerated directly by running `scripts/verify-offline.mjs` against the final build. | Verification artifact |

**Untouched (Verified Strictly Out of Scope):** `src/App.tsx`, `src/game/engine.ts`, `src/game/levels.ts`, `src/game/story.ts`, `src/game/audio.ts`, `.super-hud`, `.touch-controls`, all Persian dialogue, story content, boss combat mechanics, existing `docs/game-*.md`, and immutable `docs/agent-sync/` `v01` reports.

---

## Root-Cause Analysis

1. **`UI-01` (Completion Overlay Clipping):**
   - `.state-overlay` used `align-items: center` with no `overflow-y: auto`, preventing safe vertical scrolling when content exceeded short stages (`240px–316px`).
   - Chapter 2 completion screens (`7–14`) include a `.letter` card whose height plus heading, stats, stars, and two buttons exceeded the stage height on `390×844` windowed (`296px`), `320×568` windowed (`240px`), `844×390` windowed (`288px` on stages `9, 13, 14`), and `667×375` windowed/fullscreen.
2. **`UI-02` (Menu & Cutscene Overflow / Clipping):**
   - At `667×375` (`max-width: 680px`), `@media (max-width: 680px)` forced `aspect-ratio: 5/4` on `.game-stage` ignoring viewport height `375px`, inflating the document to `doc.scrollHeight = 604px` and pushing 3 menu buttons (`نام و چهره`, `صدای روشن`, `راهنما`) and cutscene buttons (`ادامه`, `رد کردن`) below the viewport fold.
   - At `844×390` (`stage 538×288`), `390×844` (`stage 370×296`), and `320×568` (`stage 300×240`), `.menu-btn` heights (`42px–44px`) plus vertical gaps pushed the bottom button (`راهنما`) past the bottom boundary of `.game-stage` (hit-tested as `DIV.console-status` at `320×568`).
   - Note: on `320×568`, `.play-section.page-width { padding: 10px }` at `src/styles/game-layers.css:280` overrides the earlier `padding: 0`, fixing the effective stage width at `300px` (`300×240` at `5/4`). Rather than destabilizing outer section layout, menu/completion controls were tuned compactly inside the `300×240` stage.
3. **Offline Verification Mismatch (`31` vs `51` Images):**
   - `scripts/export-html.mjs` legitimately embeds **51** distinct raster assets (`13` backgrounds + `11` idle portraits + `8` two-frame walk strips + `2` 8-frame hero sheets + `3` animal sprites + `12` props/hazards + `2` hero portraits) and **3** Vazirmatn font weights.
   - `scripts/verify-offline.mjs:45` still asserted the pre-expansion legacy count of `31`.

---

## Before / After Evidence

All browser checks ran in headless Chromium `158.0.8127.0` with `1,200ms` settle time after `.complete-overlay` mounted, verifying full bounding-box containment inside viewport **and** `.game-stage`, zero document scroll overflow, and `document.elementFromPoint()` hit-testing on every required button.

### `UI-01` — Completion Overlay (All 14 Stages × 4 Viewports × Windowed / Fullscreen)

| Viewport | Mode | BEFORE (Baseline `7afb49b` / `4156fd8`) | AFTER (`02c0acc`) | Max `doc.scrollHeight` (Before → After) |
|---|---|---|---|---|
| `844×390` | Windowed | **FAIL** `11/14` (fail: `[9, 13, 14]`) | **PASS** `14/14` (`imm=14, scroll=0`) | `390` → `390` (inner `390`) |
| `844×390` | Fullscreen | **PASS** `14/14` | **PASS** `14/14` (`imm=14, scroll=0`) | `390` → `390` |
| `390×844` | Windowed | **FAIL** `6/14` (fail: `[7, 8, 9, 10, 11, 12, 13, 14]`) | **PASS** `14/14` (`imm=14, scroll=0`) | `844` → `844` (inner `844`) |
| `390×844` | Fullscreen | **PASS** `14/14` | **PASS** `14/14` (`imm=14, scroll=0`) | `844` → `844` |
| `667×375` | Windowed | **FAIL** `0/14` (fail: `[1..14]`) | **PASS** `14/14` (`imm=14, scroll=0`) | `604` → `375` (inner `375`) |
| `667×375` | Fullscreen | **FAIL** `5/14` (fail: `[1, 7..14]`) | **PASS** `14/14` (`imm=14, scroll=0`) | `375` → `375` |
| `320×568` | Windowed | **FAIL** `0/14` (fail: `[1..14]`) | **PASS** `14/14` (`imm=14, scroll=0`) | `568` → `568` (inner `568`) |
| `320×568` | Fullscreen | **PASS** `14/14` | **PASS** `14/14` (`imm=14, scroll=0`) | `568` → `568` |

*Total `UI-01`: BEFORE `64 / 112` passing (`48` failing) → AFTER **`112 / 112` immediate PASS (`0` failures)**.*

### `UI-02` — Menu (6 Controls) & Cutscenes (`prologue`, `party`, `chapter`, `ending`)

| Viewport | Menu (6 Controls) BEFORE | Menu (6 Controls) AFTER | Cutscenes (4 × 2 Controls) BEFORE | Cutscenes AFTER | Stage Size (Before → After) |
|---|---|---|---|---|---|
| `844×390` | **FAIL** (`راهنما` clipped 19px below stage) | **PASS** (`6/6`, hit PASS) | **PASS** (`4/4`) | **PASS** (`4/4`) | `538×288` → `669×316` |
| `390×844` | **FAIL** (`راهنما` clipped 13px below stage) | **PASS** (`6/6`, hit PASS) | **PASS** (`4/4`) | **PASS** (`4/4`) | `370×296` → `370×296` |
| `667×375` | **FAIL** (`نام و چهره`, `صدای روشن`, `راهنما` below viewport; `scrollHeight=604`) | **PASS** (`6/6`, hit PASS; `scrollHeight=375`) | **FAIL** (`0/4` — `ادامه`/`رد کردن` below `375px`) | **PASS** (`4/4`) | `647×518` → `652×311` |
| `320×568` | **FAIL** (`راهنما` clipped; hit `DIV.console-status`) | **PASS** (`6/6`, hit PASS) | **PASS** (`4/4`) | **PASS** (`4/4`) | `300×240` → `300×240` |

### Offline Verification (`scripts/verify-offline.mjs` & `scripts/audit-offline-static.mjs`)

- **BEFORE (live run against `7afb49b`):** `FAIL` at `scripts/verify-offline.mjs:45:8` — `AssertionError ... actual: 51, expected: 31`.
- **AFTER (rebuilt final bundle `02c0acc`):**
  - `public/sarbaz-sefr.html` == `dist/sarbaz-sefr.html` = **`7,011,965` bytes** (`6.69 MB`), SHA-256 **`9f8eb81b99563189364bc5a7abfce3e3f0460273b410e9cf3b867837d283a7a7`**
  - Two consecutive clean rebuilds (`npm run build && node scripts/export-html.mjs`) produced identical SHA-256 (`REPRODUCIBLE_AND_IDENTICAL=YES`).
  - `embeddedImages: 51`, `embeddedFonts: 3`, `remoteResources: 0`, `standaloneReferences: 0`, `networkRequests: 0`, `browserErrors: []`.
  - `gameMenuFlow: "passed"`, `landscapeTouch: "passed"`, `fullscreenTouch: "passed"`.
  - Pre-edit baseline HTML was `7,005,617` bytes (`19f1309fce4c40cedcb5685e9c14ff6c050b452519380d36e224cb7f2881bcce`); size delta `+6,348` bytes reflects only the responsive CSS additions (`src/index.css` + `src/styles/game-layers.css`).

### Visual Screenshot Spot-Checks (Headless Chromium)

Inspected locally (kept out of Git repo):
- `844×390` menu & Stage 14 completion (two-column layout, full letter, legend, stars, stats, both buttons crisp).
- `667×375` menu, `prologue` cutscene, & Stage 14 completion (all controls comfortably inside `375px` height, zero scroll).
- `320×568` menu & Stage 14 completion (all 6 menu buttons unclipped; Stage 14 shows rank, stars, 4 stats, heading, scrollable letter box, and both buttons clearly visible).
- `390×844` Stage 9 completion (`artifacts/mobile-result.png` generated during `verify.mjs` run, deleted after inspection so no scratch PNGs enter Git).
- Minor cosmetic note observed at `320×568` menu: the chapter pill (`فصل اول · قبل از خدمت`) slightly touches the top edge of the `مرحله ۰۱` HUD badge due to stage density at `300px` width; zero interactive obstruction.
- At `320×568` Stage 14 completion, the `.letter` card (`max-height: 44px`) keeps the letter header and body readable with internal vertical scroll to view the closing heart line (`زود بیا... ما منتظریم.`).

---

## Test Suite Results (Strict Status Classification)

| Check / Command | Status | Exact Outcome |
|---|---|---|
| `npx tsc --noEmit` | `PASS` | `exit 0`, 0 errors |
| `npm run build` (`vite build`) | `PASS` | `dist/index.html 542.52 kB`, built in `3.34s` |
| `node scripts/export-html.mjs` | `PASS` | `6.69 MB`, reproducible SHA-256 `9f8eb81b...a7a7` |
| `npm run audit:levels` | `PASS` | `14` levels, `2` chapters, `3` bosses, `13` images, bounds & thumbnails passed |
| `npm run audit:physics` | `PASS` | `8` checks, collision bounds passed |
| `npm run audit:traversal` | `PASS` | `160` checks, `21` gaps audited, passed |
| `npm run audit:camera` | `PASS` | `36` checks, passed |
| `npm run audit:progression` | `PASS` | `57` checks, passed |
| `npm run audit:perf` | `PASS` | `19` checks, `sim100kMs: 20.71`, passed |
| `npm run audit:features` | `PASS` | `46` checks, passed |
| `npm run audit:offline` | `PASS` | `7,011,965` B, `embeddedImages: 51`, `embeddedFonts: 3`, `remoteResources: 0`, `standaloneReferences: 0` |
| `BASE_URL=http://localhost:5174 node scripts/verify-offline.mjs` | `PASS` | `offline`, `embeddedFonts`, `gameMenuFlow`, `landscapeTouch`, `fullscreenTouch` all passed; `networkRequests: 0`, `browserErrors: []` |
| `SKIP_ROUTES=1 node scripts/verify.mjs` *(includes `scripts/mechanics.mjs`)* | `PASS` | `ui`, `mobile`, `persistence` passed; `14` levels, `2` chapters, `3` bosses, `4` cutscenes, `browserErrors: []` *(output matched `artifacts/verification.json`)* |
| Responsive Matrix (`UI-01` 14×4×2 + `UI-02` 6 menu + 4 cutscenes × 4 viewports, `1,200ms` settle) | `PASS` | `UI-01: 112/112` immediate PASS; `UI-02 Menu: 24/24` PASS; `UI-02 Cutscenes: 32/32` PASS; `0` console/page errors; `0` outer page overflow |
| `scripts/routes.mjs` (bot playthrough across all 14 levels) | `NOT TESTED` | Skipped via `SKIP_ROUTES=1` in this CSS/offline-only round; no gameplay/level/physics files changed |
| Physical iOS / Android devices (Safari WebKit, real touch, safe-area insets) | `NOT TESTED` | No physical devices available in sandbox |
| Human audio listening / subjective mix review | `NOT TESTED` | Headless sandbox only; audio code untouched |
| Drive `04_CURRENT_RELEASE/sarbaz-sefr.html` update | `NOT TESTED` / **HELD** | Intentionally NOT overwritten before Independent QA verifies and CEO approves PR #1 |

---

## Remaining Known Defects (Intentionally Untouched / Out of Scope)

1. **`UX-03` (Medium — Boss HUD vs Touch Controls Overlap, OUT OF SCOPE):** Read-only baseline measured on Stages `6`, `9`, and `14`:
   - `390×844`: **unchanged pixel-for-pixel** — overlaps `خم شدن و مخفی شدن` `40×25`, `پرتاب بالش، آماده` `40×25`, `دَش، آماده` `40×25`, `ضربهٔ ویژه، کارت لازم است` `12×25`.
   - `844×390`: **note side-effect of short-height console widening (`538px` → `669px`)** — `.super-hud` / `.touch-controls` CSS was NOT modified, and overlap decreased incidentally from `46×31 / 46×31 / 14×31` to `46×31` (`خم شدن و مخفی شدن`) and `1×31` (`پرتاب بالش، آماده`). `UX-03` remains **OPEN** and still requires a dedicated authorized task.
2. **Pre-existing non-blocking audit findings (untouched):**
   - `game.message` unrendered in `src/App.tsx:72`.
   - Duplicate `aria-label="جان بازیکن"` on boss bars (`src/App.tsx:296, 331`).
   - `window.__game` test hook localhost-gated (`src/game/engine.ts:154`).
3. **Minor cosmetic density at `320×568` menu:** chapter pill slightly touches top edge of stage HUD badge (no click/read blocking).
4. **Drive sync gaps (pre-existing):** 5 collaboration document categories remain `NOT_IN_DRIVE` (`DOC-QA-SYNC-002`, Task Board, Decisions, Discussions, Handovers).

---

## Handover for Independent QA

1. Checkout commit `02c0acc4b1bdab596c90a3736b41fe648df710da` on branch `arena/215414f8-victor-on-the-way-to-military` (PR #1).
2. Run `npm run verify:static` and verify `public/sarbaz-sefr.html` SHA-256 equals `9f8eb81b99563189364bc5a7abfce3e3f0460273b410e9cf3b867837d283a7a7` (`7,011,965` bytes).
3. Run `node scripts/verify-offline.mjs` against a running Vite server (`BASE_URL=...` if port differs from `5173`) and confirm `networkRequests: 0`, `embeddedImageCount: 51`, `embeddedFontCount: 3`, `browserErrors: []`.
4. Independently re-run `UI-01` (all 14 stages, windowed & fullscreen, `1,200ms` settle) and `UI-02` (6 menu buttons + 4 cutscenes) across `844×390`, `390×844`, `667×375`, and `320×568` — plus physical device spot-checks if available — before approving acceptance or merging PR #1.
5. `04_CURRENT_RELEASE/sarbaz-sefr.html` on Drive remains on baseline `19f1309f...` until QA approves and CEO authorizes release promotion.
