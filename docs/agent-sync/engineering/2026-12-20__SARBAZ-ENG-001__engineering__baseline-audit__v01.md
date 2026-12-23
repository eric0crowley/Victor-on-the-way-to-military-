---
schema_version: "1.0.0"
document_id: "DOC-ENG-001"
task_id: "SARBAZ-ENG-001"
category: "engineering"
version_id: "v01"
original_title: "SARBAZ-ENG-001 — Engineering Baseline Report (4156fd8)"
original_filename: "SARBAZ-ENG-001-baseline-engineering-report.md"
original_format: "text/markdown"
conversion_method: "none (verbatim raw UTF-8 bytes copied after YAML provenance header)"
logical_source_ref: "My games/Sarbaz Sefr/03_ENGINEERING_REPORTS/SARBAZ-ENG-001-baseline-engineering-report.md"
source_revision: "1"
source_created_at: "2026-12-20T20:26:42.363Z"
source_modified_at: "2026-12-20T20:26:42.363Z"
mirrored_at: "2026-12-20T20:26:51Z"
source_url: "[REDACTED — PRIVATE DRIVE URL]"
source_sha256: "24d76767e348629f0462ff676203f3d549b419117f7ffbedd27f6e5c1382fe13"
mirror_sha256: "RECORDED_IN_SYNC_MANIFEST_AND_SYNC_LOG"
hash_scope: "source=raw unmodified Drive bytes (10325 B); mirror=complete committed UTF-8 file including this header (recorded in SYNC-MANIFEST.md and SYNC-LOG.md)"
redaction_status: "NONE"
redactions_applied: "none (0 sensitive matches in pre-mirror security scan)"
supersedes: "NONE"
approval_ref: "CEO-CHAT-2026-12-20-COLLAB-PROTOCOL-FINAL"
provenance_note: "Live-reverified baseline copy of SARBAZ-ENG-001 anchored on commit 4156fd8c6093688867ba2dc715b13e5ebfba0445; original inline chat text was condensed before archiving and is NOT claimed to be a verbatim transcript."
---

# SARBAZ-ENG-001 — Engineering Baseline Report (`4156fd8`)

**Document ID:** `DOC-ENG-001`  
**Task ID:** `SARBAZ-ENG-001`  
**Date (UTC):** `2026-12-20T20:24:43Z`  
**Author:** Engineering Agent  
**Target repository:** `eric0crowley/Victor-on-the-way-to-military-` (`PUBLIC`)  
**Source branch:** `arena/215414f8-victor-on-the-way-to-military`  
**Audited game source commit:** `4156fd8c6093688867ba2dc715b13e5ebfba0445`  
**Base branch `main`:** `4fd13414a79e3d2e5639d6daff1797933722c02e`  
**PR #1 state at write time:** `OPEN`, non-draft, `MERGEABLE`, `CLEAN` (latest mirror commit before this report: `9552cbb0f2dda301b0c846c228abe54f09fd0882`)  
**Mode:** Read-only engineering baseline report. No game source code, assets, tests, or build scripts were modified.

> **Transparency & Provenance Note:** The original `SARBAZ-ENG-001` engineering audit was delivered inline in conversation earlier on 2026-12-20 and was not persisted as a standalone file before context compaction. This canonical Drive copy is **not** a fabricated verbatim transcript of that earlier message. Every technical claim, line number, check result, byte count, and SHA-256 hash below was **re-verified live** against commit `4156fd8c6093688867ba2dc715b13e5ebfba0445` on `2026-12-20T20:24Z`. Earlier inline notes that could not be re-executed in this run (e.g., Playwright browser probes, `npm audit --omit=dev`, and fresh reproducible rebuild) are explicitly marked `NOT_TESTED` here.

---

## 1. Executive Summary

- **Codebase state (`4156fd8`):** TypeScript check (`npx tsc --noEmit`) and all 8 Node 22 static audits pass. Offline bundle `public/sarbaz-sefr.html` matches `dist/sarbaz-sefr.html` byte-for-byte (`7,005,617` bytes, SHA-256 `19f1309fce4c40cedcb5685e9c14ff6c050b452519380d36e224cb7f2881bcce`).
- **Release readiness:** **HOLD / NO-GO** pending CEO approval and fixes for the defects confirmed by Independent QA (`SARBAZ-QA-001`, commit `4156fd8`):
  - **`UI-01` (Blocker, QA-confirmed):** Result/letter overlay buttons clipped or unhittable at mobile and short-landscape viewports.
  - **`UI-02` (High, QA-confirmed):** Menu buttons 4–6 and cutscene controls overflow below `667×375`; menu help button clipped at `320×568`.
  - **`UX-03` (Medium, QA-observed visual/usability overlap):** Boss `.super-hud` / EX overlaps touch controls on boss stages 6, 9, and 14 (controls remained hit-testable).
