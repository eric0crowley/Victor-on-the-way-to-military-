---
schema_version: "1.0.0"
document_id: "DOC-DEV-001"
task_id: "SARBAZ-DEV-001"
category: "engineering"
version_id: "v01"
original_title: "SARBAZ-DEV-001 — Gameplay Quality Analysis & First Development Fix"
original_filename: "SARBAZ-DEV-001-gameplay-kickoff-and-hitbox-fixes.md"
original_format: "text/markdown"
conversion_method: "none (verbatim raw UTF-8 bytes copied after YAML provenance header)"
logical_source_ref: "My games/Sarbaz Sefr/03_ENGINEERING_REPORTS/SARBAZ-DEV-001-gameplay-kickoff-and-hitbox-fixes.md"
source_revision: "1"
source_created_at: "2026-12-21T16:21:07.315Z"
source_modified_at: "2026-12-21T16:21:07.315Z"
mirrored_at: "2026-12-21T16:21:30Z"
source_url: "[REDACTED — PRIVATE DRIVE URL]"
source_sha256: "8723cbc36850dcc5af2d7bfeca8eebb25c18be87bdd429f712c33b4db7473068"
mirror_sha256: "RECORDED_IN_SYNC_MANIFEST_AND_SYNC_LOG"
hash_scope: "source=raw unmodified Drive bytes (13689 B); mirror=complete committed UTF-8 file including this header (recorded in SYNC-MANIFEST.md and SYNC-LOG.md)"
redaction_status: "NONE"
redactions_applied: "none (0 sensitive matches in pre-mirror security scan)"
supersedes: "NONE"
approval_ref: "CEO-CHAT-2026-12-21-DEV-001-AUTHORIZED"
provenance_note: "Active gameplay development report anchored on code commit 90e38251c5cc8539a78c01f191f8753c38be5406. PR #1 NOT merged; ENG-002 QA artifacts and Drive 04_CURRENT_RELEASE/ NOT altered."
---

# SARBAZ-DEV-001 — Gameplay Quality Analysis & First Development Fix

