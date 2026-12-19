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
- [ ] Redraw the hero and three friends as a consistent character sheet (silhouette, palette, face style, idle/walk/jump/hurt/attack poses), then reuse those turnarounds in cutscenes and gameplay.
- [ ] Play each boss encounter repeatedly; tune wind-up duration, safe lanes, projectile speed, parry windows, invulnerability, and phase transitions from observed deaths—not guesswork.
- [ ] Improve hit feedback with readable impact, recoil and audio variation while avoiding eye-straining full-screen flashes.
- [ ] Make throw, dash, jump, parry and EX cooldown/resource states visible in the HUD and touch controls.

## P2 — Test and polish the whole campaign

- [ ] Walk through all 14 stages with the refreshed HUD; log unclear goals, unreadable hazards, softlocks and difficulty spikes.
- [ ] Check mobile portrait/landscape, fullscreen controls, reduced motion, sound toggle and offline HTML export in a real browser.
- [ ] Commission/record original music stems if a synthesized Web Audio score still fails listening tests; do not present oscillator sketches as a finished soundtrack.
- [ ] Re-run route/reachability and mechanics checks after every physics/combat adjustment.

## Design principles selected after research

- **Celeste:** generous input buffering and coyote time make movement feel responsive without removing challenge. This project already has a 150 ms jump buffer and 120 ms coyote window; preserve them until playtesting shows a concrete problem.
- **Cuphead:** communicate parryable attacks with one unmistakable color, and let players watch boss behavior. Keep the current pink parry cue; evaluate the boss bar through playtests rather than copying or removing it on reputation alone.
- Do not copy another game's art or assets. Borrow the principles—consistent silhouettes, readable telegraphs, purposeful animation, strong audio motifs—and adapt them to this game's Persian comedy setting.

## Research references

- Maddy Thorson on Celeste's forgiving movement windows: https://maddythorson.medium.com/celeste-forgiveness-31e4a40399f1
- Studio MDHR's reasoning on Cuphead boss health bars (quoted in interview coverage): https://nintendoeverything.com/cuphead-lack-of-health-bars-explained/
