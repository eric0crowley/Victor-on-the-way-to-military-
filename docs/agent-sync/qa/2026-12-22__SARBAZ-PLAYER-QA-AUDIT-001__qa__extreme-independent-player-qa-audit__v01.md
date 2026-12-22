---
schema_version: "1.0.0"
document_id: "DOC-PLAYER-QA-AUDIT-001"
task_id: "SARBAZ-PLAYER-QA-AUDIT-001"
category: "qa"
version_id: "v01"
original_title: "SARBAZ-PLAYER-QA-AUDIT-001 — Extreme Independent QA & Player Experience Audit + Cross-Team Audit Protocol"
original_filename: "SARBAZ-PLAYER-QA-AUDIT-001.md"
original_format: "text/markdown"
conversion_method: "none (verbatim raw UTF-8 bytes copied after YAML provenance header)"
logical_source_ref: "My games/Sarbaz Sefr/02_QA_REPORTS/SARBAZ-PLAYER-QA-AUDIT-001.md"
source_revision: "1"
source_created_at: "2026-12-22T09:59:51.683Z"
source_modified_at: "2026-12-22T09:59:51.683Z"
mirrored_at: "2026-12-22T10:00:30Z"
source_url: "[REDACTED — PRIVATE DRIVE URL]"
source_sha256: "d183a30d232396a3f3dc41ac1f856663198e8573d7f1b24298a8b763c2e1ef5b"
mirror_sha256: "RECORDED_IN_SYNC_MANIFEST_AND_SYNC_LOG"
hash_scope: "source=raw unmodified Drive bytes (56227 B); mirror=complete committed UTF-8 file including this header (recorded in SYNC-MANIFEST.md and SYNC-LOG.md)"
redaction_status: "NONE"
redactions_applied: "none (0 sensitive matches in pre-mirror security scan)"
supersedes: "NONE"
approval_ref: "USER-CHAT-2026-12-22-PLAYER-QA-AUDIT-001"
provenance_note: "Extreme Independent QA & Player Experience Audit + Cross-Team Audit Protocol anchored on game code commit 90e38251c5cc8539a78c01f191f8753c38be5406 (branch HEAD 86e6ea89ccf98f3dc887ead30a3da21eb6e359c9). Verdict: WITHHOLD. Strictly read-only on source, assets, dialogue, levels, CSS, offline export, PR #1, and Drive release."
---

# SARBAZ-PLAYER-QA-AUDIT-001 — Extreme Independent QA & Player Experience Audit + Cross-Team Audit Protocol