- **Task ID:** `SARBAZ-DEV-001`
- **Role:** Lead Game Engineer — Sarbaz Sefr
- **Date (UTC):** `2026-12-21`
- **Repository:** `eric0crowley/Victor-on-the-way-to-military-` (PUBLIC)
- **Active Branch:** `arena/215414f8-victor-on-the-way-to-military` (PR #1 `OPEN`, unmerged, non-draft)
- **Prior HEAD:** `3ca538d505eb724674945c2890d1d74145ae44ce` (`SYNC-RUN-20261221-01`)
- **Code Commit SHA:** `90e38251c5cc8539a78c01f191f8753c38be5406` (`fix(gameplay): fix pillow-enemy hitboxes and elevated one-way platform sides (SARBAZ-DEV-001)`)
- **Status:** `COMPLETE` (automated checks verified; **human playtesting NOT performed**)

---

## 1. Current Verified Project State (Phase A)

Verified directly against current source code, `README.md`, `docs/game-review.md`, `docs/game-quality-roadmap.md`, and live automated tests (Chromium `158.0.8127.0` via Playwright).

| Area | Verified State | Key Finding / Risk |
|---|---|---|
| 1. Core movement & platforming | Fixed-timestep (`1/120s`), coyote (`0.12s`), jump buffer (`0.15s`), dash buffer (`0.13s`), variable jump cut, apex hang, ledge forgiveness (`9px`), sub-stepping (`traversal.ts`). All 21 gaps pass `audit:traversal`. | **Confirmed bug (fixed here):** `engine.ts` applied solid 65px side-wall blocking to elevated one-way platforms (`y + h < GROUND - 8`), pinning players beside thin `table`/`sandbag` ledges — caused live `scripts/routes.mjs` **failure** on Stage 2 (`x=1716, hits=94, secs=750`). |
| 2. Stage design & progression (14 stages) | All 14 stages (2 chapters, 8 modes) pass `audit:levels`, `audit:traversal`, `audit:progression`. Save parsers validate/clamp data; monotonic merge & checksum backup (`SS1`) implemented. | Stage 2 crate→table geometry exposed the one-way side-wall bug; Stage 8 has the same adjacent crate/table pattern (`1560+70=1630` vs `1650`). |
| 3. Boss encounters & combat | 3 bosses (`clerk`, `chef`, `sergeant`), 3 phases, seeded PRNG, EX cards, dash immunity, parry, `READY`/`KNOCKOUT`. | **Confirmed bug (fixed here):** pillow shot collision used a `0px` point height (`s.y > GROUND - box.h`), making standing throws miss `cat` (`364 > 372 = false`) and **all throws (standing & crouching) miss `rat`** (`392 > 392 = false`). **Open boss issues:** Phase 1 spawns **0** pink parryable objects (`phase >= 2` gate); attack windup (`b.raise`) starts simultaneously with attack script timers (`0.3s` first shot, `0s` `slam`); `parryCue` triggers while grounded; boss bots finished all 3 bosses with `parries: 0`, `hits: 5–6`, `grade: C`. |
| 4. Character animation & visual feedback | Painted backdrops, 11 illustrated NPC/enemy sprites, 8 two-frame walk sheets, hitstop freeze frames, boss telegraph glow, timed pillow throw pose. | Visually inspected Stage 1 (`artifacts/gameplay.png`): flat vector tree/shrub sits beside painted alley art; daylight HUD cream-on-cream badges (`.level-hud`/`.score-hud`/`.time-hud`) show low contrast in `verify.mjs` capture (untouched here to avoid UI/CSS overlap with ENG-002 QA). |
| 5. Controls & mobile experience | Keyboard + pointer-capture touch buttons, cooldown badges, ARIA meters, reduced-motion handling. | `UX-03` boss HUD vs touch controls overlap remains open (kept untouched for ENG-002 QA isolation). Boss arena uses `b.x = this.width - 190`, compressing reaction distance on narrow viewports. |
| 6. Storytelling & cutscenes | 4 silent-film cutscenes (`prologue` 41s, `party` 43s, `chapter` 68s, `ending` 53s) and `♥` sincere friend-line structure verified. | **Critical UX gap (requires CEO decision):** `db86377` intentionally removed `.dialogue` pending voice lines; `src/App.tsx` never renders `game.message`. Confirmed visually in Stage 1: after completing Friend 1 (`♥ +۲۰۰` popup visible), **zero dialogue text appears** — intros, checkpoints, boss quips, and sincere `♥` lines are all invisible. |
| 7. Audio & sound feedback | 19 themes (all 14 stages + 5 scenes), Web Audio deterministic hooks, surface-aware footsteps, stealth muffling. | Only **4 of 5** `PHRASES` are used across all 19 themes (`seed % 5`). Human headphone listening/balance testing has **not** occurred. |
| 8. Performance, architecture & maintainability | `engine.ts` (`1,171` lines), `art2.ts` (`703` lines), `App.tsx` (`595` lines). `audit:perf` (`19` checks, `100k` ticks in `30.85 ms`). Half-res night lighting, WeakMap portrait outline cache, in-place compaction. | `engine.ts` remains monolithic across simulation, combat, boss AI, and rendering; incremental extraction into pure testable helpers (like `collision.ts`) lowers regression risk. |

### Areas Intentionally NOT Changed
- `SARBAZ-ENG-002` pending independent QA scope: `src/index.css` (`UI-01`), `src/styles/game-layers.css` (`UI-02`), `scripts/verify-offline.mjs`, `scripts/audit-offline-static.mjs`, `public/sarbaz-sefr.html` (`9f8eb81b...`), and Drive `04_CURRENT_RELEASE/sarbaz-sefr.html` (`19f1309f...`).
- `db86377` dialogue removal (awaiting explicit CEO creative direction before restoring text display).
- Existing story text, all 14 stages, Persian identity, and art direction.

---

## 2. Five Prioritized Development Opportunities

1. **P1 — In-game dialogue & narrative visibility (`game.message` unrendered since `db86377`)** *(Creative Decision Needed)*: Stage 1's entire emotional payoff (`♥` friend lines) plus level intros/hints/boss quips are invisible right now. Needs CEO decision: compact speech bubble above speaking NPC vs slim bottom subtitle bar vs remain silent until voice acting exists.
2. **P1 — Combat & traversal hitbox integrity (pillow vs `cat`/`rat` + elevated one-way platform side walls)** *(Selected & Implemented in `SARBAZ-DEV-001`)*: Eliminates mathematically impossible pillow hits on rats, standing misses on cats, and the invisible mid-air wall pinning players on Stage 2 (`routes.mjs` failing!).
3. **P1 — Boss Phase 1 parryability, telegraph windup & mobile reaction spacing** *(Recommended Next Task: `SARBAZ-DEV-002`)*: Allow pink parryable attacks in Phase 1, add crisp pre-fire windup before `0.3s` projectiles and `0s` `slam`, gate `parryCue` on jump reach/air state, and verify reaction time across desktop and narrow viewports.
4. **P2 — Audio melodic variety & listening calibration**: Use all 5+ distinct melodic phrases across `THEMES` (currently 4 across 19 themes) and complete real listening calibration for balance/loop fatigue.
5. **P2 — Visual polish & `engine.ts` modularity**: Replace remaining flat vector trees/shrubs beside painted backdrops, address daylight HUD badge contrast (after ENG-002 QA closes), resolve `UX-03`, and extract boss pattern/projectile simulation into pure unit-testable modules.

---

## 3. Selected First Task & Rationale

**Selected:** Combat & Traversal Hitbox Integrity — (a) drawn-size vertical radius for thrown pillows against ground enemies, and (b) removing solid horizontal side-wall blocking from elevated one-way platforms.

**Why this task:**
- Highest immediate player-experience value that is **100% isolated from ENG-002 QA** and requires zero creative guesswork.
- Directly fixed a **live failing campaign regression** (`scripts/routes.mjs` Stage 2 softlock/trap at `x=1716, hits=94, secs=750`) and a **mathematically broken combat rule** (`rat` un-hittable by pillows even when crouching; `cat` missed while standing).
- Replaced a misleading fake test shot (`y: GROUND - 20` in `scripts/mechanics.mjs`) with real player throws.

---

## 4. Files Changed (Code Commit `90e38251c5cc8539a78c01f191f8753c38be5406`)

| File | Diff | Summary |
|---|---|---|
| `src/game/collision.ts` | `+46 / -1` | Added `PILLOW_HALF_H = 12`, `overlapsShotEnemy(...)`, and `hasSolidPlatformSide(...)` (reusing `isDropThroughPlatform` from `traversal.ts`). |
| `src/game/engine.ts` | `+3 / -3` | Wired `hasSolidPlatformSide(platform, GROUND, p.y)` into platform collision and `overlapsShotEnemy(s.x, s.y, ex, box, GROUND)` into `updateShots`. |
| `scripts/audit-physics.mjs` | `+45 / -4` | Expanded browser-free collision regression suite from `8` → `23` assertions covering hazards, standing/crouching pillow hits, and elevated vs ground platform sides. |
| `scripts/mechanics.mjs` | `+30 / -5` | Replaced synthetic `y: GROUND - 20` shot with real `setKey('f', true)` standing/crouching throws against `rat`, `cat`, and `sergeant`; added Stage 2 crate→table horizontal clearance check (`x > 1760`). |

Total: `4 files changed, 114 insertions(+), 13 deletions(-)`.

---

## 5. Implementation Details

1. **Drawn-size pillow collision (`overlapsShotEnemy`):** Drawn spinning pillow (`src/game/art2.ts`) is `30×20` px (`±10..13 px` rotated vertical reach). Using `PILLOW_HALF_H = 12`:
   - Standing pillow (`y = GROUND - 56 = 364`, span `[352, 376]`): hits `sergeant`, `officer`, `cook`, `clerk`, `goat`, and **`cat`** (`top = 372`), while cleanly clearing tiny floor **`rat`** (`top = 392`).
   - Crouching pillow (`y = GROUND - 28 = 392`, span `[380, 404]`): hits **`rat`** (`404 > 392`), `cat`, and all taller enemies.
2. **One-way platform side-wall fix (`hasSolidPlatformSide`):** Reuses `isDropThroughPlatform(platform, groundY)` (`platform.y + platform.h < groundY - 8 && platform.kind !== 'crumble'`).
   - Ground-resting solid obstacles (crates, ground tables, ground sandbags, rocks) retain solid side blocking.
   - Moving, crumbling, and **11 elevated one-way `table`/`sandbag` ledges** across Stages 2, 3, 7, 8, 11, and 13 no longer zero out horizontal velocity or trap players mid-air / beside adjacent crates.

---

## 6. Tests Executed & Actual Results

All tests executed on `2026-12-21` after edits (Playwright + local `Chromium 158.0.8127.0` against Vite dev server on `http://localhost:5173`):

| Test / Audit | Before | After |
|---|---|---|
| `npx tsc --noEmit` | — | **PASS** |
| `npm run build` (`vite build`) | — | **PASS** (`dist/index.html` `542.72 kB`, gzip `167.57 kB`, `3.46s`) |
| `npm run audit:levels` | `14` levels PASS | **PASS** (`14` levels, `2` chapters, `3` bosses, `13` images) |
| `npm run audit:physics` | `8` checks PASS | **PASS** (**`23`** checks) |
| `npm run audit:traversal` | `160` checks PASS | **PASS** (`160` checks, `21` gaps) |
| `npm run audit:camera` | `36` checks PASS | **PASS** (`36` checks) |
| `npm run audit:progression` | `57` checks PASS | **PASS** (`57` checks) |
| `npm run audit:perf` | `19` checks (`22.41 ms`) | **PASS** (`19` checks, `30.85 ms` budget `<250 ms`) |
| `npm run audit:features` | `46` checks PASS | **PASS** (`46` checks) |
| `npm run audit:offline` | `51` imgs, `3` fonts | **PASS** (existing `public/sarbaz-sefr.html` `9f8eb81b...` preserved intact) |
| `node scripts/mechanics.mjs` | PASS (used fake `y: GROUND - 20` rat shot) | **PASS** (`ratSurvivedStanding: true`, `ratDeadCrouching: true`, `catDeadStanding: true`, `sgtAfter2: false`, `sgtAfter3: true`, `oneWayTableClear: true`) |
| `node scripts/routes.mjs` | **FAIL** (`exit 1`) — Stage 2 `playing`, `hits: 94`, `secs: 750`, `lastX: 1716` | **PASS** (**`14 / 14`**, `errors: []`) — Stage 2 now `complete`, `hits: 0`, `secs: 25`, `grade: 'A'`, `reach: 'ok'` |
| `SKIP_ROUTES=1 node scripts/verify.mjs` | — | **PASS** (`ui`, `14` levels, `2` chapters, `3` bosses, `4` cutscenes, `mobile`, `persistence`, `browserErrors: []`) |

Untracked scratch screenshots produced by `scripts/verify.mjs` were removed after inspecting `artifacts/gameplay.png`.

---

## 7. Build Status

- **TypeScript & Vite production build:** **PASS** (`dist/index.html` `542.72 kB`, `3.46s`).
- **Offline single-file export (`public/sarbaz-sefr.html`):** Intentionally **NOT re-exported** in this commit so `SARBAZ-ENG-002`'s pending QA artifact (`9f8eb81b...`, `7,011,965` B) and Drive `04_CURRENT_RELEASE/sarbaz-sefr.html` (`19f1309f...`) remain undisturbed. Re-run `npm run verify:static` after ENG-002 QA closes (or prior to release promotion) to bundle these gameplay fixes into the offline HTML.

---

## 8. Remaining Limitations

- **No human playtesting** has been performed; bot/automated checks cannot evaluate fun, difficulty feel, or emotional resonance.
- **No physical mobile device / WebKit** testing and **no human audio listening** check performed.
- **Narrative visibility gap (`game.message`)** awaits CEO creative decision (`db86377`).
- **Boss Phase 1 parryability / windup timing**, **`UX-03`**, daylight HUD badge contrast, and `public/sarbaz-sefr.html` re-export remain open.
- Note on `routes.mjs`: bot-assisted `forced` pickup counts remain (`S02: 1`, `S05: 2`, `S07: 1`, `S13: 2`) because the simple right-walking bot skips optional vertical detours while `analyze()` still proves full reachability (`reach: ok`, `missing: ''`).

---

## 9. Exact Commit SHA

- **Code & tests:** `90e38251c5cc8539a78c01f191f8753c38be5406` (pushed to `origin/arena/215414f8-victor-on-the-way-to-military`; PR #1 `OPEN`, not merged).

---

## 10. Recommended Next Development Task & CEO Decision

- **CEO Creative Decision (blocks `game.message` / Stage 1 story):** Choose how NPC conversations, level intros, and `♥` lines should appear given `db86377`: (A) compact speech bubbles above speakers, (B) slim translucent top/bottom caption bar, or (C) keep hidden until voice lines exist.
- **Recommended Next Engineering Task (`SARBAZ-DEV-002`):** **Boss Readability, Phase 1 Parry & Windup Pacing** — enable pink parryable projectiles from Phase 1 with clear telegraphed windup before `slam` and first shots, gate `parryCue` accurately on jumpable height/air state, ensure fair boss distance on narrow viewports, and add deterministic boss-phase telemetry checks.
