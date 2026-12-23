---
schema_version: "1.0.0"
document_id: "DOC-QA-001"
task_id: "SARBAZ-QA-001"
category: "qa"
version_id: "v01"
original_title: "SARBAZ-QA-001 — Independent baseline audit"
original_filename: "SARBAZ-QA-001-audit-report.md"
original_format: "text/markdown"
conversion_method: "none (verbatim raw UTF-8 bytes copied after YAML provenance header)"
logical_source_ref: "My games/Sarbaz Sefr/Agent-Sync/SARBAZ-QA-001-audit-report.md"
source_revision: "2"
source_created_at: "2026-12-20T20:09:28.363Z"
source_modified_at: "2026-12-20T20:09:28.363Z"
mirrored_at: "2026-12-20T20:11:54Z"
source_url: "[REDACTED — PRIVATE DRIVE URL]"
source_sha256: "f7bf290e1cb5a94ff757213d85b7415f5af6fd63c7718fdb7f92e478b958d4bf"
mirror_sha256: "RECORDED_IN_SYNC_MANIFEST_AND_SYNC_LOG"
hash_scope: "source=raw unmodified Drive bytes (13820 B); mirror=complete committed UTF-8 file including this header (recorded in SYNC-MANIFEST.md and SYNC-LOG.md)"
redaction_status: "NONE"
redactions_applied: "none (0 sensitive matches in pre-mirror security scan)"
supersedes: "NONE"
approval_ref: "CEO-CHAT-2026-12-20-SYNC-QA-REPORT"
---

# SARBAZ-QA-001 — Independent baseline audit

**Audit date:** 2026-12-20  
**Target:** `eric0crowley/Victor-on-the-way-to-military-`  
**Audited commit:** `4156fd8c6093688867ba2dc715b13e5ebfba0445`  
**Audit mode:** independent, source-read-only assessment. No source edits, Drive writes, or PR mutations were made. This Markdown report is the local deliverable.

## Executive decision

**WITHHOLD implementation/release acceptance.**

The TypeScript, production build, static audits, offline packaging, core mechanics, persistence/recovery, and several gameplay probes passed. However, reproducible responsive-layout defects make gameplay/result controls clipped or unhittable at common mobile and short-landscape viewports. These are release-blocking usability defects, not merely cosmetic issues.

The earlier Stage 2 routes failure is **not** evidence of an unavoidable softlock. A separate deterministic engine-input route completed Stage 2 with the live patrols present, all three collectibles, and the exit, with zero hits. A complete human/natural 14-stage playthrough was still not performed.

## 1. Target and integrity

| Item | Result |
|---|---|
| Arena HEAD audited | `4156fd8c6093688867ba2dc715b13e5ebfba0445` |
| Remote `main` | `4fd13414a79e3d2e5639d6daff1797933722c02e` |
| PR #1 | Open and unmerged in the fetched GitHub HTML page; 36 commits into `main`, reported as 13,904 additions and 1 deletion |
| Mirror branch | `chore/sarbaz-agent-sync-mirror` absent at the last `git ls-remote` check |
| Local HTML exports | `public/sarbaz-sefr.html` and `dist/sarbaz-sefr.html` both SHA-256 `19f1309fce4c40cedcb5685e9c14ff6c050b452519380d36e224cb7f2881bcce`; this matches the previously recorded raw-GitHub HTML hash |
| JPEG | SHA-256 `648d76e43f4da53bc2729d92246c4e0fe5d95c750c6c91f2d2accd678f59cd59`; byte-equal to the GitHub copy |
| ZIP | SHA-256 `67aa6c8e35937f896ee414b48d1763aa8f25b6becdebb869ec45fc039604d17b`; CRC/comment checked and all 109 stripped-prefix blobs matched |
| Drive HTML | Raw-byte equality **not verified**. Public unauthenticated download redirected to sign-in; that download was not reused |

PR #1's description was treated as a claim, not as independent acceptance evidence. Its assertion that mobile completion-letter layout was restored is contradicted by the hit-test results below. The unauthenticated GitHub API request returned HTTP 403; the Open-state evidence is the fetched HTML page.

## 2. Test setup

- Read-only extracted source: `/tmp/sarbaz-baseline-audit.N3Sehw/Victor-on-the-way-to-military--4156fd8c6093688867ba2dc715b13e5ebfba0445`
- Node 22 was used for TypeScript and the individual audits. Node 20 could not parse the aggregate command's `--experimental-strip-types` option.
- A temporary Vite server was used for browser probes and has been stopped; port 5173 is closed and no audit Vite/Chrome processes remain.
- The retained Chrome executable/wrapper was used after the wholesale Playwright browser installation failed with `ENOSPC`.
- Layout checks used mobile/touch contexts at:
  - `844×390` (landscape)
  - `390×844` (portrait)
  - `667×375` (short landscape)
  - `320×568` (small portrait)
- The final layout matrix waited **1,200 ms** after each state change, beyond the menu/result animation durations, to distinguish settled failures from transient animation geometry.

## 3. Verified passes

### 3.1 Static and build checks

