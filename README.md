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
node scripts/make-assets.mjs   # backdrops (webp) + graded head sprites from references/
npx tsc --noEmit
npm run build
node scripts/export-html.mjs   # public/sarbaz-sefr.html: one file, images and fonts embedded
```

## Verify (dev server running)
```sh
npx playwright install --with-deps chromium
node scripts/routes.mjs        # mode-aware bots finish all 14 levels + physics reachability proofs
node scripts/mechanics.mjs     # parry, EX, dash i-frames, boss phases, pillows, friends' dialogue, scenes
SKIP_ROUTES=1 node scripts/verify.mjs   # UI, editor, cutscene flow, results, phone layout, touch buttons
node scripts/verify-offline.mjs         # the exported HTML, with the network switched off
```

## Controls
Arrows / A, D move · Space / W jump (release early = short hop; in the air on a pink object = parry) · Shift / K / X dash · S / Down crouch and hide · E talk, exit, or EX move in boss fights · F / J / Z throw a pillow · Esc / P pause. Touch buttons appear on phones. The "old film" look (grain, flicker, scratches, sepia) has a toggle in the header and respects `prefers-reduced-motion`.

The game is fictional and nonviolent, not an official guide to military service. Uploaded photos are processed and stored locally only.
