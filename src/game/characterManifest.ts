/* =====================================================================
   Centralized Character & Sprite Sheet Manifest
   Single source of truth for facing direction, base scale, animation frame
   counts, and per-frame neck-stump anchors across gameplay and cutscenes.
   ===================================================================== */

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
 * 7-frame hero body sheets:
 * 0 = Idle, 1 = Run/Contact, 2 = Passing, 3 = Jump-Rise, 4 = Fall, 5 = Attack, 6 = Hurt.
 * Every neckX/neckY coordinate is measured from the cell's bottom-center pivot (480px tall).
 */
export interface HeroFrameAnchor {
  neckX: number;
  neckY: number;
}

export interface HeroSheetSpec {
  cellW: number;
  cellH: number;
  frameCount: 7;
  headSink: number;
  frames: readonly [
    HeroFrameAnchor, HeroFrameAnchor, HeroFrameAnchor, HeroFrameAnchor,
    HeroFrameAnchor, HeroFrameAnchor, HeroFrameAnchor,
  ];
}

export const HERO_SHEET_HEIGHT = 148;
export const HERO_HEAD_W = 31;
export const HERO_HEAD_H = 40.5;

export const HERO_MANIFEST: Record<'civil' | 'army', HeroSheetSpec> = {
  civil: {
    cellW: 360,
    cellH: 480,
    frameCount: 7,
    headSink: 12,
    frames: [
      { neckX: -3.2, neckY: -452 },   // 0: idle
      { neckX: 25.6, neckY: -454 },   // 1: stride/contact
      { neckX: 1.8, neckY: -452 },    // 2: passing
      { neckX: 28.8, neckY: -442 },   // 3: jump rise
      { neckX: -3.4, neckY: -453 },   // 4: fall
      { neckX: -3.6, neckY: -449 },   // 5: attack/throw
      { neckX: -49.9, neckY: -425 },  // 6: hurt/recoil (measured directly on neck stump)
    ],
  },
  army: {
    cellW: 420,
    cellH: 480,
    frameCount: 7,
    headSink: 14,
    frames: [
      { neckX: 49.4, neckY: -439 },   // 0: idle
      { neckX: 56.5, neckY: -437 },   // 1: stride/contact
      { neckX: 48.6, neckY: -439 },   // 2: passing
      { neckX: 50.1, neckY: -440 },   // 3: jump rise (measured directly on neck stump)
      { neckX: 38.3, neckY: -440 },   // 4: fall
      { neckX: 54.7, neckY: -425 },   // 5: attack/punch
      { neckX: 8.5, neckY: -409 },    // 6: hurt/recoil
    ],
  },
};

export type StepSurface = 'dirt' | 'stone' | 'wood' | 'tile';

export const BACKDROP_SURFACE: Record<string, StepSurface> = {
  day: 'stone',
  street: 'stone',
  office: 'tile',
  bazaar: 'stone',
  barracks: 'tile',
  night: 'dirt',
  mountain: 'dirt',
  warehouse: 'wood',
  dusk: 'dirt',
  'training-yard': 'dirt',
  rooftops: 'wood',
};
