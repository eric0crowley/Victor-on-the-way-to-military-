# Sarbaz Sefr — gameplay quality roadmap

A living, prioritized checklist. The aim is a polished, readable 2D game—not to claim a small web game is already AAA.

## P0 — Make the game legible and playable

- [x] Remove the website/landing-page shell; keep title, panels, settings, and stage select inside the game UI.
- [x] Restore visible in-game movement/action controls on desktop and touch devices. Keep the keyboard shortcuts and add tooltips/accessible labels.
- [x] Rebuild the soundtrack as a deterministic arrangement: written hooks, stable chord loops, measured bass, restrained percussion, and fewer harsh oscillator layers. Keep sound effects separate.
- [x] Remove references to absent kitchen/barber background files; make offline export include only assets that exist.
- [ ] Run the Playwright player-flow tests with Chromium available; verify menu → stage select → play → pause → restart on desktop and touch.

## P1 — Make characters and combat feel intentional

- [x] Give the chapter-two hero a distinct field-cap silhouette without obscuring a custom portrait.
- [x] Make attacks visible in the hero pose and connect pillow/EX inputs to a short, readable attack animation.
- [x] Rebuild Victor (`hero-civil-sheet.webp`, `hero-army-sheet.webp`) as 8-frame hand-inked illustrated sprite sheets (`idle/contactA/passing/contactB/jump/fall/attack/hurt`) with dedicated AI `army-hurt`, fix `friend-one` idle sneaker hole, add illustrated `cat`, `goat` & `rat` sprites (100% of enemies & NPCs now painted), add 4 high-frequency painted props/hazards (`crate`, `barrel`, `mud`, `spikes`), centralize assets in `src/game/characterManifest.ts`, and split `engineSceneDraw.ts` & `src/styles/game-layers.css`. (Still open: align `ENEMY_BOX` vs sprite heights, soften `civil[3]` head dip, velocity-couple patrol walk cadence, paint remaining vector hazards/decor, prune unused legacy CSS in `src/index.css`.)
- [ ] Play each boss encounter repeatedly; tune wind-up duration, safe lanes, projectile speed, parry windows, invulnerability, and phase transitions from observed deaths—not guesswork.
- [x] Improve hit feedback with Hitstop freeze frames (enemy stomp/boss hit), boss telegraph glow aura, recoil hurt pose, and surface-aware footsteps + low-pass stealth muffling (still needs interactive browser listening check).
- [x] Make throw, dash, jump, parry and EX cooldown/resource states visible in the touch controls (desktop keyboard actions remain available; visual HUD progress still needs browser verification).

## P2 — Test and polish the whole campaign

- [ ] Walk through all 14 stages with the refreshed HUD; log unclear goals, unreadable hazards, softlocks and difficulty spikes.
- [ ] Check mobile portrait/landscape, fullscreen controls, reduced motion, sound toggle and offline HTML export in a real browser.
- [ ] Commission/record original music stems if a synthesized Web Audio score still fails listening tests; do not present oscillator sketches as a finished soundtrack.
- [ ] Re-run route/reachability and mechanics checks after every physics/combat adjustment.

## Design principles selected after research

- **Celeste:** generous input buffering and coyote time make movement feel responsive without removing challenge. This project already has a 150 ms jump buffer and 120 ms coyote window; preserve them until playtesting shows a concrete problem.
- **Cuphead:** communicate parryable attacks with one unmistakable color, and let players watch boss behavior. Keep the current pink parry cue; evaluate the boss bar through playtests rather than copying or removing it on reputation alone.
- Do not copy another game's art or assets. Borrow the principles—consistent silhouettes, readable telegraphs, purposeful animation, strong audio motifs—and adapt them to this game's Persian comedy setting.

## Production ownership and acceptance gates

Departments are internal workstreams, not claims of a staffed studio. Keep the creative director as final scope/identity gate; do not expand scope before validating the current campaign.

| Department | Current priority / status | Acceptance gate |
| --- | --- | --- |
| Creative direction | Preserve Persian comedy, chosen portraits, and no eye-straining old-film treatment. Active review. | Every change reinforces the existing voice; no unapproved creative reset. |
| Gameplay & combat | Ground-hazard collision now follows visible hazard height; touch cooldown feedback added. Browser validation pending. | Mechanics regression suite passes; controls, collisions and jump buffering verified in browser. |
| Art & animation | Current Canvas/vector pipeline provides pose-driven locomotion; consistent model sheet and additional expressive states remain open. | Hero/friends/enemies share silhouette and palette rules; idle/run/jump/hurt/attack/celebrate states visually inspected together. |
| Environment & level design | All 14 level records/assets pass structural bounds; full campaign route and human pacing review remain open. | Every stage has an intentional route, readable goal, safe checkpoint flow and distinct environment, confirmed by route test + human pass. |
| Boss design | Three existing bosses and seeded patterns retained; no observed-death tuning claimed. | Each boss survives repeatable phase tests; telegraphs/hitboxes are readable; deaths and recovery windows are reviewed from play. |
| Audio | Deterministic procedural score is implemented; listening/master-balance review remains open. | Themes and SFX heard in-browser; no clipping or fatigue; mute/pause/resume lifecycle verified. |
| Story & cinematics | Four scenes and emotional friend-dialogue beats remain in the current story. | Every sequence is reviewed for timing, visual continuity, skip/replay flow and clear emotional turn. |
| Engineering | Save-data normalization, live reduced-motion handling and offline static audit implemented; runtime browser QA pending. | Typecheck/build pass; no resource leaks or runtime errors; offline file has no external asset references. |
| QA & player experience | Structural audits pass; Chromium-dependent tests and human playtest are blocked by absent browser. | Playwright routes/mechanics/UI/offline pass, then desktop/touch/full campaign playtest and issue log are completed. |

## Research references

- Maddy Thorson on Celeste's forgiving movement windows: https://maddythorson.medium.com/celeste-forgiveness-31e4a40399f1
- Studio MDHR's reasoning on Cuphead boss health bars (quoted in interview coverage): https://nintendoeverything.com/cuphead-lack-of-health-bars-explained/