- **Stale verification artifacts:** `artifacts/offline-verification.json` and `artifacts/verification.json` date back to commit `4bf320b71ad0bc70dd6ac941dc1a25e5f8cee001` (`2026-12-19T15:13:09+00:00`) and are **not valid evidence** for `4156fd8`.

---

## 2. Source & Artifact Integrity (Live-Verified at `2026-12-20T20:24Z`)

| Item | Path / Ref | Size (B) | SHA-256 | Status |
|---|---|---:|---|---|
| Game source HEAD | `4156fd8c6093688867ba2dc715b13e5ebfba0445` | — | — | `PASS` (120 tracked files before `docs/agent-sync/`) |
| Local export HTML | `public/sarbaz-sefr.html` | `7,005,617` | `19f1309fce4c40cedcb5685e9c14ff6c050b452519380d36e224cb7f2881bcce` | `PASS` |
| Dist export HTML | `dist/sarbaz-sefr.html` | `7,005,617` | `19f1309fce4c40cedcb5685e9c14ff6c050b452519380d36e224cb7f2881bcce` | `PASS` (matches `public/`) |
| Review image | `artifacts/review-round5-after.jpg` | `426,372` | `648d76e43f4da53bc2729d92246c4e0fe5d95c750c6c91f2d2accd678f59cd59` | `PASS` |
| Offline JSON (STALE) | `artifacts/offline-verification.json` | `210` | `31329d41a80bf306b6beb5c5f516e0f29e2d86dd3677c3947f2ac0e141711497` | `STALE` (from `4bf320b7`, reports `7,002,394` B) |
| UI JSON (STALE) | `artifacts/verification.json` | `158` | `b18e3429dfb247c24189522fa3ced112c00eff4eb8ba671c23daf739ab4af731` | `STALE` (from `4bf320b7`, pre-Rounds 1–5) |

Diff between `4156fd8c6093688867ba2dc715b13e5ebfba0445` and `9552cbb0f2dda301b0c846c228abe54f09fd0882` is strictly docs-only (`docs/agent-sync/**`, 11 files, zero game source edits).

---

## 3. Automated Checks Executed Live (Node `v22.22.3`)

| Command | Result | Key Metrics |
|---|---|---|
| `npx tsc --noEmit` | `PASS` (exit `0`) | Zero type errors |
| `npm run audit:levels` | `PASS` | `levels=14`, `chapters=2`, `bosses=3`, `images=13`, `bounds=passed`, `thumbnails=passed` |
| `npm run audit:physics` | `PASS` | `checks=8`, `collisionBounds=passed` |
| `npm run audit:traversal` | `PASS` | `checks=160`, `gapsAudited=21`, `singleJumpReachPx=250`, `dashJumpReachPx=365`, `doubleDashReachPx=540` |
| `npm run audit:camera` | `PASS` | `checks=36` |
| `npm run audit:progression` | `PASS` | `checks=57` |
| `npm run audit:perf` | `PASS` | `checks=19`, `sim100kMs=20.12` |
| `npm run audit:features` | `PASS` | `checks=46` |
| `npm run audit:offline` | `PASS` | `bytes=7005617`, `embeddedImages=51`, `embeddedFonts=3`, `remoteResources=0`, `standaloneReferences=0`, `behaviorTested=false` |

### Not Tested in This Live Run

| Check | Status | Notes |
|---|---|---|
| Fresh `vite build` reproducibility | `NOT_TESTED` | Skipped in this read-only run to avoid touching `dist/` |
| `scripts/verify-offline.mjs` (Playwright) | `NOT_TESTED` | Known stale assertion at line 45 (`31` vs `51` embedded images); see QA report `SARBAZ-QA-001` |
| `scripts/verify.mjs` & `scripts/routes.mjs` | `NOT_TESTED` | Harness limitations noted in `SARBAZ-QA-001` (timeout ~274s; `routes.mjs` resets lives / fills collectibles) |
| `npm audit --omit=dev` | `NOT_TESTED` | Not re-run in this documentation turn |
| Human audio listening & manual 14-stage playtest | `NOT_TESTED` | Requires human evaluation |
| Node 20 compatibility | `NOT_TESTED` | Project audits rely on `--experimental-strip-types` (Node 22+) |

---

## 4. Engineering Code Findings & Cross-Check Against `SARBAZ-QA-001`

### 4.1 Responsive & Overlay Root Causes (No Fixes Applied Yet)

