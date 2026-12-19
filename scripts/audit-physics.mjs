import assert from 'node:assert/strict';
import { overlapsGroundHazard } from '../src/game/collision.ts';

const ground = 420;
const cases = [
  ['glass top catches contact', true, 500, ground - 36, { x: 470, w: 60, kind: 'glass' }],
  ['glass just above top is safe', false, 500, ground - 36.01, { x: 470, w: 60, kind: 'glass' }],
  ['spike top catches contact', true, 500, ground - 26, { x: 470, w: 60, kind: 'spikes' }],
  ['wire top catches contact', true, 500, ground - 25, { x: 470, w: 60, kind: 'wire' }],
  ['player width overlaps hazard edge', true, 457, ground, { x: 470, w: 60, kind: 'spikes' }],
  ['edge without overlap remains safe', false, 456, ground, { x: 470, w: 60, kind: 'spikes' }],
  ['vertical separation remains safe', false, 500, ground - 37, { x: 470, w: 60, kind: 'glass' }],
  ['malformed width cannot hit', false, 500, ground, { x: 470, w: 0, kind: 'glass' }],
];
for (const [name, expected, x, feetY, hazard] of cases) {
  assert.equal(overlapsGroundHazard(x, feetY, hazard, ground), expected, name);
}
console.log(JSON.stringify({ checks: cases.length, collisionBounds: 'passed' }, null, 2));
