/* =====================================================================
   Centralized Character & Sprite Sheet Manifest
   Single source of truth for facing direction, base scale, animation frame
   counts, and per-frame neck-stump anchors across gameplay and cutscenes.
   ===================================================================== */

import type { GroundStyle } from './levels';

export type CharacterId =
  | 'sergeant' | 'cook' | 'officer' | 'clerk' | 'shop'
  | 'mother' | 'friend' | 'friend2' | 'friend3' | 'elder' | 'barber';

export interface CharacterSpec {
  /** Native facing direction inside the source artwork: +1 right, -1 left. */
  spriteFacing: 1 | -1;
  /** Default rendered height in world pixels before per-actor extra scale. */
  baseHeight: number;
  /** Number of equal-width frames inside the walk strip (0 = idle-only). */
  walkFrames: 0 | 2;
  /** Suggested walk cadence in cycles per second. */
  walkFps: number;
}

export const CHARACTER_MANIFEST: Record<CharacterId, CharacterSpec> = {
  sergeant: { spriteFacing: -1, baseHeight: 149, walkFrames: 2, walkFps: 8 },
  cook: { spriteFacing: -1, baseHeight: 145, walkFrames: 2, walkFps: 7 },
  officer: { spriteFacing: -1, baseHeight: 144, walkFrames: 2, walkFps: 8 },
  clerk: { spriteFacing: -1, baseHeight: 157, walkFrames: 2, walkFps: 8 },
  shop: { spriteFacing: -1, baseHeight: 155, walkFrames: 0, walkFps: 0 },
  mother: { spriteFacing: 1, baseHeight: 148, walkFrames: 2, walkFps: 7 },
  friend: { spriteFacing: 1, baseHeight: 154, walkFrames: 2, walkFps: 8 },
  friend2: { spriteFacing: 1, baseHeight: 152, walkFrames: 2, walkFps: 8 },
  friend3: { spriteFacing: 1, baseHeight: 155, walkFrames: 2, walkFps: 8 },
  elder: { spriteFacing: 1, baseHeight: 154, walkFrames: 0, walkFps: 0 },
  barber: { spriteFacing: 1, baseHeight: 158, walkFrames: 0, walkFps: 0 },
};

export const SPRITE_FACING: Record<string, 1 | -1> = Object.fromEntries(
  Object.entries(CHARACTER_MANIFEST).map(([id, spec]) => [id, spec.spriteFacing]),
);

/**
 * 8-frame hero body sheets (true Richard Williams alternating stride):
 * 0 = Idle, 1 = Contact A, 2 = Passing, 3 = Contact B, 4 = Jump-Rise, 5 = Fall, 6 = Attack, 7 = Hurt.
 * Every neckX/neckY coordinate is measured from the cell's bottom-center pivot (480px tall).
 */
export interface HeroFrameAnchor {
  neckX: number;
  neckY: number;
}

export interface HeroSheetSpec {
  cellW: number;
  cellH: number;
  frameCount: 8;
  headSink: number;
  frames: readonly [
    HeroFrameAnchor, HeroFrameAnchor, HeroFrameAnchor, HeroFrameAnchor,
    HeroFrameAnchor, HeroFrameAnchor, HeroFrameAnchor, HeroFrameAnchor,
  ];
}

export const HERO_SHEET_HEIGHT = 148;
export const HERO_HEAD_W = 31;
export const HERO_HEAD_H = 40.5;

export const HERO_MANIFEST: Record<'civil' | 'army', HeroSheetSpec> = {
  civil: {
    cellW: 360,
    cellH: 480,
    frameCount: 8,
    headSink: 12,
    frames: [
      { neckX: -3.2, neckY: -452 },   // 0: idle
      { neckX: 25.6, neckY: -454 },   // 1: contact A
      { neckX: 1.8, neckY: -452 },    // 2: passing
      { neckX: 21, neckY: -450 },     // 3: contact B v2 (upright posture, matches idle/contactA height!)
      { neckX: 28.8, neckY: -442 },   // 4: jump rise
      { neckX: -3.4, neckY: -453 },   // 5: fall
      { neckX: -3.6, neckY: -449 },   // 6: attack/throw
      { neckX: -49.9, neckY: -425 },  // 7: hurt/recoil
    ],
  },
  army: {
    cellW: 420,
    cellH: 480,
    frameCount: 8,
    headSink: 14,
    frames: [
      { neckX: 49.4, neckY: -439 },   // 0: idle
      { neckX: 56.5, neckY: -437 },   // 1: contact A
      { neckX: 48.6, neckY: -439 },   // 2: passing
      { neckX: 43, neckY: -446 },     // 3: contact B (measured directly off coordinate grid)
      { neckX: 50.1, neckY: -440 },   // 4: jump rise
      { neckX: 38.3, neckY: -440 },   // 5: fall
      { neckX: 54.7, neckY: -425 },   // 6: attack/punch
      { neckX: 8, neckY: -418 },      // 7: hurt/recoil (dedicated AI knockback frame)
    ],
  },
};