**Role:** Independent QA Director, Player Experience Researcher & Compatibility Auditor (strictly read-only on game source, assets, dialogue, levels, CSS, offline HTML export, PR #1, and approved Drive release)
**Date:** 2026-12-22 (UTC)
**Repository Branch:** `arena/215414f8-victor-on-the-way-to-military` (branched from `main` `4fd13414a79e3d2e5639d6daff1797933722c02e`, PR #1 `OPEN`, non-draft, unmerged)
**Kickoff Repo HEAD:** `86e6ea89ccf98f3dc887ead30a3da21eb6e359c9`
**Audited Game Code HEAD:** `90e38251c5cc8539a78c01f191f8753c38be5406` (`git diff --stat 90e3825..86e6ea8` touches `docs/agent-sync/**` only)
**Offline Artifact Audited:** `public/sarbaz-sefr.html` (`7,011,965` B, SHA-256 `9f8eb81b99563189364bc5a7abfce3e3f0460273b410e9cf3b867837d283a7a7`, built at `02c0acc`)
**Approved Drive Release:** `My games/Sarbaz Sefr/04_CURRENT_RELEASE/sarbaz-sefr.html` (`7,005,617` B, SHA-256 `19f1309f...`, baseline `4156fd8`, intentionally untouched)
**Overall Release Verdict:** **`WITHHOLD`** *(Multiple live-confirmed `P0`/`P1` defects block release and PR #1 promotion)*

---

## 1. Executive Summary

*Sarbaz Sefr* has genuine heart, strong comedic premise, gorgeous hand-painted watercolor backdrops (Bazaar, Office, Kitchen, Barracks, Night Camp), smooth 60 FPS desktop Canvas performance (`avg 16.67 ms`, `p99 16.8 ms`, `9.5 MB` JS heap), clean single-file packaging (`543.40 kB` fresh Vite build, `0` console/page/network errors, `0` broken sprites), and resilient backup/storage parsing (corrupt JSON, XSS payloads, and `QuotaExceededError` do not crash or execute scripts).

However, executing an **independent, zero-assumption player-side audit** against `86e6ea89` / `90e38251` — without copying or reading any other team's new audit report — uncovered **six critical/high systemic failures** that make the game **NOT release-ready** today:

1. **Story & dialogue blackout (`QA2-D01`, `P0`, `CONFIRMED DEFECT`):** All `14` active `this.say(...)` call sites in `src/game/engine.ts` (plus `1` `pendingMessage` queue at `:353`, `1` direct `complete` assignment at `:373`, helper at `:314`, clear at `:452`) — including all **14** stage intro lines, all **6** Stage 1 NPCs (**18** dialogue lines), exit prompts, ability unlock hints, stealth alerts, and stomp barks — write to `state.message`, which is rendered **0 times** in `src/App.tsx` or on canvas.
2. **Invisible modal titles & keycap headings (`AUD1-01`, `P0`, `CONFIRMED DEFECT`):** A single rule in `src/styles/game-layers.css:224` (`:root { background:#171a17; color:#f7efd8; }`) leaks cream text color into light-paper modals (`rgb(248, 247, 242)`), causing **every `h2#modal-title`** (Help, Story Cinema, Settings & Backup, Character Profile) and **all `.help-grid strong` headings** to render at **`1.07:1` WCAG contrast** — practically invisible.
3. **Unplayable narrow mobile boss & touch layouts (`QA2-D02`/`QA2-D03`/`AUD1-02`/`AUD1-03`, `P0`/`P1`, `CONFIRMED DEFECT`):** The **Jump** button clips **off-screen** on `320×568` (`right: 358px` vs `320px` viewport / `310px` console) **and** past the console frame on `360×640` (`right: 358px` vs `350px` console). Touch controls physically **bury `.super-hud` hearts & EX cards** across **6 of 9 tested viewports** (`320×568`, `360×640`, `390×844`, `430×932`, `667×375`, `768×1024`) on **all 3 bosses** (`18/27` boss×viewport combinations fail).
4. **Non-idempotent `finish()` score/event doubling (`AUD1-04`, `P1`, `CONFIRMED DEFECT`):** `GameEngine.finish()` (`src/game/engine.ts:360`) has no `phase !== 'playing'` guard. Live double-call doubled S01 completion score from `1700` to `3400` and fires `onComplete`, ghost save, and win SFX twice.
5. **CSS cascade washout on daylight HUD plates (`QA2-D08` expanded, `P1`, `CONFIRMED DEFECT`):** Higher-specificity legacy rules override `game-layers.css`'s dark HUD plates, turning `.level-hud` and `.score-hud` to `rgba(243,235,206,0.267)` and `.time-hud` to **`rgba(245,237,216,0.6)`** behind light cream text (`rgb(255,244,216)`), making the timer nearly illegible in bright daylight stages (`S01`, `S03`, `S04`, `S06`, `S08`, `S09`).
6. **Stale offline/release HTML & boss/input gaps (`QA2-D05`, `QA2-D07`, `AUD1-05`–`AUD1-10`, `P1`/`P2`, `CONFIRMED DEFECT`):** `public/sarbaz-sefr.html` is stale (`02c0acc`, missing `DEV-001`), Drive `04_CURRENT_RELEASE/` is on `4156fd8`, all 3 bosses spawn **0.0%** pink parryable projectiles in Phase 1 (and Chef P3 spawns only **3.2%**), active projectiles/warnings survive phase transitions, `document.visibilitychange` does not pause without `window.blur`, `setKey()` mutates input buffers while paused, and `hudScale: 1.25` collides `.boss-bar` into both `.level-hud` and `.score-hud` on `390×844`.

**Release Recommendation:** **`WITHHOLD`**. Do not merge PR #1 or promote `04_CURRENT_RELEASE/` until all `P0` and `P1` defects below are resolved, `public/sarbaz-sefr.html` is rebuilt cleanly from the fixed commit, and an independent retest (`SARBAZ-QA-003`) plus 3–5 real human playtests pass.

---

## 2. Audit Scope, Baseline Verification & Evidence Taxonomy

### 2.1 Verified Baseline
- **Working directory:** Clean checkout (`git status -s` empty before and after audit; production Vite build emitted strictly to `/tmp/qa-extreme-001/dist`, screenshots/telemetry under `/tmp/qa-extreme-001/`).
- **Zero mutations:** Zero edits to `src/`, `public/`, `scripts/`, `artifacts/`, PR #1, or Drive `04_CURRENT_RELEASE/`.
- **Build check:** `npx tsc --noEmit` → `TSC_OK` (exit `0`). `npx vite build --outDir /tmp/qa-extreme-001/dist` → `BUILD_OK` (`index.html` `543.40 kB`, gzip `167.72 kB`, `3.88s`, `vite-plugin-singlefile`).
- **Existing audit scripts verified read-only:** `scripts/audit-levels.mjs` (`14` levels, `2` chapters, `3` bosses, `13` images, bounds/thumbnails passed); `scripts/audit-offline-static.mjs` (`public/sarbaz-sefr.html`, `7,011,965` B, SHA-256 `9f8eb81b...`, `51` embedded images, `3` embedded fonts, `0` remote resources, `behaviorTested: false`).
- **Prior baseline read in full:** `docs/agent-sync/qa/2026-12-22__SARBAZ-QA-002__qa__independent-qa-and-campaign-validation__v01.md` (`QA2-D01`–`QA2-D11`).

### 2.2 Evidence Taxonomy Used Throughout This Report
| Tag | Meaning |
|---|---|
| `STATIC` | Direct source/CSS/data reading with exact file path and line number |
| `BUILD` | Verified via `tsc`, `vite build`, `esbuild` data extraction, or `scripts/audit-*.mjs` |
| `BROWSER` | Executed live in headless Chromium (`playwright`, `chromium-1260`) via DOM, input, state, or `rAF` probes |
| `SIM` | Deterministic 60 Hz in-engine simulation (e.g., 60 simulated seconds per boss phase) |
| `SCREENSHOT` | Visually inspected directly by the auditor (`23` PNG captures reviewed across desktop, mobile, landscape, tablet, modals, cutscenes, and offline HTML) |
| `UNVERIFIED` | Audio listening/mix quality, screen-reader speech announcements, real OS fullscreen quirks, true iOS/Android hardware notch/safe-area & touch ergonomics |
| `NOT RUN` | Real human player playtests (`3–5` target players; unavailable in sandbox) |

### 2.3 Finding Classification Labels
- **`CONFIRMED DEFECT`:** Reproduced directly with concrete code, DOM, simulation, or screenshot evidence.
- **`QUALITY GAP`:** Works functionally, but visibly degrades visual cohesion, usability, readability, or polish.
- **`DESIGN RISK`:** Intentional or structural choice likely to confuse players, break pacing, or create legal/tone concerns.
- **`UNVERIFIED`:** Cannot be confirmed within headless sandbox capabilities (e.g., listening to synthesized audio).
- **`IMPROVEMENT OPPORTUNITY`:** Non-blocking enhancement with high player-value ROI.

---

## 3. Revalidation of `SARBAZ-QA-002` (`QA2-D01`–`QA2-D11`)

Because `90e38251` -> `86e6ea89` is docs-only, all `SARBAZ-QA-002` code-level defects remain active — and independent testing uncovered **broader blast radius** on several items:

| Prior ID | Summary | Revalidation Status | Independent Evidence & Expanded Scope |
|---|---|---|---|
| `QA2-D01` | P0 `state.message` unrendered | **STILL OPEN (CONFIRMED `P0`)** | `BROWSER` + `STATIC`: `14` active `this.say(...)` calls (`:332,335,345,397,409,424,447,591,599,611,630,652,693,850`) + `pendingMessage` (`:353`), direct `complete` (`:373`), helper (`:314`), clear (`:452`). Live S01 intro & NPC #1 (`مامان`) set `state.message`, `foundInDom: false`. All **18** S01 NPC lines invisible. |
| `QA2-D02` | P1 `320×568` Jump clipped | **STILL OPEN — EXPANDED (`P0`)** | `BROWSER` + `SCREENSHOT` (`vp-boss3-320x568.png`): `Jump` `right: 358px` on **`320×568`** (`+38px` past viewport, `+48px` past console `310px`) **AND** on **`360×640`** (`right: 358px`, `+8px` past console `350px`). |
| `QA2-D03` | P1 `UX-03` boss overlaps + duplicate hearts | **STILL OPEN — EXPANDED (`P1`)** | `BROWSER` + `SCREENSHOT`: Not just `320–430px` — **`6/9` viewports** (`320×568`, `360×640`, `390×844`, `430×932`, `667×375`, `768×1024`) overlap `.super-hud` with touch controls across **all 3 bosses** (`18/27` boss×viewport combos fail). Duplicate 3-heart meters confirmed visually in `09-s06`, `10-s09`, `11-s14`. |
| `QA2-D04` | P1 `320×568` menu logo overlap | **STILL OPEN (CONFIRMED `P1`)** | `SCREENSHOT` (`vp-menu-320x568.png`): `مرحله ۰۱` badge collides into `سرباز صفر`, `امتیاز` touches the title, and `.menu-buttons` completely bury hero, mother, cat, and speech bubble. |
| `QA2-D05` | P1 stale offline HTML & Drive release | **STILL OPEN (CONFIRMED `P1`)** | `BUILD` + `BROWSER`: `public/sarbaz-sefr.html` (`9f8eb81b...`) is from `02c0acc` (missing `90e3825` `DEV-001`). Note: `file://` launch itself works cleanly (`hadHud: true`, `مرحله ۰۱` reached after skipping prologue, `0` errors). Drive `04_CURRENT_RELEASE/` remains on `4156fd8` (`19f1309f...`). |
| `QA2-D06` | P2 boss `270px` gap & head occlusion | **STILL OPEN — EXPANDED (`P1`/`P2`)** | `BROWSER` + `SCREENSHOT`: `virtualW = 600` (`bossX = 410`, `startGap = 270px`) on ALL 4 portrait phones (`320–430px`). Even on **`1280×720`**, `virtualW` shrinks to **`877px`** (`bossX = 687`, `startGap = 547px`), NOT `1280px`. Boss bar covers Sergeant/Clerk upper chest/face on `320×568`, `390×844`. |
| `QA2-D07` | P2 boss P1 `0%` parry, `t=0` windup, `exPerHit: 0.045`, no phase taunt | **STILL OPEN — EXPANDED (`P2`)** | `SIM`: Confirmed **`0.0%` pink** in P1 on **all 3 bosses** (`0/24`, `0/26`, `0/25`). **NEW:** Chef P3 spawns only **`3.2%`** pink (`1/31` in 60s!), `t0InstantTriggers` fire synchronously at `t=0.00s`, AND active `projs`/`warns` (`1, 1`) **survive phase transitions**. `exPerHit: 0.045` = `23` hits/card. |
| `QA2-D08` | P2 `.level-hud` washout | **STILL OPEN — EXPANDED (`P1`)** | `BROWSER` + `SCREENSHOT`: `.level-hud` & `.score-hud` computed bg = `rgba(243,235,206,0.267)` (pale cream!) AND **`.time-hud` = `rgba(245,237,216,0.6)`** behind cream text `rgb(255,244,216)` — near-illegible in daylight stages (`S01`, `S03`, `S04`, `S06`, `S08`, `S09`). |
| `QA2-D09` | P2 `40×40px` touch buttons | **STILL OPEN — EXPANDED (`P1`)** | `BROWSER`: All mobile touch buttons `<=680px` are `40×40px` (below `44×44px`). Desktop crouch button is `42×48px`. **NEW:** `.console-toolbar` buttons (Sound, Settings, Play/Pause, Restart, Fullscreen) are **`22×22px`–`23×23px`** (fails WCAG 2.5.8 minimum `24×24px`!). |
| `QA2-D10` | P2 `667×375` `.cut-sub` / menu speech overlap | **STILL OPEN (CONFIRMED `P2`)** | `SCREENSHOT` (`19-vp-menu-667x375.png`, `20-real-prologue-667x375.png`): Menu buttons bury Mother's face, chop her speech bubble (`پسرم`), and cover Hero's body/lower face. Cutscene `.cut-sub` floats over upper painted sky (`top: 48px` inside stage, `y: 86px`, `h: 60px`); progress dots hidden (`<=680px`). |
| `QA2-D11` | P3 data/naming/unused enums/S12/S14 slipper | **STILL OPEN (CONFIRMED `P3`)** | `BUILD` + `STATIC`: S12 `item: 'hat', itemName: 'دروازه'`; S14 subtitle promises `'دمپایی، پوتین و سوت!'` yet `pools.sergeant` has **0 slipper attack**; unused `Backdrop` (`'day'`, `'barber'`), `CollectibleKind` (`'boot'`), `GroundStyle` (`'painted'`). Notice `'راهنما'` is NOT an orphan button — it opens the Help modal from `.game-menu` (just absent from `.console-toolbar` during gameplay). |

---

## 4. Complete 19-Step End-to-End Player Journey Audit

| # | Step | Result | Evidence & Player Friction |
|---|---|---|---|
| 1 | First-load landing / menu (`1280×720`) | `PASS` (w/ Gaps) | `BROWSER` + `SCREENSHOT` (`01-menu-1280x720.png`): Fast load, RTL Persian, `Vazirmatn` loaded (`400/600/700/800/900`), `0` errors. Friction: `سرباز صفر` sage-green title clashes with brown roof eaves; `© ۲۰۲۶ یک بازی رفاقتی` overlaps cat; writes 3 default `localStorage` keys (`sarbaz-profile-v3`, `sarbaz-comfort-v1`, `sarbaz-sound`) immediately on mount before user action. |
| 2 | First-time `شروع ماجرا` → Opening Cutscene (`prologue`) | `PASS` (w/ Gaps) | `BROWSER` + `SCREENSHOT` (`17-offline`, `18-real-prologue-1280x720.png`): `prologue` plays cleanly (`8` shots), golden subtitle plate legible on desktop, `رد کردن`/`ادامه` work. Friction: `رد کردن` sits half over bright sidewalk on mobile (`20`, `22`); dots disappear `<=680px`; unknown cutscene IDs trap canvas on solid `#c5e0dd` blank screen (`12-cutscene-opening-1280x720.png`). |
| 3 | Opening Settings modal & toggles | **`FAIL` (`P0`)** | `SCREENSHOT` (`15-settings-modal-1280x720.png`): `h2#modal-title` (`تنظیمات و پشتیبان‌گیری`) renders at **`1.07:1`** cream-on-white — invisible! Missing volume slider, progress reset, keybind remapping, assist/difficulty toggle, and file-upload input for JSON backups. |
| 4 | High contrast + `hudScale: 125%` + `reduceFlash` | **`FAIL` (`P1`)** | `BROWSER` + `SCREENSHOT` (`16-hc-hud125-boss-390x844.png`): `data-high-contrast`/`data-reduce-flash` apply to `body`, **BUT** `hudScale: 1.25` causes `.boss-bar` (`t:335`) to collide over **both** `.score-hud` (`b:358`) and `.level-hud` (`b:349`) on `390×844`. High-contrast skips `.touch-controls`, `.detect-hud`, `.chase-bar`, `.ability-hud`, `.cut-sub`. |
| 5 | Backup export, malformed & valid restore | `PASS` (w/ Bug) | `BROWSER`: `SS1.` export generates `184`-char checksummed code; JSON wrapper restores cleanly; tampered char/truncated/XSS rejected safely (`xssTriggered: false`). **Bug:** `{broken json` and `{"code":null}` report misleading `"کد پشتیبان خالی است."` ("empty") instead of invalid format. |
| 6 | Opening Help modal | **`FAIL` (`P0`)** | `SCREENSHOT` (`14-help-modal-1280x720.png`): `هر مرحله یه بازیه!` & `.help-grid strong` (`راه برو`, `بپر / پری`, etc.) invisible at **`1.07:1`**. `desc` (`2.97:1`) and `.help-grid p` (`2.67:1`) also fail WCAG AA `4.5:1`. `.help-grid` omits visual keycaps for `F`/`J` (throw), `S` (crouch/drop-through), and `P`/`Esc` (pause). |
| 7 | Character profile modal (name & photo upload) | **`FAIL` (`P0` title)** | `STATIC` (`App.tsx:206-219`): Inherits invisible `1.07:1` modal title. `canvas.getContext('2d')!` unchecked; quota failure flashes only a 3.5s toast while keeping the image in volatile React state. |
| 8 | Story Cinema modal (`4` cutscenes) | `PASS` (w/ `P0` title) | `STATIC`: Unlocks correctly via `seen` IDs (`prologue`, `party`, `chapter`, `ending`). Blocked visually by `1.07:1` title contrast. |
| 9 | Level Select (`14` cards) | `PASS` (w/ Risk) | `SCREENSHOT` (`13-level-select-1280x720.png`): Sharp dark panel, `0` horizontal overflow on all `9` viewports. **Design Risk:** `lockedCards: 0` — S14 final boss is unlocked on second 1 (spoilers/difficulty cliff). Cards reuse thumbnails (`S01`/`S04`, `S02`/`S06`, `S13`/`S14`) and list third-party game names (`Hollow Knight`, `Cuphead`, `Ori`, `Celeste`, `Mark of the Ninja`, `Super Meat Boy`, `Metal Slug`). |
| 10 | Enter S01 (`محلهٔ خداحافظی`) | **`FAIL` (`P0`)** | `BROWSER` + `SCREENSHOT` (`02-s01-gameplay-1280x720.png`): Intro line invisible (`QA2-D01`). `.time-hud` (`۰۰:۰۰`) and `.level-hud` washed out (`QA2-D08`). |
| 11 | Talk to NPC (`E`) in S01 | **`FAIL` (`P0`)** | `BROWSER`: Standing at exact NPC #1 `x` and invoking `interact()` increments `npcStateSize` (`1`) and sets `state.message = "مامان: اومدی؟ بشین یه چایی بخور، بعد برو!"` — **`foundInDom: false`**. Player sees zero words! |
| 12 | Pause (`P` / `Esc` / toolbar) | `PASS` (w/ Bugs) | `BROWSER`: Pauses simulation cleanly, stops canvas redraws (`pauseDrawn`). **Bugs:** `document.visibilitychange` without `window.blur` does **not** pause (`phaseAfterVis: "playing"`); `audio.pause(true)` leaves `AudioContext` `running` at `master.gain = 0.5` (`520 Hz` LP); `setKey()` mutates `jumpBuffer`/`pressed` while paused. |
| 13 | Resume | `PASS` | `BROWSER`: Resets `accumulator`/`previousTime` cleanly, restores audio gain/LP. (Note: any keys buffered via paused `setKey()` carry over.) |
| 14 | Mid-game access to Help / Mute / Settings | `QUALITY GAP` | `STATIC` (`App.tsx:279-284`): `.console-toolbar` has Sound, Settings, Play/Pause, Restart, Fullscreen — **no Help icon** during gameplay and all toolbar targets are `22×22px`–`23×23px`. |
| 15 | Complete S01 / S06 result screen | `PASS` (w/ Bugs) | `SCREENSHOT` (`05-complete-s06-letter-1280x720.png`, `23-complete-s06-390x844-settled.png`): Score, stars (3 settle by `1.2s`), `S` stamp, `سینمای اعزام` CTA work cleanly. **Bugs:** `finish()` non-idempotent (`1700`→`3400` on double call); S06 shows confusing `۰/۰ قند`; `.result-criteria` hidden on ALL screens `<=680px`; no S/A/B/C/D legend. |
| 16 | Next-stage transition / Chapter interlude | `PASS` | `STATIC` (`nextRouteForLevel`): S05→`party`, S06→`chapter`, S14→`ending`, all others advance sequentially. |
| 17 | Game Over (`lives = 0`) | `PASS` (w/ Bug) | `SCREENSHOT` (`03-gameover-1280x720.png`): Warm copy (`فدای سرت، رفیق!`), clean retry & menu buttons. **Bug:** Toolbar Play (`▶`) button renders `disabled: false` yet clicking it does **nothing** (`phaseAfterClick: "gameover"`). |
| 18 | Retry / Restart stage | `PASS` | `STATIC` (`engine.ts:273`): Resets timers, entities, boss RNG (`0x9e3779b9`), chaser, crumble, hazards, popups, projectiles. |
| 19 | Reload persistence (`localStorage`) | `PASS` | `BROWSER`: Valid saves restore; corrupt JSON / wrong schema / huge `hudScale: 99` / `ghost['999']` sanitize cleanly (`hudScale: 1.25`, `ghostSanitized: []`). |

---

## 5. Individual Audit of All 14 Campaign Stages

| Stage | Ch | Mode / Backdrop | Width / Par | Pickups / NPC / Sugar | Enemies / Hazards / Plat / Gap | Specific Findings & Player Experience Notes |
|---|---|---|---|---|---|---|
| **S01** `محلهٔ خداحافظی` | 1 | `npc` / `street` | `3900` / `80s` | `0` / `6` / `13` | `2` cat / `0` haz / `5` (`crate`,`table`) / `0` gap | **`P0` broken premise:** All 18 NPC lines (heart of Ch.1!) invisible (`QA2-D01`). `E` badge sits on Mother's forehead (`02-s01`). Mixed flat vector car/tree/white-cube sugar vs painted street. `time-hud` illegible. |
| **S02** `اداره نظام وظیفه` | 1 | `stealth` / `office` | `3600` / `60s` | `3` / `0` / `9` | `3` clerk, `1` rat / `0` haz / `2` (`crate`,`table`) / `0` gap | `level-hud × detect-hud` overlap on `320×568` & `360×640`. Stealth alert `this.say(...)` invisible. `DEV-001` fixed table side-wall in source, **missing** in stale `public/sarbaz-sefr.html`. |
| **S03** `بازار بزرگ` | 1 | `explore` / `bazaar` | `3800` / `90s` | `4` / `0` / `11` | `2` rat, `1` cat / `0` haz / `8` (`crate`,`table`) / `0` gap + `1` spring | Gorgeous painted bazaar (`06-s03`). **`P1` mobile:** minimap (`y0=58`) physically clipped behind `.level-hud` on `390×844` (`vp-s03-390x844.png`)! Standing pillow throws clear floor rats (`h=28`) — help modal omits crouch-throw hint. |
| **S04** `فرار از بدرقه` | 1 | `escape` / `street` | `4200` / `30s` | `0` / `0` / `12` | `1` cat, `1` rat / `0` haz / `5` (`crate`) / `3` gap, chase: `mother` | Giant chasing painted Mother is hilarious & charming (`07-s04`). `level-hud × chase-bar` overlap on `320×568`. `time-hud` washed out. Catch bark invisible. Reuses S01 `bg-street` thumbnail. |
| **S05** `بام‌های شهر` | 1 | `precision` / `rooftops` | `4500` / `60s` | `3` / `0` / `13` | `0` pat / `5` (`glass`,`spikes`,`wire`) / `5` `crumble` / `6` gap | Good checkpoint density (`6` checkpoints). Precision fall resets cleanly without heart loss (`die()`). Night/rooftop sky helps HUD readability slightly vs daylight. |
| **S06** `کارمندِ بی‌حوصله` | 1 | `boss` / `office` | `1280` / `85s` | `0` / `0` / `0` | Boss `clerk` (`140 HP`) | See §6. `0%` pink in P1, `۰/۰ قند` on result card, `.level-hud` washed out (`09-s06`), duplicate hearts, `6/9` viewports touch-overlaps, `0` letter reward (letters only start at S07). |
| **S07** `روز اعزام` | 2 | `gun` / `training` | `3000` / `55s` | `3` / `0` / `11` | `1` rat, `2` officer/sgt, `1` cat / `0` haz / `5` / `1` gap | First Ch.2 letter (`from: رفیق`). First stage where standing pillow meets mixed height enemies — crouch-throw for rat still undocumented in Help grid. |
| **S08** `بازرسی آسایشگاه` | 2 | `stealth` / `barracks` | `3600` / `60s` | `4` / `0` / `9` | `2` sgt, `1` officer, `2` rat / `0` haz / `2` / `0` gap | Strong painted barracks (`08-s08`), stark flat vector lockers/shelf contrast. `level-hud × detect-hud` overlap on `320×568` & `360×640`. `time-hud` illegible. |
| **S09** `آشپزِ بزرگ` | 2 | `boss` / `kitchen` | `1280` / `95s` | `0` / `0` / `0` | Boss `chef` (`160 HP`) | See §6. **`0%` pink P1 AND only `3.2%` pink P3 (`1/31`)!** Washed-out `.level-hud` (`10-s09`), duplicate hearts, `6/9` viewports overlaps. |
| **S10** `مانور کوهستان` | 2 | `precision` / `mountain` | `4900` / `70s` | `4` / `0` / `14` | `1` goat / `5` (`wire`,`spikes`) / `4` `crumble` / `6` gap | Longest level (`4900px`, `7` checkpoints). Reached via `grants: ['dash']`. Ghost runner active (`isGhostMode('precision')`). |
| **S11** `انبار تدارکات` | 2 | `explore` / `warehouse` | `4000` / `90s` | `4` / `0` / `12` | `2` rat, `1` officer / `0` haz / `3` / `1` gap + `1` spring | Grants both `double` (`x:1400`) & `dash` (`x:3030`) inside the stage! Ability unlock explanations written via invisible `this.say(...)` (`QA2-D01`). Mobile minimap overlaps `.level-hud` like S03. |
| **S12** `طوفان شن` | 2 | `escape` / `dusk` | `4600` / `30s` | `0` / `0` / `11` | `1` goat, `1` rat / `0` haz / `5` / `3` gap, chase: `storm` | Tight `par: 30s` across `4600px` (`~153 px/s` avg with gaps/goat/crates). Data mismatch: `item: 'hat', itemName: 'دروازه'` (`levels.ts:303`). `level-hud × chase-bar` overlap on `320×568`. |
| **S13** `نگهبانی شب` | 2 | `gun` / `night` | `4400` / `70s` | `4` / `0` / `13` | `7` pats (cat,rat,goat,2×sgt,off,rat) / `0` haz / `6` / `1` gap | Highest enemy count (`7`). Night radial lighting & fireflies look strong. Reuses `bg-night` thumbnail with S14. |
| **S14** `سرگروهبانِ بزرگ` | 2 | `boss` / `night` | `1280` / `110s` | `0` / `0` / `0` | Boss `sergeant` (`180 HP`) | See §6. Stunning night camp art (`11-s14`). Subtitle promises `'دمپایی، پوتین و سوت!'` yet has **no slipper attack**. `0%` pink P1, `11.4%` pink P3. `6/9` viewports touch-overlap; `320×568` Jump clipped. |

---

## 6. Independent Deep Audit of All 3 Boss Fights (`SIM` + `BROWSER` + `SCREENSHOT`)

Executed a **deterministic 60 Hz in-engine simulation for 60 full simulated seconds per phase per boss** (`9 × 3,600 = 32,400` frames) inside headless Chromium against the real `GameEngine.update(dt)`:

| Metric | **S06 `clerk` (`کارمند بی‌حوصله`)** | **S09 `chef` (`آشپزِ بزرگ`)** | **S14 `sergeant` (`سرگروهبانِ بزرگ`)** |
|---|---|---|---|
| **Max HP / Min Pillow-Only TTK** | `140 HP` / **`33.6s`** (`0.24s` cd) | `160 HP` / **`38.4s`** | `180 HP` / **`43.2s`** |
| **EX Charge / Hit** | `0.045` (**`23` hits** per 1 EX card) | `0.045` (**`23` hits** / card) | `0.045` (**`23` hits** / card) |
| **Hero-to-Boss Spawn Gap (`320–430px`)** | **`270 px`** (`virtualW=600`, `bossX=410`) | **`270 px`** | **`270 px`** |
| **Hero-to-Boss Spawn Gap (`1280×720`)** | **`547 px`** (`virtualW=877`, `bossX=687`) | **`547 px`** | **`547 px`** |
| **P1 Attacks (60s) & Pink Parry %** | `planes:8, stamp:8` → `0/24` (**`0.0%`**) | `pots:9, soup:8` → `0/26` (**`0.0%`**) | `whistle:9, boots:9` → `0/25` (**`0.0%`**) |
| **P2 Attacks (60s) & Pink Parry %** | `planes:3, stamp:3, wave:5, paper:5` → `9/32` (**`28.1%`**) | `soup:4, tomatoes:7, ladles:3, pots:2` → `2/16` (**`12.5%`**) | `rain:5, boots:5, whistle:5` → `7/23` (**`30.4%`**) |
| **P3 Attacks (60s) & Pink Parry %** | `stamp:4, combo:3, planes:2, paper:3, slam:1, wave:1` → `7/36` (**`19.4%`**) | `ladles:2, combo:3, slam:2, soup:3, pots:2, tomatoes:3` → **`1/31` (`3.2%`!!)** | `combo:2, slam:4, boots:4, whistle:2, rain:3` → `4/35` (**`11.4%`**) |
| **`t=0` Instant Triggers (No Windup!)** | P1: `8/16`, P2: `3/16`, P3: `8/14` | P1: `0/17`, P2: `7/16`, P3: `8/15` | P1: `0/18`, P2: `5/15`, P3: `9/15` |
| **Projectiles/Warns Surviving Phase Shift** | **`1 proj, 1 warn`** | **`1 proj, 1 warn`** | **`1 proj, 1 warn`** |
| **Phase-Shift Dialogue / Taunt** | None visible (only floating `فاز ۲!`) | None visible | None visible |

**Critical Combat Observations:**
- **Parry economy contradiction (`QA2-D07`, `P2`):** The Help modal explicitly tells players *"در باس‌فایت‌ها این کلید بردن است!"* ("parrying pink things is the key to winning boss fights!"), yet **Phase 1 offers literally `0` pink projectiles on all 3 bosses**, and **Chef Phase 3** spawns only **`3.2%` (`1` in `60s`)** because `tomatoes`, `ladles`, and `soup` cannot be pink and `pots` only fires occasionally!
- **Parry mechanic clarity (`DESIGN RISK`):** `engine.ts:771` requires `!p.grounded && this.jumpBuffer > 0` — meaning players **must tap `Space` a second time mid-air** right before impact (holding `Space` fails, and tapping early wastes double-jump). Help text never explains this nuance. Secondary non-color cue **does exist** in `art2.ts:495` (a spinning `7px` star + pulsing aura above pink projectiles), which is good for colorblindness in principle, though `7px` is tiny on narrow phones.
- **Unfair phase transition overlap (`AUD1-06`, `P2`):** `damageBoss()` (`engine.ts:762-763`) resets `b.atk = null; b.script = []`, but **does NOT clear `this.projs` or `this.warns`**. Active hazards hit players during the dramatic `1.3s` transform freeze.
- **Safe-zone / hitbox fairness (`STATIC` + `SIM`):** `stamp` warning (`dur: 1.0s`, `w: ±52px`), `rain` (`dur: 0.8s`, `w: ±34px`), and boss contact (`±72px`) are fair on `1280×720` (`547px` gap), **but severely compressed to `270px` on `320–430px` portrait phones** (leaving only ~`198px` of horizontal maneuvering room before touching the boss!).
- **Victory pacing:** `bossDefeat()` sets `this.slow = 1.4` (`simReal = real * 0.35`), which drags `deadT > 2.0` out longer than 2s before the complete screen appears — felt dramatically, though unskippable.

---

## 7. Adversarial, Torture & Edge-Case Testing

| Test Case | Result | Exact Evidence |
|---|---|---|
| **Double `finish()` idempotency** | **`FAIL` (`P1`)** | `s1: { phase: 'complete', score: 1700 }` → `s2: { phase: 'complete', score: 3400 }` (`same: false`). No `if (this.state.phase !== 'playing') return;` guard at `engine.ts:360`. |
| **Paused `setKey()` input injection** | **`FAIL` (`P2`)** | Calling `setKey(' ', true)`, `setKey('Shift', true)`, `setKey('ArrowRight', true)` while `paused` mutated `jumpBuffer: 0 → 0.15` and `pressed: [] → [" ", "Shift", "ArrowRight"]`. |
| **Tab backgrounding (`visibilitychange` w/o `blur`)** | **`FAIL` (`P1`)** | Dispatching `visibilitychange` with `document.hidden = true` left `phaseAfterVis: "playing"`. Only `window.blur` paused (`phaseAfterBlur: "paused"`). High risk on mobile Safari/WebViews! |
| **Dead toolbar Play button on Game Over / Complete** | **`FAIL` (`P2`)** | `.console-toolbar button[aria-label="ادامه بازی"]` has `disabled: false`, clicking it yields `phaseAfterClick: "gameover"`. |
| **Unknown cutscene ID (`startCutscene('opening', true)`)** | **`FAIL` (`P2`)** | `cutscene.ts:32` silently returns when `!SCENES[id]`, yet `engine.ts:266` already switched `phase = 'cutscene'`, trapping the canvas on a solid `#c5e0dd` blank screen (`12-cutscene-opening-1280x720.png`) with zero controls. |
| **Corrupted `localStorage` + XSS + huge values** | `PASS` | Bad JSON, `<img src=x onerror=window.__xss=1>`, `hudScale: 99`, `ghost['999']` all sanitized cleanly (`xssTriggered: false`, `hudScale: 1.25`, `ghostSanitized: []`, `pageErrors: []`). |
| **`QuotaExceededError` on `setItem`** | `PASS` (w/ UX Gap) | Mocked `QuotaExceededError` during `finish()` did **not** crash (`uncaughtCrash: false`, `phase: 'complete'`). However, `uploadPhoto()` only shows a fleeting 3.5s toast when persistence fails. |
| **Backup import fuzzing (`7` cases)** | `PASS` (w/ Msg Bug) | Empty, truncated, tampered char, XSS payload rejected safely (`xssTriggered: false`); valid JSON wrapper accepted. **Bug:** `{broken json` and `{"code":null}` display `"کد پشتیبان خالی است."` instead of invalid-format message. |
| **Rapid key spam (`60` events)** | `PASS` | No exceptions, clean `phase: 'playing'`, shot cooldown respected (`shotCount: 1`). |
| **Pre-interaction `localStorage` writes** | `DESIGN RISK` | Mount immediately writes `sarbaz-profile-v3`, `sarbaz-comfort-v1`, `sarbaz-sound` before any user interaction. |
| **Fullscreen API toggle** | `UNVERIFIED` | Headless Chromium restricts interactive fullscreen gesture behavior; prior `SARBAZ-QA-002` `390×844` fullscreen overlap finding not re-executed here under OS fullscreen. |

---

## 8. 9-Viewport × 11-Screen Responsive & Overlap Matrix

*(Measured live in headless Chromium, `touch` enabled for mobile/tablet viewports, `0` horizontal document overflow across all `9` viewports on `levelSelect`, `menu`, `gameover`, `complete`.)*

| Viewport | `virtualW` | Menu | Cutscene | S03 Explore | S04 Escape | S08 Stealth | Boss 1/2/3 (`S06/S09/S14`) | Complete (`criteria`) |
|---|---|---|---|---|---|---|---|---|
| **`320×568`** | `600` | **`FAIL`** logo/badge overlap (`vp-menu-320x568`) | `OK` | `40×40` touch; minimap tight | **`1` ov:** `level×chase`, `40×40` | **`1` ov:** `level×detect`, `40×40` | **`P0` FAIL:** Jump clipped **`358>320`**, **`5` ov**, `gap=270` | `criteria=false` |
| **`360×640`** | `600` | Tight | `OK` | `40×40` touch | `40×40` touch | **`1` ov:** `level×detect`, `40×40` | **`P0` FAIL:** Jump clipped **`358>350`**, **`6` ov**, `gap=270` | `criteria=false` |
| **`390×844`** | `600` | Tight | `.cut-sub` tall (`22`) | **`SCREENSHOT` ov:** minimap under `level-hud` | `40×40` touch | `40×40` touch | **`P1` FAIL:** **`5` ov** (EX+hearts buried), `gap=270` | `criteria=false` |
| **`430×932`** | `600` | Tight | `OK` | `40×40` touch | `40×40` touch | `40×40` touch | **`P1` FAIL:** **`4` ov**, `gap=270` | `criteria=false` |
| **`667×375`** | `1007` | **`FAIL`** btns bury Mother/Hero (`19`) | `.cut-sub` in sky (`20`) | `40×40` touch | `40×40` touch | `40×40` touch | **`P1` FAIL:** **`1` ov** (`super×crouch`, `21`), `gap=677` | `criteria=false` |
| **`768×1024`** | `1001` | `OK` | `OK` | `OK` | `OK` | `OK` | **`P1` FAIL:** **`1` ov** (`super×crouch`), `gap=671` | `criteria=true` |
| **`1024×768`** | `964` | `OK` | `OK` | `crouch 42×48` | `crouch 42×48` | `crouch 42×48` | `crouch 42×48`, `gap=634` | `criteria=true` |
| **`1280×720`** | **`877`** | Title/eaves clash | `OK` (`18`) | `crouch 42×48` | `crouch 42×48` | `crouch 42×48` | `crouch 42×48`, `gap=547` | `criteria=true` |
| **`1440×900`** | `928` | `OK` | `OK` | `crouch 42×48` | `crouch 42×48` | `crouch 42×48` | `crouch 42×48`, `gap=598` | `criteria=true` |

*Note on `1280×720` `virtualW = 877`:* Because the outer `.game-console` container adds toolbar + status bars + padding, the canvas renders at `1124×615` (`scale: 1.281`), shrinking virtual world width from `1280` to `877` (`bossX = 687`).

---

## 9. Visual Craft & Screenshot Audit Summary (`23` PNGs Inspected)

- **Strengths (real player delight):** Hand-painted backgrounds (`S03` Bazaar, `S06` Office, `S09` Kitchen, `S08` Barracks, `S14` Night Camp) look cohesive, warm, and genuinely memorable. Boss sprites (`clerk`, `chef`, `sergeant`), giant chasing `mother`, and the night lantern/firefly lighting on `S14` give real personality. `13-level-select-1280x720.png` looks clean and inviting. `18-real-prologue-1280x720.png` silent-film framing is charming.
- **Confirmed visual defects / gaps:**
  - **`P0` invisible modal headings:** `14-help-modal-1280x720.png` & `15-settings-modal-1280x720.png` (`1.07:1` cream-on-white).
  - **`P1` daylight HUD washout:** `02-s01`, `06-s03`, `07-s04`, `08-s08`, `09-s06`, `10-s09` — `.level-hud`, `.score-hud`, `.time-hud` wash out white-on-cream.
  - **`P1` mobile boss collapse:** `vp-boss3-320x568.png`, `vp-boss3-390x844.png`, `16-hc-hud125-boss-390x844.png`, `21-vp-boss3-667x375.png`.
  - **`P1` mobile menu collapse:** `vp-menu-320x568.png`, `19-vp-menu-667x375.png`.
  - **`QUALITY GAP` mixed art styles:** Flat black-outlined vector props (lollipop trees, grey car, red/yellow market stalls, flat white rounded sugar cubes that resemble floating notepads, grey barracks lockers) visually clash sharply against the hand-painted watercolor backgrounds (`01-menu`, `02-s01`, `06-s03`, `07-s04`, `08-s08`).
  - **`QUALITY GAP` language mixing:** English footer tagline `"NO WAR. JUST ADVENTURE."` and third-party English game titles inside an otherwise warm Persian UI.
  - **`QUALITY GAP` tiny bottom hint bar:** `.console-status` gameplay instructions (`F/J = بالش...`) are ~`10px` grey-on-dark and easy to miss.

---

## 10. Narrative, Dialogue & Character Consistency Audit

- **All `14` stages reviewed (`levels-dump.json` + `story.ts`):** Warm, funny, sincere Iranian barracks-humor tone works beautifully on paper (`S01` farewell, `S04` Mom's slipper chase, `S07`–`S14` heartfelt P.S. letters).
- **Critical delivery failure (`QA2-D01`):** Players currently experience **0%** of in-stage writing (`14` `this.say(...)` sites + `pendingMessage` + `14` stage intros, `18` S01 NPC lines, stomp barks, stealth alerts, ability unlock hints). The entire emotional core of **Chapter 1** (which also has **`0` letters**, whereas Chapter 2 has **`8` letters** S07–S14!) is completely erased in gameplay!
- **Copy/mechanic mismatches:**
  - `S14` subtitle promises *"دمپایی، پوتین و سوت!"* — Sergeant has **no slipper attack**.
  - `S12` sets `item: 'hat', itemName: 'دروازه'` (`levels.ts:303`).
  - `engine.ts:332` uses unlocalized Arabic/ASCII digits (`${this.state.total - this.state.collected}`) instead of `persian(...)` (currently masked by `QA2-D01`).
  - `S01`–`S06` contain `0` post-stage letters (noticeable tonal gap vs `S07`–`S14`).
  - Help modal omits **crouch-throw for floor rats** (`h=28` cleared by standing throw `y-56 ± 12`), **second-press parry timing**, and visual keycaps for `F`/`J`/`S`/`P`/`Esc`.

---

## 11. Audio Technical Review (`Listening UNVERIFIED`)

- **Verified technically (`STATIC` + `BROWSER`):** Web Audio synthesizer (`src/game/audio.ts`, `318` lines) initializes cleanly (`ctxState: "running"`, `masterGain: 0.85`, `musicLPFreq: 18000` during play, `hasTheme: true`, `hasAmb: false` on S02 office theme). `sfx()` & `playTheme()` cover themes, ambience (`wind`, `crowd`, `birds`, `crickets`), reverb convolver, and feedback delay.
- **Confirmed technical defect (`AUD1-08`, `P2`):** `pause(true)` (`audio.ts:104-110`) sets `master.gain` to `0.5` and `musicLP` to `520 Hz` (verified live: `isPaused: true`, `ctxState: "running"`, `masterGainTarget: 0.529` decaying toward `0.50`, `musicLPFreq: 2177` decaying toward `520`). Music & ambience **continue playing muffled** while paused rather than pausing cleanly or honoring player silence.
- **Confirmed UX gap:** No volume slider (only binary mute toggle), no separate Music vs SFX sliders.
- **`UNVERIFIED`:** Actual musical quality, melody pleasantness, SFX clipping/loudness balance, ambient bird/cricket randomness (`Math.random()`), Persian emotional fit, and mobile speaker translation were **NOT listened to** (headless sandbox has no audio output device).

---

## 12. Accessibility, Comfort & WCAG Contrast Audit

| Check | Status | Measured Evidence |
|---|---|---|
| **Modal `h2#modal-title` contrast** | **`FAIL` (`P0`)** | `rgb(247,239,216)` on `rgb(248,247,242)` = **`1.07:1`** (needs `>=4.5:1` / `3:1` large) |
| **Help `.help-grid strong` contrast** | **`FAIL` (`P0`)** | `rgb(247,239,216)` on `rgb(248,247,242)` = **`1.07:1`** |
| **Modal `.modal-description` contrast** | **`FAIL` (`P2`)** | `rgb(140,147,126)` on `rgb(248,247,242)` = **`2.97:1`** |
| **Help `.help-grid p` contrast** | **`FAIL` (`P2`)** | `rgb(149,155,136)` on `rgb(248,247,242)` = **`2.67:1`** |
| **Daylight `.level-hud` / `.score-hud` / `.time-hud`** | **`FAIL` (`P1`)** | Cream text on overridden pale translucent cream (`rgba(..., 0.267)` / `rgba(..., 0.6)`) |
| **Toolbar icon button target sizes** | **`FAIL` (`P1`)** | `22×22px`–`23×23px` (fails WCAG 2.5.8 `24×24px` & HIG `44×44px`) |
| **Mobile touch control target sizes** | **`FAIL` (`P2`)** | `40×40px` (`<=680px`), desktop crouch `42×48px` (below `44×44px`) |
| **Focus trap (`App.tsx`)** | `QUALITY GAP` | Traps `button`/`input`/`textarea` but skips `select` (minor now; future-risk) |
| **Colorblind parry cue** | `PARTIAL` | Pink projectiles add a rotating `7px` star + pulsing radial aura (`art2.ts:495`) — good concept, too small on narrow mobile |
| **`prefers-reduced-motion` & `reduceFlash`** | `PASS` (Partial) | `reduceMotion` detected live (`true`), disables `flash`, zoom & shakes; `reduceFlash` disables full-screen flash in canvas & cutscene particles |
| **High-contrast mode coverage** | **`FAIL` (`P2`)** | Misses `.touch-controls`, `.detect-hud`, `.chase-bar`, `.ability-hud`, `.cut-sub`, `.game-menu` |
| **`hudScale: 125%` layout safety** | **`FAIL` (`P1`)** | Collides `.boss-bar` into `.level-hud` & `.score-hud` on `390×844` (`16-hc-hud125-boss-390x844.png`) |
| **Mobile notch safe-area insets** | `STATIC GAP` | `game-layers.css:269` sets `bottom: max(10px, env(safe-area-inset-bottom))` — omits `left`/`right` `safe-area-inset-*` for landscape notched phones |
| **Screen reader live announcements (VoiceOver/NVDA)** | `UNVERIFIED` | ARIA `role="meter"`/`progressbar`/`status` present in DOM, untested with real assistive tech |

---

## 13. Production, Performance & Offline Compatibility

- **Bundle & Runtime (`BUILD` + `BROWSER`):** Fresh Vite single-file build `543.40 kB` (`167.72 kB` gzip), `0` console errors, `0` page errors, `0` failed requests, `0` broken engine sprites (`naturalWidth > 0`), `Vazirmatn` loaded cleanly.
- **Performance Telemetry (`S03` Explore, `179` frames active right-run):** `avg 16.67 ms` (`60 FPS`), `p95 16.8 ms`, `p99 16.8 ms`, `max 16.8 ms`, `0` frames `>33.4 ms`, `124` DOM nodes, `9.5 MB` JS heap. *(Note: low-end mobile CPU throttling & WebGL/Canvas battery drain remain `UNVERIFIED`.)*
- **Offline Standalone HTML (`public/sarbaz-sefr.html`):** Launches cleanly via `file://` (`0` errors, `0` failed network requests, embedded fonts work, prologue cutscene renders, skipping enters S01 `مرحله ۰۱` HUD). **HOWEVER:** artifact is **stale** at `02c0acc` (`9f8eb81b...`, missing `DEV-001` `90e3825`), so offline players do not have the fixed pillow hitboxes or elevated one-way platform sides.
- **Physical Device Matrix:** Real iOS Safari, Android Chrome, low-end Android WebView, hardware keyboard + touch hybrid, and offline file-viewer apps (`Files`/WhatsApp/Telegram HTML preview) are **`UNVERIFIED` / `NOT RUN`**.

---

## 14. Comparative Craft Expectations (Principles, No Arbitrary Scores)

Measured against core player-experience principles popularized by *Cuphead*, *Celeste*, and *Ori* (the very titles the Level Select cards cite):
- ***Cuphead* boss clarity & parry rhythm:** *Strong foundation* (distinct 3-phase silhouettes, telegraph `!` + aura, EX cards), **gaps:** `0%` pink parryables in P1, `3.2%` Chef P3, `t=0` instant attack spawns without windup frames, hazards surviving phase shifts, buried EX meter on phones, invisible taunt/dialogue.
- ***Celeste* responsiveness & forgiveness:** *Strong foundation* (coyote time, jump buffer, variable jump cut, dash-jump cancel, precision fall respawn with `0` heart loss, generous checkpoints), **gaps:** paused `setKey()` buffer mutation, non-idempotent `finish()`, undocumented crouch-throw & drop-through in key grid.
- ***Ori* escape readability & atmosphere:** *Strong foundation* (beautiful painted art, dynamic speed ramp, storm/mother silhouettes, crisp dust/lighting), **gaps:** `time-hud` / `level-hud` washout, `chase-bar` overlapping `level-hud` on `320×568`, flat vector foreground props breaking painted immersion.

---

## 15. Complete Defect & Opportunity Register (`P0`–`P3`)

| ID | Severity | Type | Area | Summary & File Reference | Acceptance Criteria (for `SARBAZ-QA-003`) |
|---|---|---|---|---|---|
| **`QA2-D01`** | **`P0`** | `CONFIRMED DEFECT` | Narrative / Gameplay | All `say()`/`message` lines (`14` intros, `18` S01 NPC lines, prompts, alerts, barks) unrendered (`src/App.tsx`, `src/game/engine.ts:314`) | Accessible, non-overlapping in-game speech/banner displays `game.message` cleanly across all `9` viewports, pauses/advances naturally without blocking jumps/buttons, and passes Persian digit localization (`engine.ts:332`). |
| **`AUD1-01`** | **`P0`** | `CONFIRMED DEFECT` | UI / Accessibility | `:root { color:#f7efd8 }` (`src/styles/game-layers.css:224`) makes ALL `.modal h2` & `.help-grid strong` invisible (`1.07:1` contrast) | Set explicit dark ink on `.modal` (`color: #2d2a24`) and raise `.modal-description` / `.help-grid p` contrast to **`>=4.5:1`** (WCAG AA) across all 4 modals. |
| **`QA2-D02`** | **`P0`** | `CONFIRMED DEFECT` | Mobile UX | Jump button clipped off-screen on **`320×568`** (`right: 358>320`) **and** past console on **`360×640`** (`right: 358>350`) (`src/styles/game-layers.css:334`) | Zero touch buttons extend outside viewport or `.game-console` on `320×568`–`1440×900`. All touch buttons fit inside safe container bounds. |
| **`QA2-D03`** | **`P1`** | `CONFIRMED DEFECT` | Boss UI / Mobile | `.super-hud` buried by touch controls on **`6/9` viewports** (`320,360,390,430,667,768`) × all `3` bosses (`18/27` fail); duplicate 3-heart meters | `0` overlaps between `.super-hud`, `.boss-bar`, `.score-hud`, `.level-hud`, and touch buttons across all `9` viewports × `3` bosses (including `390×844` fullscreen). Remove duplicate hearts. |
| **`AUD1-04`** | **`P1`** | `CONFIRMED DEFECT` | State / Integrity | `GameEngine.finish()` (`src/game/engine.ts:360`) lacks `phase !== 'playing'` guard — double-call doubles score (`1700→3400`) & re-fires `onComplete` | Guard `if (this.state.phase !== 'playing') return;` at line 360. Calling `finish()` twice keeps score, stars, grade, and callbacks identical (`1×`). |
| **`QA2-D08`** | **`P1`** | `CONFIRMED DEFECT` | Contrast / HUD | Higher-specificity CSS overrides `.level-hud`/`.score-hud` (`rgba(243,235,206,0.267)`) & `.time-hud` (`rgba(245,237,216,0.6)`) behind cream text | Fix cascade so `.level-hud`, `.score-hud`, `.time-hud`, `.mission-hud` render dark translucent plates (`>=4.5:1` contrast) on all daylight & night stages. |
| **`QA2-D04`** | **`P1`** | `CONFIRMED DEFECT` | Mobile Menu | `320×568` menu collapses `.level-hud`/`.score-hud` into `سرباز صفر` logo and buries hero/mother/cat (`vp-menu-320x568.png`) | Hide or compact corner HUD badges on `menu` phase `<=680px`; reflow title & buttons with zero collisions on `320×568` & `360×640`. |
| **`QA2-D05`** | **`P1`** | `CONFIRMED DEFECT` | Release / Offline | `public/sarbaz-sefr.html` stale (`02c0acc`), missing `DEV-001`; Drive `04_CURRENT_RELEASE/` stale (`4156fd8`) | After P0/P1 fixes pass QA, rebuild `public/sarbaz-sefr.html`, run offline static + live `file://` behavioral checks, and promote Drive release only after sign-off. |
| **`AUD1-05`** | **`P1`** | `CONFIRMED DEFECT` | Comfort / HUD | `hudScale: 1.25` collides `.boss-bar` into `.level-hud` & `.score-hud` on `390×844` (`16-hc-hud125-boss-390x844.png`) | Clamp/reflow scaled HUD elements (or flex/grid top bar instead of absolute overlap) so `hudScale: 1.25` has `0` collisions on `320–1440px`. |
| **`AUD1-07`** | **`P1`** | `CONFIRMED DEFECT` | Lifecycle / Mobile | `document.visibilitychange` (`hidden`) does **not** pause (`phaseAfterVis: "playing"`) (`src/game/engine.ts:153`) | Attach & clean up `document.addEventListener('visibilitychange', ...)` calling `blur()`/`pause()` when `document.hidden`. |
| **`AUD1-09`** | **`P1`** | `CONFIRMED DEFECT` | Touch / WCAG | `.console-toolbar` buttons are **`22×22px`–`23×23px`** (below WCAG 2.5.8 `24×24px` & mobile `44×44px`) | Expand clickable/touch hit area of toolbar buttons to at least `32×32px` desktop / `44×44px` coarse pointer (`padding` or `min-width/height`). |
| **`AUD1-10`** | **`P1`** | `CONFIRMED DEFECT` | Mobile Explore/Stealth/Escape | `S03`/`S11` minimap under `.level-hud` (`390×844`); `level×detect` (`320,360`); `level×chase` (`320`) | Move minimap below top HUD row or compact badges on `<=680px`; zero overlaps on `explore`, `stealth`, `escape` across `320–1440px`. |
| **`QA2-D06`** | **`P2`** | `CONFIRMED DEFECT` | Boss Framing | Portrait `virtualW=600` compresses boss gap to `270px`; `1280×720` shrinks to `877px` (`547px` gap); boss bar occludes face on mobile | Set sensible minimum virtual width (`>=760px` or camera zoom/layout adjustment) on mobile boss arenas and keep `.boss-bar` above boss head sprite. |
| **`QA2-D07`** | **`P2`** | `CONFIRMED DEFECT` | Boss Balance | P1 **`0%` pink** all 3 bosses, Chef P3 **`3.2%`**, `t=0` instant attack spawns, `exPerHit: 0.045` (`23` hits/card), no phase taunt | Guarantee pink parryable attacks across P1–P3 (incl. Chef P3), add `>=0.35s` telegraph windup before `stamp`/`tomatoes`/`rain`/`slam`/`combo`, rebalance `exPerHit` (~`0.08–0.10`), add phase-shift line. |
| **`AUD1-06`** | **`P2`** | `CONFIRMED DEFECT` | Boss Fairness | Active `projs` & `warns` (`1, 1`) **survive phase shift** (`src/game/engine.ts:762-763`) | Clear or fade out active `projs`/`warns` on phase transition so players are not hit during transform freeze. |
| **`AUD1-08`** | **`P2`** | `CONFIRMED DEFECT` | Audio | `audio.pause(true)` keeps `AudioContext` `running` at `master.gain=0.5` (`520Hz` LP) (`src/game/audio.ts:104-110`) | Suspend/gain-ramp to `0` (or add explicit "Muffle vs Mute while paused" toggle) so paused games stop making audible music/ambience. |
| **`AUD1-11`** | **`P2`** | `CONFIRMED DEFECT` | Input Hygiene | `setKey()` mutates `jumpBuffer`/`dashBuffer`/`pressed` while `paused` (`src/game/engine.ts:227`) | Guard `if (down && this.state.phase !== 'playing') return;` for gameplay buffers/keys (while allowing key release cleanup). |
| **`AUD1-12`** | **`P2`** | `CONFIRMED DEFECT` | Cutscene Defensive | `startCutscene(unknownId)` leaves canvas trapped on solid `#c5e0dd` blank screen (`engine.ts:266`, `cutscene.ts:32`) | Validate `if (!SCENES[id]) return;` **before** changing `state.phase` or emit fallback to `'menu'`. |
| **`AUD1-13`** | **`P2`** | `CONFIRMED DEFECT` | Toolbar UX | Dead Play (`▶`) button renders `disabled: false` on `gameover`/`complete`/`cutscene` (`App.tsx:280`) | Set `disabled` appropriately or wire to Replay/Continue/Skip. |
| **`AUD1-14`** | **`P2`** | `CONFIRMED DEFECT` | Backup UX | `{broken json` / `{"code":null}` report `"کد پشتیبان خالی است."` instead of invalid format (`App.tsx:557`) | Distinguish empty input vs malformed JSON vs missing `code` field in error status text. |
| **`QA2-D09`** | **`P2`** | `CONFIRMED DEFECT` | Touch Accessibility | Mobile touch buttons `40×40px` (`<=680px`), desktop crouch `42×48px` (below `44×44px`) | Bring coarse-pointer touch targets to `>=44×44px` (`<=680px` compact two-row or radial layout so they don't clip!). |
| **`QA2-D10`** | **`P2`** | `CONFIRMED DEFECT` | Landscape Mobile | `667×375` menu buries Mother/Hero & chops speech bubble; `.cut-sub` floats over upper sky (`19`, `20`) | Compact landscape menu buttons and move `.cut-sub` cleanly into lower band / bottom safe-area. |
| **`AUD1-15`** | **`P2`** | `QUALITY GAP` | Mobile Results | `.result-criteria` hidden (`display: none`) on all screens `<=680px` (`game-layers.css:221`) | Display concise 1-line star/rank criteria on mobile results too. |
| **`AUD1-16`** | **`P2`** | `QUALITY GAP` | Art Cohesion | Flat vector foreground props (trees, car, lockers, white cube sugar) clash sharply with watercolor backgrounds | Replace/re-paint key recurring props (tree, car, locker, stall, sugar cube) with textured hand-painted sprites matching backgrounds. |
| **`AUD1-17`** | **`P2`** | `QUALITY GAP` | Onboarding / Controls | Help `.help-grid` omits `F`/`J` (throw), `S` (crouch/drop-through/rat throw), `P`/`Esc` (pause); no legend for S/A/B/C/D; `۰/۰ قند` shown on bosses | Expand Help grid, add rank legend, hide/suppress sugar metric on stages with `sugarTotal === 0`, document second-press mid-air parry. |
| **`AUD1-18`** | **`P2`** | `QUALITY GAP` | Comfort Coverage | High-contrast CSS omits `.touch-controls`, `.detect-hud`, `.chase-bar`, `.ability-hud`, `.cut-sub`, `.game-menu`; landscape missing `safe-area-inset-left/right` | Extend `[data-high-contrast="true"]` rules and add `env(safe-area-inset-left/right)`. |
| **`QA2-D11`** | **`P3`** | `CONFIRMED DEFECT` | Data / Copy | S12 `item:'hat' / 'دروازه'`; S14 promises slipper (`دمپایی`) w/ 0 slipper attack; unused types (`'day'`, `'barber'`, `'boot'`, `'painted'`); Ch.1 has `0` letters | Align S12 item metadata, add S14 slipper projectile OR update subtitle, prune dead enum members, consider Ch.1 post-stage letters. |
| **`AUD1-19`** | **`P3`** | `DESIGN RISK` | Progression / Legal | All `14` stages unlocked immediately (S14 spoilers/difficulty spike); Level Select displays third-party game names (`Cuphead`, `Hollow Knight`, `Ori`, `Celeste`, etc.); Ch.1/2 reuse thumbnails (`S01/S04`, `S02/S06`, `S13/S14`) | Consider optional spoiler-guard unlock toggle; review whether citing third-party trademarks inside UI cards is desired; paint distinct card thumbnails or crop badges. |
| **`AUD1-20`** | **`P3`** | `IMPROVEMENT OPPORTUNITY` | Settings / Polish | Add volume sliders (Music/SFX), Reset Progress button (with confirm), JSON file-upload `<input type="file">`, Help icon inside Pause/Toolbar, localize `"NO WAR. JUST ADVENTURE."`, defer default `localStorage` writes until user changes preference, add `select` to modal focus trap | High-impact QoL backlog for post-blocker polish sprint. |

---

## 16. Cross-Team Independent Audit Protocol (`SARBAZ-AUDIT-PROTOCOL`)

To prevent groupthink, blind spots, and rubber-stamping between Engineering and independent audit teams:
1. **Commit-pinning:** Every audit header must pin exact `branch`, `kickoff HEAD`, `game code HEAD`, and offline artifact `SHA-256` before writing findings.
2. **Blind execution window:** Competing QA/audit teams **must not** read each other's draft conclusions until each team has independently uploaded its raw report (`02_QA_REPORTS/`) with checksums.
3. **Reconciliation matrix (post-blind phase only):** Coordinator diffs findings across reports into: (a) **Confirmed by 2+ teams**, (b) **Found by 1 team only** (requires targeted live reproduction before dismissal), and (c) **Disputed** (resolved strictly by reproducible script/screenshot, never seniority).
4. **Evidence bar:** Zero "looks fixed" claims; every closure requires exact commit SHA, automated probe output, and visual screenshot proof across affected viewports.
5. **Release gate:** PR #1 merge & Drive `04_CURRENT_RELEASE/` promotion require: `0` open `P0`, `0` open `P1`, fresh offline HTML rebuilt from the exact release commit, `SARBAZ-QA-003` sign-off, and completed human playtest notes (or explicit CEO waiver logged in `00_PROJECT_CONTROL/`).
6. **Append-only hygiene:** All historical reports, manifest entries, and `SYNC-LOG.md` runs remain immutable (`v01`, `v02`, ...); zero private Drive URLs/IDs, tokens, or emails enter public GitHub.

---

## 17. Human Playtest Plan (`3–5` Real Players — **`NOT RUN`**)

*Status:* **`NOT RUN`** (sandbox has no human playtesters; zero reactions fabricated).

- **Cohort (`3–5` players):** `1` non-gamer family member (mobile portrait `360–390px`), `1` casual mobile player (`667×375` landscape), `1–2` PC platformer players (`1280×720` keyboard), `1` player sensitive to flashing/contrast (testing `highContrast` + `reduceFlash` + `hudScale: 1.25`).
- **Observed protocol (no coaching for first 5 minutes):** Launch fresh session → Settings/Help readability → Opening cutscene → S01 talk to 6 NPCs → S02 stealth → S03 explore + crouch-throw rat → S06 boss (try parrying pink items!) → S04 escape → complete & retry → reload.
- **Metrics recorded:** First-death cause, time to discover `E`/`F`/`S`/`Shift`/double-tap parry, whether players ever notice `.console-status` text, readability ratings on daylight stages & modals, boss frustration vs laughter spikes, audio volume/mix comfort (headphones + phone speaker), and exact device/OS/browser bugs.

---

## 18. Release Readiness Verdict & Immediate Prioritized Action Plan

### Verdict: **`WITHHOLD`**

*Sarbaz Sefr* is genuinely charming, technically clean under the hood (`0` runtime errors, `60 FPS`, resilient parsing), and very close to something special — **but `P0` invisible modal headings (`1.07:1`), `P0` invisible dialogue/NPC lines (`14` `this.say(...)` calls), `P0` clipped Jump on `320×568` & `360×640`, `P1` `18/27` mobile/tablet boss HUD collisions, `P1` non-idempotent `finish()`, `P1` daylight HUD washout, and stale offline/release HTML strictly prohibit release or PR #1 merge today.**

### Recommended Fix Sequence
1. **Sprint A (`P0` Blockers — ship first):** Fix `:root` color inheritance on `.modal` (`AUD1-01`); implement non-blocking, accessible `state.message` dialogue/banner UI (`QA2-D01`); rebuild mobile touch control layout so `320×568` & `360×640` never clip (`QA2-D02`) and `6/9` viewports stop burying `.super-hud` (`QA2-D03`).
2. **Sprint B (`P1` Integrity, HUD & Lifecycle):** Add `phase !== 'playing'` guard to `finish()` (`AUD1-04`); fix `.level-hud`/`.score-hud`/`.time-hud` CSS cascade (`QA2-D08`); fix `320×568` menu layout (`QA2-D04`), `hudScale: 1.25` collisions (`AUD1-05`), `visibilitychange` pause (`AUD1-07`), toolbar button target sizes (`AUD1-09`), and minimap/detect/chase overlaps (`AUD1-10`).
3. **Sprint C (`P2`/`P3` Boss Balance, Hygiene & Content):** Clear boss `projs`/`warns` on phase shift (`AUD1-06`), add P1–P3 pink parry guarantees + telegraph windups (`QA2-D07`), fix `audio.pause` muting (`AUD1-08`), guard paused `setKey()` (`AUD1-11`), guard unknown cutscene IDs (`AUD1-12`), fix backup JSON error text (`AUD1-14`), disable dead toolbar Play (`AUD1-13`), refine `667×375` menu/cutscene (`QA2-D10`), surface mobile `.result-criteria` (`AUD1-15`), update Help grid (`AUD1-17`), and clean `QA2-D11` data mismatches.
4. **Release Gate:** Rebuild `public/sarbaz-sefr.html`, run live `file://` behavioral check (`QA2-D05`), execute independent **`SARBAZ-QA-003`** retest + **3–5 human playtests**, then seek CEO sign-off before merging PR #1 and promoting Drive `04_CURRENT_RELEASE/`.
