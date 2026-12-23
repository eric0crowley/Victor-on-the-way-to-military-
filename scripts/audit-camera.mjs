import assert from 'node:assert/strict';
import { GROUND, LEVELS } from '../src/game/levels.ts';
import {
  addCameraShake,
  addCameraZoom,
  createCameraState,
  snapCamera,
  stepCamera,
  stepCameraJuice,
} from '../src/game/camera.ts';

let checks = 0;
const pass = (cond, msg) => {
  assert.ok(cond, msg);
  checks++;
};

const baseInput = (overrides = {}) => ({
  mode: 'run',
  levelWidth: 3200,
  viewWidth: 1000,
  groundY: GROUND,
  playerX: 1200,
  playerY: GROUND,
  playerVx: 0,
  playerFacing: 1,
  dashing: false,
  escapeActive: false,
  bossX: null,
  nearNpcX: null,
  reduceMotion: false,
  ...overrides,
});

// 1. Velocity deadzone prevents micro-whip on tiny jitter.
const camIdle = createCameraState(760);
const camJitter = createCameraState(760);
for (let i = 0; i < 60; i++) {
  stepCamera(camIdle, baseInput({ playerVx: 0 }), 1 / 60);
  stepCamera(camJitter, baseInput({ playerVx: 20 }), 1 / 60);
}
pass(Math.abs(camIdle.lookX - camJitter.lookX) < 1e-6, 'micro velocity inside deadzone must not shift lookX');

// 2. Escape chase provides wider forward sightline than casual walk.
const camWalk = createCameraState(760);
const camEscape = createCameraState(760);
for (let i = 0; i < 120; i++) {
  stepCamera(camWalk, baseInput({ playerVx: 280, escapeActive: false }), 1 / 60);
  stepCamera(camEscape, baseInput({ playerVx: 280, escapeActive: true }), 1 / 60);
}
pass(camEscape.lookX > camWalk.lookX + 40, `escape sightline (${camEscape.lookX}) must lead walk (${camWalk.lookX})`);

// 3. Camera X strictly clamped inside level bounds across all 14 levels.
for (const level of LEVELS) {
  const cam = createCameraState(0);
  const maxCamX = Math.max(0, level.width - 1000);
  if (level.mode === 'boss') continue;
  for (let i = 0; i < 180; i++) {
    stepCamera(cam, baseInput({ mode: level.mode, levelWidth: level.width, playerX: 0, playerVx: -280, playerFacing: -1 }), 1 / 60);
  }
  pass(cam.x >= 0, `level ${level.id} left bound violated: ${cam.x}`);
  for (let i = 0; i < 240; i++) {
    stepCamera(cam, baseInput({ mode: level.mode, levelWidth: level.width, playerX: level.width, playerVx: 280, playerFacing: 1 }), 1 / 60);
  }
  pass(cam.x <= maxCamX + 0.01, `level ${level.id} right bound violated: ${cam.x} > ${maxCamX}`);
}

// 4. Boss arena keeps camera centered with subtle midpoint shift bounded to ±16px.
const camBoss = createCameraState(0);
for (let i = 0; i < 120; i++) {
  stepCamera(camBoss, baseInput({ mode: 'boss', levelWidth: 1000, playerX: 90, bossX: 810, playerVx: -200 }), 1 / 60);
}
pass(Math.abs(camBoss.x) <= 16.01, `boss midpoint shift exceeded 16px: ${camBoss.x}`);
pass(camBoss.y === 0, 'boss camera must never sway vertically');

// 5. NPC conversation gently frames midpoint and adds subtle zoom.
const camNpc = createCameraState(700);
for (let i = 0; i < 120; i++) {
  stepCamera(camNpc, baseInput({ mode: 'npc', playerX: 1100, nearNpcX: 1200 }), 1 / 60);
}
pass(camNpc.lookX > 30 && camNpc.lookX < 80, `NPC lookX (${camNpc.lookX}) should frame hero and neighbor`);
pass(camNpc.zoom > 0.01 && camNpc.zoom <= 0.02, `NPC micro-zoom (${camNpc.zoom}) out of subtle band`);

// 6. Vertical tracking lifts smoothly on high jump and never dips positive (no void below floor).
const camAir = createCameraState(700);
for (let i = 0; i < 120; i++) {
  stepCamera(camAir, baseInput({ playerY: 50 }), 1 / 60);
}
pass(camAir.y < -40 && camAir.y >= -54.01, `high jump camera lift (${camAir.y}) out of [-54, -40]`);
for (let i = 0; i < 120; i++) {
  stepCamera(camAir, baseInput({ playerY: GROUND + 60 }), 1 / 60);
}
pass(Math.abs(camAir.y) < 0.05 && camAir.y <= 0, `camera.y must never expose void below floor: ${camAir.y}`);

// 7. Directional shake decays cleanly; reduceMotion kills shake, zoom, vertical lift, and lead.
const camShake = createCameraState(0);
addCameraShake(camShake, 10, false, 1, 0);
stepCameraJuice(camShake, 1 / 60, false);
const peakShake = camShake.shake;
pass(peakShake > 5 && (camShake.shakeX !== 0 || camShake.shakeY !== 0), 'active shake must produce non-zero offset');
for (let i = 0; i < 90; i++) stepCameraJuice(camShake, 1 / 60, false);
pass(camShake.shake === 0 && camShake.shakeX === 0 && camShake.shakeY === 0, 'shake must decay cleanly to zero');

const camCalm = createCameraState(400);
addCameraShake(camCalm, 12, true, 1, 1);
addCameraZoom(camCalm, 0.06, true);
for (let i = 0; i < 60; i++) {
  stepCamera(camCalm, baseInput({ playerY: 50, playerVx: 280, escapeActive: true, reduceMotion: true }), 1 / 60);
  stepCameraJuice(camCalm, 1 / 60, true);
}
pass(camCalm.shake === 0 && camCalm.shakeX === 0 && camCalm.shakeY === 0, 'reduceMotion must suppress shake');
pass(camCalm.zoom === 0 && camCalm.y === 0 && Math.abs(camCalm.lookX) < 0.001, 'reduceMotion must suppress zoom, vertical sway, and lead');

// 8. Frame-rate independence between 60Hz and 120Hz camera updates (lookX exact to 1e-9; coupled x < 1px on 910px step).
const c60 = createCameraState(0);
const c120 = createCameraState(0);
for (let i = 0; i < 30; i++) stepCamera(c60, baseInput({ playerVx: 280 }), 1 / 60);
for (let i = 0; i < 60; i++) stepCamera(c120, baseInput({ playerVx: 280 }), 1 / 120);
pass(
  Math.abs(c60.lookX - c120.lookX) < 1e-9 && Math.abs(c60.x - c120.x) < 1.0,
  `60Hz/120Hz camera drift too large: dx=${c60.x - c120.x}, dLook=${c60.lookX - c120.lookX}`,
);

// 9. snapCamera resets residual state completely.
snapCamera(camShake, 123);
pass(camShake.x === 123 && camShake.y === 0 && camShake.lookX === 0 && camShake.zoom === 0, 'snapCamera must clear offsets');

console.log(JSON.stringify({ checks, camera: 'passed' }, null, 2));