export interface PropSprites {
  crate?: HTMLImageElement | null;
  barrel?: HTMLImageElement | null;
  mud?: HTMLImageElement | null;
  spikes?: HTMLImageElement | null;
  wire?: HTMLImageElement | null;
  glass?: HTMLImageElement | null;
  sandbag?: HTMLImageElement | null;
  lamp?: HTMLImageElement | null;
  palm?: HTMLImageElement | null;
  oil?: HTMLImageElement | null;
  tent?: HTMLImageElement | null;
  boulder?: HTMLImageElement | null;
}

export const WORLD_ASSET_ENTRIES: ReadonlyArray<readonly [string, string]> = [
  ['character:mother', '/images/characters/mother-illustrated-sprite.webp'],
  ['character:friend2', '/images/characters/friend-two-illustrated-sprite.webp'],
  ['character:friend2-walk', '/images/characters/friend-two-walk-sheet.webp'],
  ['character:cook-walk', '/images/characters/cook-walk-sheet.webp'],
  ['character:officer-walk', '/images/characters/officer-walk-sheet.webp'],
  ['character:clerk-walk', '/images/characters/clerk-walk-sheet.webp'],
  ['character:shop', '/images/characters/shopkeeper-illustrated-sprite.webp'],
  ['character:elder', '/images/characters/elder-illustrated-sprite.webp'],
  ['character:barber', '/images/characters/barber-illustrated-sprite.webp'],
  ['character:clerk', '/images/characters/clerk-illustrated-sprite.webp'],
  ['character:cook', '/images/characters/cook-illustrated-sprite.webp'],
  ['character:officer', '/images/characters/officer-illustrated-sprite.webp'],
  ['character:mother-walk', '/images/characters/mother-walk-sheet.webp'],
  ['character:friend', '/images/characters/friend-one-illustrated-sprite.webp'],
  ['character:friend-walk', '/images/characters/friend-one-walk-sheet.webp'],
  ['character:friend3', '/images/characters/friend-three-illustrated-sprite.webp'],
  ['character:friend3-walk', '/images/characters/friend-three-walk-sheet.webp'],
  ['character:sergeant', '/images/characters/sergeant-illustrated-sprite.webp'],
  ['character:sergeant-walk', '/images/characters/sergeant-walk-sheet.webp'],
  ['character:hero-civil', '/images/characters/hero-civil-sheet.webp'],
  ['character:hero-army', '/images/characters/hero-army-sheet.webp'],
  ['character:cat', '/images/characters/cat-illustrated-sprite.webp'],
  ['character:goat', '/images/characters/goat-illustrated-sprite.webp'],
  ['character:rat', '/images/characters/rat-illustrated-sprite.webp'],
  ['prop:crate', '/images/props/crate.webp'],
  ['prop:barrel', '/images/props/barrel.webp'],
  ['prop:mud', '/images/props/mud.webp'],
  ['prop:spikes', '/images/props/spikes.webp'],
  ['prop:wire', '/images/props/wire.webp'],
  ['prop:glass', '/images/props/glass.webp'],
  ['prop:sandbag', '/images/props/sandbag.webp'],
  ['prop:lamp', '/images/props/lamp.webp'],
  ['prop:palm', '/images/props/palm.webp'],
  ['prop:oil', '/images/props/oil.webp'],
  ['prop:tent', '/images/props/tent.webp'],
  ['prop:boulder', '/images/props/boulder.webp'],
];

export type StepSurface = 'dirt' | 'stone' | 'wood' | 'tile';

export const GROUND_SURFACE: Record<GroundStyle, StepSurface> = {
  sand: 'dirt',
  rock: 'dirt',
  night: 'dirt',
  road: 'stone',
  pavement: 'stone',
  stone: 'stone',
  wood: 'wood',
  tar: 'wood',
  concrete: 'tile',
  lino: 'tile',
  painted: 'tile',
};

export const BACKDROP_SURFACE: Record<string, StepSurface> = {
  day: 'stone',
  street: 'stone',
  office: 'tile',
  kitchen: 'tile',
  barber: 'wood',
  bazaar: 'stone',
  barracks: 'wood',
  night: 'dirt',
  mountain: 'dirt',
  warehouse: 'tile',
  dusk: 'dirt',
  training: 'tile',
  rooftops: 'wood',
};
