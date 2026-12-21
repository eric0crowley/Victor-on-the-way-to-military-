import assert from 'node:assert/strict';
import { hasSolidPlatformSide, overlapsGroundHazard, overlapsShotEnemy } from '../src/game/collision.ts';
import { ENEMY_BOX } from '../src/game/levels.ts';

const ground = 420;
let checks = 0;
const hazardCases = [
  ['glass top catches contact', true, 500, ground - 36, { x: 470, w: 60, kind: 'glass' }],
  ['glass just above top is safe', false, 500, ground - 36.01, { x: 470, w: 60, kind: 'glass' }],
  ['spike top catches contact', true, 500, ground - 26, { x: 470, w: 60, kind: 'spikes' }],
  ['wire top catches contact', true, 500, ground - 25, { x: 470, w: 60, kind: 'wire' }],
  ['player width overlaps hazard edge', true, 457, ground, { x: 470, w: 60, kind: 'spikes' }],
  ['edge without overlap remains safe', false, 456, ground, { x: 470, w: 60, kind: 'spikes' }],
  ['vertical separation remains safe', false, 500, ground - 37, { x: 470, w: 60, kind: 'glass' }],
  ['malformed width cannot hit', false, 500, ground, { x: 470, w: 0, kind: 'glass' }],
];
for (const [name, expected, x, feetY, hazard] of hazardCases) {
  assert.equal(overlapsGroundHazard(x, feetY, hazard, ground), expected, name);
  checks++;
}

// Drawn pillow heights: standing = ground - 56 (364), crouching = ground - 28 (392).
const standY = ground - 56;
const crouchY = ground - 28;
const shotCases = [
  ['standing pillow hits sergeant', true, 500, standY, 500, ENEMY_BOX.sergeant],
  ['standing pillow hits goat', true, 500, standY, 500, ENEMY_BOX.goat],
  ['standing pillow hits cat (visible radius)', true, 500, standY, 500, ENEMY_BOX.cat],
  ['standing pillow clears tiny floor rat', false, 500, standY, 500, ENEMY_BOX.rat],
  ['crouching pillow hits rat', true, 500, crouchY, 500, ENEMY_BOX.rat],
  ['crouching pillow hits cat', true, 500, crouchY, 500, ENEMY_BOX.cat],
  ['horizontal miss stays miss', false, 560, crouchY, 500, ENEMY_BOX.rat],
  ['malformed box cannot hit', false, 500, crouchY, 500, { w: 0, h: 28 }],
];
for (const [name, expected, sx, sy, ex, box] of shotCases) {
  assert.equal(overlapsShotEnemy(sx, sy, ex, box, ground), expected, name);
  checks++;
}

// Solid side-wall blocking: elevated one-way ledges must never block horizontally.
const sideCases = [
  ['S02 elevated table ignores player on adjacent crate', false, { kind: 'table', x: 1730, y: 285, w: 330, h: 18 }, 350],
  ['S07 elevated sandbag ignores horizontal pass-through', false, { kind: 'sandbag', x: 1050, y: 328, w: 180, h: 24 }, 420],
  ['ground-resting crate blocks horizontally', true, { kind: 'crate', x: 1640, y: 350, w: 70, h: 70 }, 420],
  ['ground-resting table blocks horizontally', true, { kind: 'table', x: 2650, y: 340, w: 120, h: 80 }, 420],
  ['player standing above crate top is not blocked', false, { kind: 'crate', x: 1640, y: 350, w: 70, h: 70 }, 350],
  ['moving platform never blocks horizontally', false, { kind: 'moving', x: 500, y: 360, w: 100, h: 60 }, 420],
  ['crumble platform never blocks horizontally', false, { kind: 'crumble', x: 500, y: 360, w: 100, h: 60 }, 420],
];
for (const [name, expected, platform, playerY] of sideCases) {
  assert.equal(hasSolidPlatformSide(platform, ground, playerY), expected, name);
  checks++;
}

console.log(JSON.stringify({ checks, collisionBounds: 'passed' }, null, 2));