| Check | Result |
|---|---|
| `npx tsc --noEmit` | Exit `0` |
| Temporary Vite build | Exit `0`; `index.html` `536.17 kB`, `166.51 kB` gzip |
| Levels audit | Passed: 14 levels, 2 chapters, 3 bosses, 13 images |
| Physics audit | Passed: 8 checks |
| Traversal audit | Passed: 160 checks; 21 gaps; single jump `250px`, dash jump `365px`, double-dash `540px` |
| Camera audit | Passed: 36 checks |
| Progression audit | Passed: 57 checks |
| Performance audit | Passed: 19 checks; `sim100kMs=21.82` |
| Features audit | Passed: 46 checks |

The levels audit (`scripts/audit-levels.mjs:16–59`) checks metadata, bounds, and assets; it does **not** prove reachability or playability.

### 3.2 Offline package and basic offline browser flow

Offline-static audit:

- `bytes=7005617`
- `embeddedImages=51`
- `embeddedFonts=3`
- `remoteResources=0`
- `standaloneReferences=0`
- `behaviorTested=false`

An independent `file://` browser probe passed 13 checks covering the title/menu, absence of marketing sections, 14 stage tiles, 51/51 nonzero image decodes, Vazirmatn font loading, zero desktop network requests, and zero desktop/mobile page errors. ArrowRight changed the gameplay canvas hash (`997917af…` to `d7cbf0aa…`); the HUD showed `۰ / ۶` and `قند ۲/۱۳`; pause/resume passed.

This is basic offline coverage, not a complete offline playthrough.

### 3.3 Mechanics, touch, and audio

- Standalone mechanics audit: passed (`mechanics: passed`).
- CDP touch at `390×844`: movement `140 → 263.250689`, jump `y=420 → 367.154`, and crouch `true` passed.
- With explicit elapsed/state setup, throw changed shots `0 → 1`; a fresh EX check after `emit()` changed super `1 → 0` and shots `0 → 1`.
- Audio lifecycle probe selected all 14 themes (`"1"`–`"14"`) with a running context/timer and no page errors; pause/resume executed.
- Settled UI mute check: after muting, `enabled=false` and master gain `0`; after unmuting, `enabled=true` and master gain `0.8500000238418579`. No page errors. The earlier nonzero muted reading was a transitional gain value, not a confirmed mute defect.
- Audible sound quality and the complete mute experience were not manually evaluated.

### 3.4 Persistence and recovery probes

An isolated browser context verified:

- Corrupt stored profile/progress data falls back to the default subtitle `ماجرای ویکتور` and default sound state.
- Profile name `رفیق QA` and an uploaded PNG data URL persist; after reload the subtitle is `ماجرای رفیق QA`.
- Backup generation produces a versioned `SS1.` code; valid backup restore succeeds.
- A modified checksum is rejected with the Persian status message `کد پشتیبان دست‌کاری شده یا آسیب دیده است.` The initial probe's false result was a selector error, not a product failure.
- Live `prefers-reduced-motion` changes are observed: reduced motion `true` and then `false` both propagated to the engine.
- No page errors were recorded in these probes.

### 3.5 Stage 2 and stealth

A deterministic Stage 2 engine-input route used the real level data and **live patrols**, without forced collectible filling, patrol removal, or invulnerability. It used movement and jump inputs and reached:

- collectibles `3/3`
- exit interaction followed by `phase=complete`
- lives `3`, hits `0`

This clears the specific suspicion of an unavoidable Stage 2 softlock, but it is not a human playthrough or a complete routes-suite pass.

A controlled stealth fixture also passed:

- crouching at cover: `hidden=true`, detection `0`, lives `3`
- leaving cover: detection increased, one hit/life lost
- the final life produced `phase=gameover`

## 4. Defect register

### UI-01 — Blocker: completion/result actions are clipped and unhittable

**Evidence:** settled forced-result matrices at all four viewports. `finish()` was used only to isolate the result layout; these are not claims of natural completion.

| Viewport | Affected displayed stages | Settled result |
|---|---|---|
| `844×390` | 9, 13, 14 | Stage 9 has two failed buttons (one outside the stage, one outside the viewport); stage 13 has the return button outside the stage and unhittable; stage 14 has both buttons outside the viewport and unhittable. The other 11 stages passed both button hit-tests. |
| `390×844` | 7–14 | Both buttons fail. They remain inside the viewport but are outside the clipped stage and fail hit-testing. Stages 1–6 passed. |
| `667×375` | All 1–14 | Both buttons are below the viewport and unhittable. |
| `320×568` | 1–14 | For stages 1–6 the return button is outside the stage and unhittable; for stages 7–14 both buttons fail. The buttons are inside the initial viewport but clipped by the stage. |

Additional forced-state fullscreen evidence:

- `844×390`: all 14 result screens passed both button hit-tests.
- `667×375`: stages 1–6 passed, but stages 7–14 each had one unhittable button.
- Stage 14 at `390×844` fullscreen passed both buttons.

**Why it fails:** `.game-stage` has `overflow: hidden` (`src/index.css:326–331`), while `.state-overlay` is an absolute, centered overlay without its own scrolling (`src/index.css:707–725`). The result layout and letter content are defined in `src/styles/game-layers.css:123–150`; the actions are rendered in `src/App.tsx:362–386`. Content taller than the stage is clipped rather than made reachable.

