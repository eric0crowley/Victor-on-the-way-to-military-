---
schema_version: "1.0.0"
document_id: "DOC-QA-002"
task_id: "SARBAZ-QA-002"
category: "qa"
version_id: "v01"
original_title: "SARBAZ-QA-002 — Independent QA & Campaign Validation Report"
original_filename: "SARBAZ-QA-002-independent-qa-and-campaign-validation.md"
original_format: "text/markdown"
conversion_method: "none (verbatim raw UTF-8 bytes copied after YAML provenance header)"
logical_source_ref: "My games/Sarbaz Sefr/02_QA_REPORTS/SARBAZ-QA-002-independent-qa-and-campaign-validation.md"
source_revision: "1"
source_created_at: "2026-12-22T09:25:24.875Z"
source_modified_at: "2026-12-22T09:25:24.875Z"
mirrored_at: "2026-12-22T09:26:00Z"
source_url: "[REDACTED — PRIVATE DRIVE URL]"
source_sha256: "75afeac535d03a8a1dc504f94eb09de12970d896c930a97f3b97cd1672055cd9"
mirror_sha256: "RECORDED_IN_SYNC_MANIFEST_AND_SYNC_LOG"
hash_scope: "source=raw unmodified Drive bytes (30880 B); mirror=complete committed UTF-8 file including this header (recorded in SYNC-MANIFEST.md and SYNC-LOG.md)"
redaction_status: "NONE"
redactions_applied: "none (0 sensitive matches in pre-mirror security scan)"
supersedes: "NONE"
approval_ref: "USER-CHAT-2026-12-22-MIRROR-UPDATE"
provenance_note: "Independent QA & Campaign Validation Report anchored on game code commit 90e38251c5cc8539a78c01f191f8753c38be5406 (branch HEAD 7a11b7c1a88e37c50422cee32a22a511abe1f3f7). Read-only QA run: zero source, asset, dialogue, level, offline export, PR #1, or Drive release modifications."
---

# SARBAZ-QA-002 — Independent QA & Campaign Validation Report