1. **`UI-01` — Blocker (QA-confirmed across all 4 viewports):**
   - `.game-stage` sets `overflow: hidden` (`src/index.css:326–331`).
   - `.state-overlay` is `position: absolute; inset: 0; display: flex; align-items: center; justify-content: center` with **no** `overflow-y: auto` (`src/index.css:707–720`).
   - Mobile CSS `@media (max-width: 680px)` (`src/styles/game-layers.css:251–255`) applies `aspect-ratio: 5/4` with `flex: initial`, which makes `.game-stage` **`533.6px` tall at `667×375`** (exceeding the `375px` viewport itself) and **`312px` at `390×844`**, while `src/index.css:1994–1996` keeps `min-height: 280px` at `320×568`.
   - Stages 7–14 all render a `.letter` block (`src/game/levels.ts:222, 238, 255, 268, 287, 305, 323, 339`; lengths `71–124` chars including `ps`). Stages 9 & 14 are both **boss + letter** (extra `پری` tile in `.result-grid`, `src/App.tsx:373`), and stage 13 has the longest letter (`62 + 62 = 124` chars). On `844×390`, `max-width: 680px` does not match, so `.letter` lacks the `max-height: 84px; overflow: auto` cap (`src/styles/game-layers.css:149`).
   - Result: `.start-button` and `.overlay-text-button` (`src/App.tsx:383–384`) are clipped outside `.game-stage` or pushed below the viewport and fail hit-testing.

2. **`UI-02` — High (QA-confirmed on `667×375` menu/cutscenes & `320×568` menu):**
   - Because `@media (max-width: 680px)` (`src/styles/game-layers.css:251–262`) checks only width and ignores short landscape height, `667×375` receives the portrait mobile layout (`.game-console { height: auto }`, `.game-stage { aspect-ratio: 5/4 }` ≈ `533.6px` tall). Centered `.game-menu` buttons 4–6 (`src/App.tsx:313–315`) and `.cut-controls` (`bottom: 12px`, `src/styles/game-layers.css:105`, `bottom: 7px` at line `147`; `src/App.tsx:352–356`) fall below the `375px` viewport.
   - At `320×568`, `.game-menu` (logo + subtitle + 4 button rows at `min-height: 42px` + gaps) exceeds the constrained stage height (~`280px`), clipping the help button outside `.game-stage`.

3. **`UX-03` — Medium (QA-observed visual/usability overlap, controls remained clickable):**
   - `.super-hud` sits centered at `bottom: 18px` (`bottom: 10px; scale(.8)` at `max-width: 680px`, `src/styles/game-layers.css:116, 148`).
   - `.game-console > .touch-controls.touch-active:not(.fullscreen-touch-controls)` sits at `bottom: 34px` (`src/styles/game-layers.css:326–335`) with up to 5 right-side buttons on boss stages (`crouch`, `throw`, `dash`, `ex`, `jump` in `src/App.tsx:253–257`), creating horizontal/vertical overlap with `.super-hud` on boss stages 6 (`کارمند بی‌حوصله`), 9 (`آشپزِ بزرگ`), and 14 (`سرگروهبانِ بزرگ`).

### 4.2 Additional Baseline Code Findings (Live-Verified, Unfixed)

- **`D-01` — Stale offline test assertion:** `scripts/verify-offline.mjs:45` asserts `decoded.length === 31`, whereas `scripts/export-html.mjs` embeds `51` images and `scripts/audit-offline-static.mjs:21` asserts `embeddedImages >= 51`. Consequently `artifacts/offline-verification.json` cannot be regenerated until line 45 is updated.
- **`D-02` — Unrendered `game.message` state:** `src/game/engine.ts` sets `this.state.message` (`lines 278, 314, 373, 693`, e.g., exit prompt `"هنوز همه‌چیز رو جمع نکردی!"`), and `src/App.tsx:72` initializes `message: ''`, but `src/App.tsx` never renders `game.message` in JSX.
- **`D-05` — Duplicate accessible name on boss stages:** `src/App.tsx:296` (`.score-hud .heart-row`) and `src/App.tsx:331` (`.super-hud .hp-card`) both render `role="meter" aria-label="جان بازیکن"` on boss stages (`level.mode === 'boss'`).
- **`D-09` — Stale repo verification JSONs:** `artifacts/offline-verification.json` (`bytes: 7002394`, delta `-3,223` B vs `7,005,617` B) and `artifacts/verification.json` both come from `4bf320b7` (`2026-12-19`).

---

## 5. Governance & Next-Step Gate

- **Do NOT modify game code or merge PR #1** until the CEO approves the fix plan for `UI-01`, `UI-02`, `UX-03`, and the test-script updates (`scripts/verify-offline.mjs:45`, `artifacts/offline-verification.json`).
- **Drive structure standardized (CEO decision 2026-12-20):** QA reports → `02_QA_REPORTS/`, Engineering reports → `03_ENGINEERING_REPORTS/`, Coordination & sync index → `06_AGENT_SYNC/`, Archives → `05_ARCHIVE/`.
- **Single Source of Truth:** GitHub repository only (no parallel editable source in Drive; `docs/agent-sync/` mirrors sanitized reports only).