**Scroll check:** at `390×844`, `320×568`, and the `844×390` stage-14 case, `scrollHeight == innerHeight` and `scrollY` remains `0`; page scrolling cannot recover the controls. At `667×375`, page scrolling can expose some controls but moves the gameplay HUD offscreen, so it is not an adequate layout solution.

**Impact:** on affected result screens the player cannot reliably advance or return to the start. This is release-blocking.

### UI-02 — High: menu and cutscene controls overflow short viewports

**Settled observations:**

- At `667×375`, menu buttons 4–6 (`نام و چهره`, `صدای روشن`, `راهنما`) are below the viewport and unhittable.
- At the same viewport, the prologue cutscene's `ادامه` and `رد کردن` controls are below the viewport and unhittable. The earlier four-cutscene matrix (`prologue`, `party`, `chapter`, `ending`) had the same failure at `667×375`.
- At `320×568`, the menu help button is outside the stage and unhittable even though its center remains inside the viewport.
- The settled menu/prologue checks passed at `844×390` and `390×844`; the earlier four-cutscene matrix also passed at `844×390`, `390×844`, and `320×568`.

Relevant layout code includes `src/styles/game-layers.css:228–260` (menu), `:95–105` and `:147` (cutscene controls), and `src/App.tsx:304–319` and `:348–356` (rendered controls).

**Impact:** users on short landscape devices can lose access to profile, sound, help, and cutscene navigation. This is a high-priority responsive defect.

### UX-03 — Medium: boss HUD/touch-control overlap

Earlier ordinary mobile/desktop probes observed:

- At `844×390`, boss stages 6, 9, and 14 had `.super-hud` overlap with crouch/throw/dash controls.
- At `390×844`, the same boss stages had EX/HUD overlap.

The affected controls remained hit-testable in those measurements, so this is classified as a visual/usability issue rather than a second release blocker. It still needs a mobile visual pass.

## 5. Test-harness findings and non-defects

These results should not be misreported as product failures:

- `scripts/routes.mjs` exited `1`; Stage 2 ended `playing` with `hits=94`, `secs=750`, and `lastX=1716`. The harness resets lives near zero (`routes.mjs:73`) and forcibly fills missing collectibles (`routes.mjs:74–76`), so its rows are not ordinary player behavior. The independent live-patrol Stage 2 route passed.
- The aggregate `scripts/verify.mjs` run timed out after about 274 seconds; its child `spawnSync node` failed with `ETIMEDOUT` at `verify.mjs:86`. No full UI PASS was established.
- `verify-offline.mjs` stops at `51 !== 31` at line 45. The 51-image count matches the exporter/static audit and all 51 images decoded; the assertion is stale rather than a confirmed gameplay defect.
- Synthetic `locator.dispatchEvent('pointerdown/up')` caused `setPointerCapture` errors. CDP `Input.dispatchTouchEvent` probes passed instead; the synthetic-pointer errors are not product exceptions.
- Node 20's aggregate static command exited `9` because `--experimental-strip-types` was unsupported. Node 22 individual audits passed.
- The offline probe's `window.__game` error is expected from `engine.ts:154`; it is not a product exception.

## 6. Remaining acceptance work and release recommendation

Do not approve implementation/release on the current evidence. After fixing UI-01 and UI-02, rerun:

1. Settled windowed and fullscreen result/menu/cutscene hit-tests at all four viewports, including stages with letters and bosses.
2. A complete natural 14-stage playthrough and the routes suite without forced collectibles, invulnerability, or patrol removal.
3. Full `verify.mjs` and offline behavioral coverage beyond the basic menu/pause flow.
4. Audible audio quality and mute/unmute behavior, plus manual touch/fullscreen acceptance.
5. Manual difficulty/softlock testing; the Stage 2 route probe alone is not enough.

No unit-test script was found. Historical verification JSONs/review documents predate this audit; QA-002 was design-only conditional acceptance and does not constitute implementation acceptance.

## 7. Evidence locations

- Read-only source and temporary dependencies/build: `/tmp/sarbaz-baseline-audit.N3Sehw/Victor-on-the-way-to-military--4156fd8c6093688867ba2dc715b13e5ebfba0445`
- Refreshed logs: `/tmp/sarbaz-baseline-audit.N3Sehw/audit-*-current.log`, `tsc-current.log`, and `build-current.log`
- Temporary build: `/tmp/sarbaz-baseline-audit.N3Sehw/dist-current/index.html`
- Reviewed screenshots: `/tmp/sarbaz-baseline-audit.N3Sehw/result-portrait.png` and `result-landscape.png`; older boss/small-landscape screenshots also remain in that directory
- Retained browser wrapper: `/tmp/sarbaz-baseline-audit.N3Sehw/chrome-wrapper`
- Local report: `/home/user/SARBAZ-QA-001-audit-report.md`

**Final status:** static/core checks passed; responsive UI acceptance failed; PR #1 remains Open/unmerged; no external writes or source changes were performed.
