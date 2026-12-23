# Sarbaz Sefr (سرباز صفر)

A Persian, right-to-left comedy "playable cartoon" in the spirit of 1930s rubber-hose animation, built with React, TypeScript and Canvas. Two chapters, 14 levels in 8 different game styles, three Cuphead-style boss fights, four silent-film cutscenes, a real-photo hero in two outfits, keyboard and touch controls, procedural jazz/maqam music, local progress and a single-file offline export.

**Honest scope note:** this is a polished single-developer indie game, not a AAA production. There are no hand-animated frame sequences, voice acting or recorded music; the art is vector code plus generated backdrops.

## Story
Before service (friends tease the hero — *"your mouth is going to get serviced!"* — and mean the last line sincerely) → the draft letter, the farewell party on the roofs, the bus, the barber's clippers → in service (barracks, mess hall, mountains, the final sergeant) → leave granted, and the friends are waiting at the gate.

## Levels
| Chapter | Levels (style) |
| --- | --- |
| 1. Before service | goodbye street (dialogue) · conscription office (stealth) · grand bazaar (explore, double jump) · mother chase (escape) · rooftops (precision, dash) · **the bored clerk (boss)** |
| 2. In service | arrival (run & gun) · barracks inspection (stealth) · **the big chef (boss)** · mountain drill (precision) · supply depot (explore, double jump + dash) · sandstorm (escape) · night watch (run & gun, lighting) · **the big sergeant (boss)** |

Boss fights: three phases, parry (jump on pink objects), EX cards, dash invulnerability, READY/KNOCKOUT banners, S–D grades.

## Run
```sh
npm install
npm run dev
```

## Build, assets and offline export
```sh
npm run verify:static          # typecheck, production build, offline export and static audits
```
`public/images` already contains the optimized assets needed to build. `scripts/make-assets.mjs` is only for maintainers who possess the original portrait/background sources under the private `references/` directory; those source files are not included in this checkout.

## Verify (dev server running; Chromium required for browser scripts)
```sh
npm run audit:levels          # static campaign metadata, bounds, objectives and local images
npm run audit:physics         # hazard collision-boundary regression tests (no browser needed)
npm run audit:offline         # static standalone-export check (no browser or network needed)
node scripts/routes.mjs       # mode-aware bots + physics reachability checks
node scripts/mechanics.mjs    # combat mechanics checks
node scripts/verify.mjs             # UI, storage recovery, cutscenes, results, mobile, routes and mechanics
node scripts/verify-offline.mjs      # exported HTML in a browser with network disabled
```
Playwright uses its bundled Chromium by default. To use an existing browser without downloading one, set `CHROMIUM_EXECUTABLE_PATH=/path/to/chromium` for these scripts. Static audits above do not need a browser.

## Controls
Arrows / A, D move · Space / W jump (release early = short hop; in the air on a pink object = parry) · Shift / K / X dash · S / Down crouch and hide · E talk, exit, or EX move in boss fights · F / J / Z throw a pillow · Esc / P pause. Visible on-screen action buttons are available during play on desktop; touch controls adapt to phones and tablets. Eye-straining film effects (grain, flicker, scratches and sepia) are intentionally not used. The game respects `prefers-reduced-motion`; the interface is an in-game menu rather than a marketing-site wrapper.

The game is fictional and nonviolent, not an official guide to military service. Uploaded photos are processed and stored locally only.