**Role:** Independent Quality Director, Narrative Auditor & Gameplay Tester (strictly read-only on source, assets, dialogue, levels, offline export, PR #1, and Drive release)
**Date:** 2026-12-22 (UTC)
**Repository:** `eric0crowley/Victor-on-the-way-to-military-`
**Branch:** `arena/215414f8-victor-on-the-way-to-military` (PR #1: `OPEN`, non-draft, unmerged)

---

## 1. Exact Source SHA Tested & Build Identity

| Ref / Artifact | Commit / Hash | Notes |
|---|---|---|
| Branch HEAD (`origin` & local) | `7a11b7c1a88e37c50422cee32a22a511abe1f3f7` | Docs-only sync (`SYNC-RUN-20261221-04`); working tree clean |
| Latest Game Code HEAD | `90e38251c5cc8539a78c01f191f8753c38be5406` | `SARBAZ-DEV-001` (`src/game/{collision,engine}.ts`, `scripts/{audit-physics,mechanics}.mjs`) |
| Prior Baseline Compared | `02c0acc4b1bdab596c90a3736b41fe648df710da` | `SARBAZ-ENG-002` (responsive overlay CSS fixes + last offline HTML rebuild) |
| Repo Offline Export (`public/sarbaz-sefr.html`) | `7,011,965` B · SHA-256 `9f8eb81b...` · built at `02c0acc` | **STALE** — `0` hits for `hasSolidPlatformSide` / `PILLOW_HALF_H` (`90e3825`) |
| Drive `04_CURRENT_RELEASE/sarbaz-sefr.html` | SHA-256 `19f1309f...` · baseline `4156fd8` (Round 5) | **STALE** — pre-`ENG-002` and pre-`DEV-001` (not modified by QA) |

---

## 2. Executive QA Verdict

**VERDICT: `CONDITIONAL FAIL — NOT RELEASE-READY` (Do NOT merge PR #1 or promote release yet.)**

Why:
- Core build, TypeScript, physics/mechanics/route bots, zero-error runtime, and offline asset integrity **pass** at code HEAD `90e3825`, and **`UI-01` & `UI-02` (from `SARBAZ-QA-001`) are verified fixed** in automated layout checks and screenshots.
- However, **one systemic P0 defect blacks out nearly all in-game dialogue** (14/14 intros, 18/18 S01 NPC lines, enemy barks, damage/chase/checkpoint/exit/boss-KO lines — `src/App.tsx` renders **zero** JSX element for `game.message`), and **three P1 defects block mobile/boss release**: (1) `320×568` boss touch bar pushes the Jump (`↑`) button almost entirely off-screen; (2) `UX-03` persists across **15/15** mobile/tablet boss viewports (plus `390×844` fullscreen) with `.super-hud` buried under touch buttons and boss heads clipped under `.boss-bar`; (3) `320×568` menu `.game-hud` overlaps the `سرباز صفر` logo. Additionally, **both** `public/sarbaz-sefr.html` (`02c0acc`) and Drive `04_CURRENT_RELEASE/` (`4156fd8`) are **stale** vs `90e3825`.

---

## 3. Automated Verification Summary

| Check | Result | Evidence |
|---|---|---|
| `npx tsc --noEmit` | **PASS** | Exit `0` |
| `npm run build` | **PASS** | Exit `0` (`542.82 kB` JS / `167.60 kB` gzip) |
| 8 static audits (`npm run audit:*`) | **PASS** (with caveat) | All 8 exit `0`; `audit:offline` flags `behaviorTested: false` |
| `node scripts/mechanics.mjs` | **PASS** | Exit `0` (`oneWayTableClear: true`, `parry: 1`, `ex: 8`) |
| `node scripts/routes.mjs` | **PASS** (bot caveats) | 14/14 exit `0`, `errors: []`; `forced` fills on S2:1, S5:2, S7:1, S13:2; S3/S11 reachability-only; bosses S06/S09/S14 had `6/5/5` hits and **`0` parries** |
| Headless Chromium QA (`/tmp/qa-sarbaz-002/run-qa.mjs`) | **PASS (execution)** / **DEFECTS FOUND** | Exit `0`, `174,297 ms`, **`0` console/page errors** |
| CDP Touch Input (`390×844`) | **PASS** (functional) | `moveDeltaPx: 123.3`, `throwSpawnedShots: 1` |
| Reduced Motion Toggle | **PASS** | `reducedTrue: true`, restored state `false` (`window.__game.reduceMotion`) |
| Offline HTML Runtime (`file://.../public/sarbaz-sefr.html`) | **PASS (assets/runtime)** / **FAIL (freshness)** | `51/51` images decoded, `Vazirmatn` loaded, `0` net/errors, `pausedOk: true`, `containsDev001CodeMarkers: false` |
| Screenshot Pixel Audit (11 PNGs inspected) | **DEFECTS FOUND** | Caught `320×568` clipped Jump button, `320×568` menu logo collision, `S06`/`S09` decapitated boss heads & pale `.level-hud` contrast, `667×375` cutscene `.cut-sub` overlap |
| Human Playtest (3–5 players) | **NOT RUN** | See Section 11 |

---

## 4. 14-Stage Campaign Matrix

*(Data extracted directly from `src/game/levels.ts` at `90e3825` + `routes.mjs` + Playwright UI checks.)*

| Stage | Mode | Title | Item (`itemName`) | Boss/Chase | NPCs / Patrols | Routes Bot | Dialogue Live | Key Finding |
|---|---|---|---|---|---|---|---|---|
| S01 | `npc` | محلهٔ خداحافظی | `gift` (خداحافظی) | — | 6 NPCs, 2 cats | Pass | Intro/NPC **invisible** | All 3 friends named `"رفیق"` (`friend`, `friend2`, `friend3`); 18/18 NPC lines unrendered |
| S02 | `stealth` | اداره نظام وظیفه | `stamp` (مهر) | — | 3 clerks, 1 rat | Pass (`forced:1`) | Intro **invisible** | Ending claims dispatch paper *officially approved*, contradicting S06 |
| S03 | `explore` | بازار بزرگ | `sock` (جوراب) | — | 2 rats, 1 cat | Reachability-only | Intro **invisible** | Intro mentions `"غرفه‌دار"` who has no sprite/NPC; no item/enemy dialogue |
| S04 | `escape` | فرار از بدرقه | `gift` (ایستگاه) | Chase: `mother` | 1 cat, 1 rat | Pass | Intro/catch **invisible** | Sudden tonal shift from S01 warm mother to slipper-chasing mother |
| S05 | `precision` | بام‌های شهر | `gift` (کادو) | — | 5 crumble plats | Pass (`forced:2`) | Intro/death **invisible** | Grants `dash`; `0` enemies |
| S06 | `boss` | کارمندِ بی‌حوصله | `stamp` (تأییدیه) | Boss: `clerk` (140 HP) | — | Pass (6 hits, 0 parry) | Intro/KO **invisible** | Re-approves dispatch paper already approved in S02; P1 has `0%` parry; `.boss-bar` covers head at `390×844`; `.level-hud` contrast washed out |
| S07 | `gun` | روز اعزام | `paper` (برگه) | — | 1 rat, 1 sgt, 1 cat, 1 officer | Pass (`forced:1`) | Intro **invisible** | First letter (`رفیق`); pillow combat active (`E` button visible in S07 screenshot) without in-game explanation |
| S08 | `stealth` | بازرسی آسایشگاه | `blanket` (پتو) | — | 2 sgt, 1 officer, 2 rats | Pass | Intro **invisible** | `bunk` platform kind unused (`0` across all 14 stages; uses `crate`/`table`) |
| S09 | `boss` | آشپزِ بزرگ | `tea` (چای) | Boss: `chef` (160 HP) | — | Pass (5 hits, 0 parry) | Intro/KO **invisible** | P1 `0%` parry, zero-windup `tomatoes`/`combo`/`slam`; `.boss-bar` hits chef's hat at `390×844`; `.level-hud` contrast washed out |
| S10 | `precision` | مانور کوهستان | `canteen` (قمقمه) | — | 1 goat, 4 crumble | Pass | Intro/death **invisible** | Letter from `مامان`; grants `dash` |
| S11 | `explore` | انبار تدارکات | `key` (کلید) | — | 2 rats, 1 officer | Reachability-only | Intro **invisible** | Ending punchline: whole warehouse held a pair of socks |
| S12 | `escape` | طوفان شن | `hat` (دروازه) | Chase: `storm` | 1 goat, 1 rat | Pass | Intro/catch **invisible** | Icon/label mismatch: `item: 'hat'` labeled `'دروازه'` (gate) |
| S13 | `gun` | نگهبانی شب | `tea` (چای) | — | 1 cat, 2 rats, 1 goat, 2 sgt, 1 officer | Pass (`forced:2`) | Intro **invisible** | Intro introduces bunkmate (`هم‌خدمتی`) who has no NPC sprite |
| S14 | `boss` | سرگروهبانِ بزرگ | `paper` (مرخصی) | Boss: `sergeant` (180 HP) | — | Pass (5 hits, 0 parry) | Intro/KO **invisible** | Subtitle promises slipper (`دمپایی`), boss has **no slipper attack**; `320×568` Jump button clipped off-screen |

*(Unused gameplay types verified across `LEVELS`: `Zone` `'soap'` = `0`, `Platform` `'moving'` = `0`, `Platform` `'bunk'` = `0`, `CollectibleKind` `'boot'` = `0`, `EnemyKind` `'cook'` = `0` patrols.)*

---

## 5. Dialogue Coverage Matrix (13 Categories)

| # | Category | Authored in Code? | Rendered Live? | Evidence |
|---|---|---|---|---|
| 1 | Stage intros (14 stages) | Yes (`levels.ts`) | **NO (`0/14`)** | `say()` writes `state.message`; `src/App.tsx` never renders it |
| 2 | Stage endings (14 stages) | Yes (`levels.ts`) | **Yes (`14/14`)** | Rendered on `complete` overlay (verified `320×568`, `667×375`) |
| 3 | Completion letters (8 stages: S07–S14) | Yes (`levels.ts`) | **Yes (`8/8`)** | Rendered on `complete` overlay |
| 4 | S01 NPC conversations (6 NPCs × 3 lines = 18) | Yes (`levels.ts`) | **NO (`0/18`)** | S01 keyboard `E`: `msg` populated, `domContainsMsg: false`, `dialogueElCount: 0` |
| 5 | Optional E-key / exit prompts (`engine.ts:693`) | Yes | **NO** | `dom=false` |
| 6 | Ambient / idle menu speech (`engineSceneDraw.ts:219`) | Yes | **Partial** | Suppressed on `390×844` & `320×568` (`virtualWidth: 600 < 800`); clipped behind button on `667×375` menu |
| 7 | Enemy stomp barks (`engine.ts:624-631`) | Yes (7 kinds) | **NO** | `cook` bark unreachable (`0` patrols); remaining 6 unrendered |
| 8 | Damage / non-boss hit lines | Yes | **NO** | `dom=false` |
| 9 | Precision death lines (S05/S10) | Yes | **NO** | `dom=false` |
| 10 | Stealth / chase catch (S04, S12) | Yes | **NO** | `dom=false` |
| 11 | Checkpoint lines | Yes | **NO** | `dom=false` |
| 12 | Boss intro / phase taunt / KO lines | Partial | **NO** | No phase-change taunt (`engine.ts:752-755`); boss KO `say()` unrendered (`dom=false`) |
| 13 | Cutscenes (4 sequences: `prologue`, `party`, `chapter`, `ending`) | Yes (`cutscene.ts`) | **Yes** | `8/8/14/9` shots, `cardCount` `2/2/3/3`, `subCount` `6/6/11/5`, `heartCount` `1/1/3/2`; `.cut-sub` overlaps Victor icon on `667×375` |

---

## 6. Three-Boss Per-Phase Telemetry (`src/game/engine.ts` + `qa-summary.json`)

*(Note: `pickCounts` sampled over 30 draws per phase in `run-qa.mjs`.)*

| Boss (HP) | Phase | Attacks Sampled | Pink (Parryable) | Zero-Windup Picks | Min/Med First-Spawn `t` | Max Speed | Key Issue |
|---|---|---|---|---|---|---|---|
| **S06 Clerk** (140) | P1 | `planes:15`, `stamp:15` | `0 / 45` (**`0%`**) | `15` (`stamp`) | `0s` / `0.35s` | `365 px/s` | Zero parry in P1; `stamp` warning fires at `t=0` |
| | P2 | `wave:7`, `paper:8`, `planes:7`, `stamp:8` | `16 / 59` (`27.1%`) | `8` | `0s` / `0.40s` | `608 px/s` | No phase-2 taunt |
| | P3 | `combo:3`, `wave:8`, `paper:7`, `stamp:4`, `slam:3`, `planes:5` | `12 / 87` (`13.8%`) | `10` | `0s` / `0.40s` | `608 px/s` | `combo`/`slam` fire at `t=0` |
| **S09 Chef** (160) | P1 | `pots:15`, `soup:15` | `0 / 45` (**`0%`**) | `0` | `0.40s` / `0.40s` | `608 px/s` | Zero parry in P1 |
| | P2 | `ladles:7`, `soup:8`, `pots:7`, `tomatoes:8` | `11 / 43` (`25.6%`) | `8` | `0s` / `0.40s` | `608 px/s` | `tomatoes` rain starts at `t=0` (`40` warnings) |
| | P3 | `soup:5`, `ladles:7`, `pots:6`, `tomatoes:8`, `combo:2`, `slam:2` | `12 / 65` (`18.5%`) | `12` | `0s` / `0.30s` | `608 px/s` | Instant `t=0` attacks |
| **S14 Sergeant** (180) | P1 | `whistle:15`, `boots:15` | `0 / 45` (**`0%`**) | `0` | `0.40s` / `0.40s` | `608 px/s` | Zero parry in P1; **no slipper attack** vs subtitle |
| | P2 | `whistle:13`, `boots:6`, `rain:11` | `5 / 44` (`11.4%`) | `11` | `0s` / `0.40s` | `608 px/s` | Low parry rate; `rain` starts at `t=0` |
| | P3 | `boots:8`, `whistle:7`, `rain:5`, `slam:5`, `combo:5` | `13 / 78` (`16.7%`) | `15` | `0s` / `0.40s` | `608 px/s` | Instant `combo`/`slam`/`rain` at `t=0` |

Shared boss mechanics issues:
- **EX gain too slow:** `exPerHit: 0.045` (`engine.ts:747`) requires **`23` hits** per single EX card.
- **No phase transition dialogue/taunt** (`engine.ts:752-755` only triggers banner + pop + flash).
- **Tight portrait spacing:** `b.x = this.width - 190` (`engine.ts:295, 757`) yields **`686 px`** gap on `844×390`, **`671 px`** on `768×1024`, **`598 px`** on desktop — but collapses to **`270 px`** on `390×844` and `320×568` (`2.5×` tighter; `608 px/s` projectile crosses in `~0.44 s`).
- **Duplicate hearts UI:** HP hearts render both top-left (`.score-hud`) and bottom-center (`.super-hud`) during boss fights.

---

## 7. Mobile & Responsive Findings

| Viewport | `UI-01`/`UI-02` Overlays | `UX-03` Boss `.super-hud` Overlap | Touch Target `<44px` | Visual Screenshot Findings |
|---|---|---|---|---|
| `1440×1000` (desktop) | Pass | None | N/A | Clean arena; only duplicate hearts in `.super-hud` |
| `844×390` (landscape) | Pass (windowed + fullscreen) | **FAIL** (all 3 bosses: `↓` `1426 px²`, `⚔` `29 px²`) | OK | Fullscreen `0` overlaps; windowed `↓` covers 5th EX card |
| `667×375` (short landscape) | Pass (windowed + fullscreen) | **FAIL** (all 3 bosses: `↓` `123 px²`) | **6 buttons `40×40 px`** | `complete` clean; `.cut-sub` overlaps Victor `!` + envelope; menu speech clipped behind button |
| `768×1024` (tablet portrait) | Pass | **FAIL** (all 3 bosses: `↓` `605 px²`) | OK | `virtualWidth: 1001` (speech shown) |
| `390×844` (portrait) | Pass (windowed + fullscreen) | **FAIL** (windowed: 4 overlaps up to `992 px²`; **fullscreen: `4` overlaps!**) | **6 buttons `40×40 px`** | `.super-hud` buried under buttons; `.boss-bar` covers Clerk's head & Sergeant's arm/head; `.level-hud` washed out on S06/S09; `270 px` arena gap |
| `320×568` (narrow portrait) | Pass (`complete` clean) | **FAIL** (4 overlaps up to `992 px²`) | **6 buttons `40×40 px`** | **Jump (`↑`) pushed almost completely off-screen right edge**; **`.game-hud` overlaps `سرباز صفر` logo on menu**; `270 px` arena gap |

*(Note: `hudXbossBar` reported large flex-box bounding overlap values on `844×390`/`768×1024` because `.game-hud` spans full width; visual check confirms text does not collide with `.boss-bar` on `844×390`, whereas `.boss-bar` DOES cover boss sprites on `390×844`/`320×568`.)*

---

## 8. Narrative & Character Continuity Findings

- **Strong core arc:** Warm neighborhood humor → bureaucratic absurdity → barracks friendship → hopeful leave (`ending` cutscene + 8 letters). `Vazirmatn` typography and Persian phrasing read naturally and warmly.
- **Confirmed continuity/identity gaps:**
  1. **Invisible story during play (P0):** Because `state.message` never renders, players jump from the `prologue` cutscene straight into silent levels with no intros, no NPC farewells, no jokes, and no character voice until the `complete` screen.
  2. **Three indistinguishable friends (`S01`):** `friend`, `friend2`, `friend3` all display `name: 'رفیق'`.
  3. **S02 vs S06 contradiction:** S02 ending declares the dispatch paper *officially approved*; S06 intro walks it back as incomplete/complete/incomplete before re-approving it.
  4. **S14 slipper promise unfulfilled:** Subtitle says `دمپایی، پوتین و سوت!`, boss uses zero slipper attack.
  5. **S12 icon mismatch:** `item: 'hat'` paired with `itemName: 'دروازه'`.
  6. **Off-screen referenced characters:** S03 `غرفه‌دار` (vendor) and S13 `هم‌خدمتی` (bunkmate) speak in intros with no sprite.
  7. **Abrupt maternal tone shift:** Warm farewell in S01 (`هر شب دعات می‌کنم`) vs slipper chase in S04 without bridging line (especially painful while S04 intro/catch lines are invisible).
  8. **Unexplained pillow combat:** Transition from farewell/bureaucracy to throwing pillows in S07 has no diegetic explanation or joke visible to players.
  9. **Unused narrative/world assets:** `cook` patrol (`0`), `'bunk'` platform (`0`), `'soap'` zone (`0`), `'moving'` platform (`0`), `'boot'` pickup (`0`).

---

## 9. Confirmed Defects Ranked by Severity

### `QA2-D01` — P0 (Blocker) — In-game dialogue (`state.message`) is never rendered during `'playing'`
- **Commit:** `90e3825` (persists from `db86377` removal of `.dialogue`)
- **Stage/System:** Global (`src/App.tsx`, `src/game/engine.ts:314,442-452,624-631,693`)
- **Repro:** Start S01, wait for intro, walk to NPC and press `E`; inspect DOM during `'playing'`.
- **Expected:** Stage intros, S01 NPC lines, stomp barks, chase/stealth catches, damage, checkpoint, exit, and boss-KO messages appear visibly.
- **Actual:** `introsVisible: 0/14`; S01 `E` populates `state.message`, `domContainsMsg: false`, `dialogueElCount: 0`; 8/8 extra categories `dom=false`; `grep` in `src/App.tsx` finds `0` references to `.message`. Pause also retains `state.message` in state without rendering it.
- **Evidence:** `qa-summary.json` (`dialogue`), `grep` output.
- **Suggested Resolution:** Add an accessible RTL dialogue toast/bar in `src/App.tsx` (above touch controls, below HUD, click-through `pointer-events: none`, distinct speaker badge, pauses/preserves cleanly).
- **Regression Risk:** Must verify zero overlap with `.super-hud`, `.touch-controls`, and `.boss-bar` on `320×568`–`1440×1000`.

### `QA2-D02` — P1 (Release Blocker) — `320×568` boss touch bar clips Jump button (`↑`) off the right edge
- **Commit:** `90e3825` (also `02c0acc`)
- **Stage/System:** Boss fights (`S06`, `S09`, `S14`) touch UI (`src/styles/game-layers.css`)
- **Repro:** Open S14 on `320×568` mobile viewport.
- **Expected:** All 7 controls fit inside `320px` width with comfortable hit spacing.
- **Actual:** 7 horizontal controls overflow the stage width; orange Jump button (`↑`) is almost completely pushed off the right edge.
- **Evidence:** `/tmp/qa-sarbaz-002/320x568_narrow_portrait-boss-s14.png`.
- **Suggested Resolution:** Reflow touch bar into compact two-row thumb clusters (left D-pad, right action cluster) on `< 420px` or boss mode, keeping tap targets usable.
- **Regression Risk:** Check hitbox overlap against `.super-hud` and lower playfield sightlines.

### `QA2-D03` — P1 (Release Blocker) — `UX-03` persists: `.super-hud` buried under touch buttons on 15/15 boss viewports + `390×844` fullscreen
- **Commit:** `90e3825` (also `02c0acc`)
- **Stage/System:** Boss fights (`S06`, `S09`, `S14`) (`src/App.tsx`, `src/styles/game-layers.css`)
- **Repro:** Start S06/S09/S14 at `844×390`, `667×375`, `768×1024`, `390×844` (windowed & fullscreen), `320×568`.
- **Expected:** HP/EX cards remain unobstructed during combat.
- **Actual:** `15/15` windowed boss combos overlap (worst: `844×390` `↓` `1426 px²`; `390×844`/`320×568` 4 buttons up to `992 px²`); `390×844` fullscreen has `4` overlaps. Hearts also duplicate top-left `.score-hud`.
- **Evidence:** `qa-summary.json` (`ux03`), screenshots `844x390_landscape-boss-s14.png`, `390x844_portrait-boss-s{06,09,14}.png`, `320x568_narrow_portrait-boss-s14.png`.
- **Suggested Resolution:** Remove duplicate hearts inside `.super-hud` and dock the compact 5 EX pips cleanly under `.score-hud` or `.boss-bar` (outside `.touch-controls` band).
- **Regression Risk:** Re-verify `.boss-bar` and top-left HUD clearance on `667×375` short landscape.

### `QA2-D04` — P1 (Release Blocker) — `320×568` menu `.game-hud` overlaps `سرباز صفر` logo
- **Commit:** `90e3825` / `02c0acc`
- **Stage/System:** Start menu (`src/App.tsx`, `src/styles/game-layers.css`)
- **Repro:** Load game on `320×568` (or inspect after save on S14).
- **Expected:** Title logo and chapter pill sit clear of `.game-hud`.
- **Actual:** `مرحله ۱۴ / بعد از اعزام` badge chops directly into the `سرباز صفر` logo and sits adjacent to `"فصل دوم"`.
- **Evidence:** `/tmp/qa-sarbaz-002/320x568_narrow_portrait-menu.png`.
- **Suggested Resolution:** Hide `.game-hud` during `'menu'` on narrow viewports (or move stage badge into footer/chip) and add top safe margin to `.start-screen`.
- **Regression Risk:** Ensure chapter/stage context remains discoverable before pressing Play.

### `QA2-D05` — P1 (Release Blocker) — Offline export `public/sarbaz-sefr.html` (and Drive release) stale vs `90e3825`
- **Commit:** `public/sarbaz-sefr.html` built at `02c0acc`; Drive release at `4156fd8`
- **Stage/System:** Distribution / Offline HTML
- **Repro:** Inspect `git log -n 5 -- public/sarbaz-sefr.html` and `grep -c "hasSolidPlatformSide\|PILLOW_HALF_H" public/sarbaz-sefr.html`.
- **Expected:** Packaged HTML reflects latest code HEAD `90e3825`.
- **Actual:** `0` `DEV-001` markers in `public/sarbaz-sefr.html`; `containsDev001CodeMarkers: false` in Playwright; Drive release predates both `ENG-002` and `DEV-001`.
- **Evidence:** `git log`, `grep`, `qa-summary.json`.
- **Suggested Resolution:** After P0/P1 fixes land, run `npm run export:html` + `verify-offline.mjs`, verify markers, and only then promote to Drive `04_CURRENT_RELEASE/`.
- **Regression Risk:** Re-check single-file size (~7 MB) and offline font/asset decoding.

### `QA2-D06` — P2 — Portrait boss arena spacing (`270 px`) & `.boss-bar` occludes boss heads (`S06`, `S09`, `S14`)
- **Commit:** `90e3825`
- **Stage/System:** Boss fights (`src/game/engine.ts:295,757`, `.boss-bar` CSS)
- **Repro:** Start S06/S09/S14 on `390×844` or `320×568`.
- **Expected:** Full boss silhouette visible for attack telegraphs; fair horizontal reaction window.
- **Actual:** `virtualWidth: 600`, `bossX: 410`, Victor↔Boss gap `270 px` (vs `686 px` on `844×390`); `.boss-bar` completely hides Clerk's head (`S06`), clips Chef's hat (`S09`), and covers Sergeant's pointing arm/head (`S14`).
- **Evidence:** `390x844_portrait-boss-s{06,09,14}.png`, `qa-summary.json`.
- **Suggested Resolution:** Enforce minimum portrait camera virtual width (or scale boss bar slimmer/higher at top edge and clamp projectile speed proportionally to arena width).
- **Regression Risk:** Must preserve pixel crispness and touch readability.

### `QA2-D07` — P2 — Boss P1 `0%` parry, zero-windup attacks (`t=0`), slow EX gain (`23` hits), no phase taunt
- **Commit:** `90e3825`
- **Stage/System:** `src/game/engine.ts:747,752-755,800-842`
- **Repro:** Sample boss attack generator across phases 1–3.
- **Expected:** Fair parry availability in P1, readable telegraph windup before projectiles/warnings spawn, brisk EX charging, distinct phase-change line.
- **Actual:** P1 `pinkPct: 0` on all 3 bosses (`phase >= 2`); `stamp`/`tomatoes`/`rain`/`slam`/`combo` spawn at `t=0`; `exPerHit: 0.045` = `23` hits per EX; no phase-change dialogue.
- **Evidence:** `qa-summary.json` (`bosses`), `engine.ts`.
- **Suggested Resolution:** Allow limited pink projectiles in P1 (~15–20%), add `0.35–0.5s` windup before `t=0` hazards, raise EX gain slightly (or grant bonus on parry), and add 1 short taunt per phase transition (once `QA2-D01` renders).
- **Regression Risk:** Re-run `routes.mjs` and manual boss playtest to prevent trivializing difficulty.

### `QA2-D08` — P2 — `.level-hud` contrast washout on bright daylight/interior backdrops (`S06`, `S09`, `S07`)
- **Commit:** `90e3825` / `02c0acc`
- **Stage/System:** `src/index.css:351-367`, `src/styles/game-layers.css:194-199`
- **Repro:** Open S06, S09, or S07 on `390×844` and inspect top-right badge.
- **Expected:** Crisp legible stage number, title, and flag icon against bright office/kitchen/daylight scenes.
- **Actual:** `filter: drop-shadow(0 1px 0 #fcf6d5)` and translucent cream `.hud-flag` (`#f4edcfaa`) wash out the dark plate, leaving white text and white flag icon nearly unreadable on `S06`/`S09`.
- **Evidence:** `390x844_portrait-boss-s06.png`, `390x844_portrait-boss-s09.png`, `390x844-s07-play.png`.
- **Suggested Resolution:** Override `filter: none` inside `.game-hud .level-hud`, use solid dark backing (`rgba(20,17,11,.88)`), and give `.hud-flag` a high-contrast dark icon or dark badge fill.
- **Regression Risk:** Low; verify dark-mode and high-contrast themes.

### `QA2-D09` — P2 — Touch button targets `< 44 px` (`40×40 px` on 6 controls)
- **Commit:** `90e3825` / `02c0acc`
- **Stage/System:** `src/styles/game-layers.css` (`667×375`, `390×844`, `320×568`)
- **Repro:** Measure `.touch-controls button` bounding boxes across mobile viewports.
- **Expected:** `>= 44×44 px` recommended mobile hit targets.
- **Actual:** 6 buttons (`←`, `→`, crouch, throw, dash, EX) measure `40×40 px` (Jump is `50×50 px`).
- **Evidence:** `qa-summary.json`.
- **Suggested Resolution:** Pair with `QA2-D02` two-row layout so buttons stay `>= 44 px` without overflowing `320 px`.
- **Regression Risk:** Verify playfield bottom visibility on `667×375`.

### `QA2-D10` — P2 — Cutscene `.cut-sub` overlaps character icon/props on `667×375`; menu speech suppressed on portrait & clipped on `667×375`
- **Commit:** `90e3825` / `02c0acc`
- **Stage/System:** `src/game/engineSceneDraw.ts:219`, `cutscene` overlay CSS
- **Repro:** View `prologue` shot on `667×375`; view menu on `390×844`, `320×568`, `667×375`.
- **Expected:** Subtitle stays clear of face/props; menu idle speech renders cleanly without clipping.
- **Actual:** `.cut-sub` overlaps Victor's `!` icon and envelope corner on `667×375`; portrait suppresses speech (`virtualWidth: 600 < 800`); `667×375` menu clips speech bubble behind `"ادامهٔ بازی"`.
- **Evidence:** `667x375-cutscene.png`, `667x375_short_landscape-menu.png`, `engineSceneDraw.ts:219`.
- **Suggested Resolution:** Anchor `.cut-sub` cleanly near bottom band (above `ادامه`) on short landscape; lower/reposition menu buttons or suppress clipped bubbles cleanly on short landscape.
- **Regression Risk:** Re-check `UI-02` button clearance.

### `QA2-D11` — P3 — Narrative/content polish cluster (names, S02/S06 contradiction, S14 slipper, S12 icon, unused assets, menu grid orphan)
- **Commit:** `90e3825`
- **Stage/System:** `src/game/levels.ts`, `src/game/engine.ts:627,806`, menu CSS
- **Actual:** (a) 3 S01 friends all named `"رفیق"`; (b) S02 ending contradicts S06 intro/ending; (c) S14 subtitle promises slipper with no slipper attack; (d) S12 `item: 'hat'` labeled `'دروازه'`; (e) unused `cook` patrol/`'soap'`/`'bunk'`/`'moving'`/`'boot'`; (f) `320×568` & `667×375` menu leave `راهنما` as a lone orphan in the 2-column grid.
- **Suggested Resolution:** Content/polish pass after P0/P1 fixes.
- **Regression Risk:** Re-run `audit:levels` and `routes.mjs` after any level/asset edits.

---

## 10. Retested Previously Reported Defects (`SARBAZ-QA-001` → `02c0acc` → `90e3825`)

| Prior ID | Defect | Retest Verdict | Evidence |
|---|---|---|---|
| `UI-01` | Mobile `complete` result overlay overflow/clipping | **PASS (FIXED)** | `res: 0` across all 14 stages × 5 viewports (`844×390`, `667×375`, `390×844`, `320×568`, `768×1024`) + fullscreen `s14ResultFails: []`; visually confirmed on `667x375-complete-s14.png` & `320x568-complete-s14.png` |
| `UI-02` | Mobile menu/cutscene/gameover/pause clipping | **PASS (controls fixed; new visual overlap noted)** | `menu: 0`, `cut: 0`, `go: 0`, `pause: 0` across all 5 viewports (button hit-tests pass); **new visual defect `QA2-D04` (`320×568` menu logo overlap) & `QA2-D10` (`667×375` `.cut-sub` overlap) opened separately** |
| `UX-03` | Boss `.super-hud` overlapping touch buttons | **FAIL (NOT FIXED)** | `15/15` windowed combos + `390×844` fullscreen (`4` overlaps) still fail — tracked as `QA2-D03` |
| `DEV-001` Hitboxes | One-way platform side & pillow half-height (`90e3825`) | **PASS (source/bot)** / **FAIL (offline HTML)** | `mechanics.mjs` `oneWayTableClear: true`, `routes.mjs` 14/14; `public/sarbaz-sefr.html` missing markers (`QA2-D05`) |

---

## 11. Human Testing Checklist (`NOT RUN` — 3–5 Players Recommended)

*Automated tests do NOT substitute for human feel, humor, or physical-device validation.*

| Test Item | Target | Status |
|---|---|---|
| Physical iOS Safari & Android Chrome portrait/landscape play (thumb reach, pinch/scroll lock, notch/safe-area) | 3–5 devices | **NOT RUN** |
| Web Audio / SFX balance, muffled pause audio, volume toggle, ear fatigue across S06/S09/S14 | 3–5 players | **NOT RUN** |
| First-time comprehension of S01 NPCs, S07 pillow mechanic, parry timing (`Space`), and EX gauge | 3–5 players | **NOT RUN** |
| Emotional arc & humor landing (especially once `QA2-D01` restores dialogue) | 3–5 players | **NOT RUN** |
| End-to-end human boss clearability on phone touch (S06, S09, S14) and S05/S10 precision jumps | 3–5 players | **NOT RUN** |
| Accessibility check (high contrast, reduced motion comfort, readability at arm's length) | 2+ players | **NOT RUN** |

---

## 12. Untested Areas & Limitations

- Physical mobile devices (touch latency, Safari `100dvh`, safe-area insets, hardware GPU).
- Real audible playback (Web Audio output verified only by absence of exceptions, not listened to).
- Full human playthrough of S01–S14 (routes verified via bot, with `forced` fills on S2/S5/S7/S13 and reachability-only on S3/S11).
- `story.ts` prop usage beyond `levels.ts` / `art3.ts` (`suitcase` noted for future check).
- Drive release `04_CURRENT_RELEASE/sarbaz-sefr.html` was not re-downloaded/run (SHA mismatch `19f1309f...` vs `9f8eb81b...` already confirms it predates `ENG-002` & `DEV-001`).
- No edits were made to repo source, `public/sarbaz-sefr.html`, PR #1, Drive `02_QA_REPORTS/`, or Drive `04_CURRENT_RELEASE/`.

---

## 13. Release Blockers

1. **`QA2-D01` (P0):** Restore live rendering of `state.message` during `'playing'`.
2. **`QA2-D02` (P1):** Fix `320×568` boss touch bar clipping the Jump (`↑`) button off-screen.
3. **`QA2-D03` (P1):** Fix `UX-03` `.super-hud` vs touch-button collisions on all mobile/tablet boss viewports (and remove duplicate hearts).
4. **`QA2-D04` (P1):** Fix `320×568` menu `.game-hud` overlapping the `سرباز صفر` logo.
5. **`QA2-D05` (P1):** Rebuild and verify `public/sarbaz-sefr.html` (and subsequently promote Drive `04_CURRENT_RELEASE/`) *after* P0/P1 fixes land.

---

## 14. Recommended Next Engineering Actions (Ordered)

1. **Patch `QA2-D01` (`src/App.tsx` + CSS):** Add clean click-through RTL dialogue bar/toast wired to `game.message` (speaker styling + safe placement above touch controls and below `.boss-bar`).
2. **Patch `QA2-D02`, `QA2-D03`, `QA2-D09` (Mobile Boss HUD & Touch):** Redesign `< 420px` / boss touch controls into thumb clusters with `>= 44 px` targets, remove duplicate hearts from `.super-hud`, and dock EX pips clear of all buttons and boss heads.
3. **Patch `QA2-D04`, `QA2-D08`, `QA2-D10` (Menu/HUD Contrast & Cutscene):** Hide/relocate `.game-hud` on narrow `'menu'`, fix `.level-hud` bright-scene contrast (`filter: none`, dark `.hud-flag`), and adjust `.cut-sub` on short landscape.
4. **Tune `QA2-D06` & `QA2-D07` (Boss Fairness):** Widen portrait boss camera or lower projectile speed, allow P1 pink parries, add windup before `stamp`/`tomatoes`/`rain`/`slam`/`combo`, rebalance EX gain, and add phase-transition taunts.
5. **Apply `QA2-D11` Narrative Polish:** Give S01 friends distinct names, reconcile S02/S06 dispatch paper contradiction, add slipper attack to S14 (or update subtitle), fix S12 `'hat'`/`'دروازه'` mismatch, and resolve orphan `راهنما` button.
6. **Rebuild & Re-verify:** Run `npm run export:html`, `verify-offline.mjs`, full QA retest (`SARBAZ-QA-003`), then execute a **3–5 player human playtest** before merging PR #1 or replacing Drive `04_CURRENT_RELEASE/`.
