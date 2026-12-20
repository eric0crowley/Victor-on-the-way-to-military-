import assert from 'node:assert/strict';
import fs from 'node:fs';
import { performance } from 'node:perf_hooks';
import { GROUND } from '../src/game/levels.ts';
import { createCameraState, stepCamera } from '../src/game/camera.ts';
import { movementSubSteps, stepHorizontalVelocity } from '../src/game/traversal.ts';

let checks = 0;
const pass = (cond, msg) => {
  assert.ok(cond, msg);
  checks++;
};

const art2 = fs.readFileSync('src/game/art2.ts', 'utf8');
const engine = fs.readFileSync('src/game/engine.ts', 'utf8');
const css = fs.readFileSync('src/index.css', 'utf8') + '\n' + fs.readFileSync('src/styles/game-layers.css', 'utf8');
const app = fs.readFileSync('src/App.tsx', 'utf8');

// 1. Portrait outline caching eliminates per-frame 4x CSS shadow filter cost.
pass(
  art2.includes('WeakMap<HTMLImageElement, { key: string; canvas: HTMLCanvasElement }>'),
  'art2 must cache outlined portrait per image and src key in WeakMap',
);
pass(art2.includes('getOutlinedHead'), 'art2 must route portrait drawing through getOutlinedHead');

// 2. Engine loop optimizations: fixed-timestep, pause skip, in-place compaction, half-res lighting, sprite/gradient caches.
pass(engine.includes('PHYSICS.fixedDt'), 'engine loop must run fixed-timestep PHYSICS.fixedDt accumulator');
pass(engine.includes('this.pauseDrawn'), 'engine loop must skip redundant redraws while paused');
pass(engine.includes('compactInPlace('), 'engine must use in-place array compaction to reduce GC pressure');
pass(engine.includes('this.canvas.width * 0.5'), 'night lighting mask must render at half resolution');
pass(engine.includes('this.fireflySprite'), 'fireflies must reuse pre-rendered radial sprite');
pass(engine.includes('this.vignetteCache'), 'vignette must reuse cached radial gradient');
pass(engine.includes('pendingMessage'), 'talk() must schedule follow-up via simulation timer, not setTimeout');
pass(!/private talk\([\s\S]{0,900}setTimeout\(/.test(engine), 'talk() must not leak uncancelled setTimeout callbacks');

// 3. Save quota honesty and shared progression module wiring.
pass(app.includes("from './game/progress'"), 'App.tsx must use shared src/game/progress.ts');
pass(app.includes('starCriteriaLabel(level)'), 'complete card must render compact star criteria hint');
pass(app.includes('ذخیرهٔ دائمی چهره ناموفق بود'), 'App.tsx must warn honestly on storage quota failure');

// 4. P0 HUD contrast guard verifying light cream ink on dark translucent HUD plates.
for (const token of [
  '.game-hud .level-hud strong { color: #fff6dc;',
  '.game-hud .score-hud > span { color: #fff4cf;',
  '.game-hud .death-chip { color: #fff0e6;',
  '.mission-hud .sugar-chip { color: #ffe899;',
  '.ability-hud span { color: #e8fbff;',
]) {
  pass(css.includes(token), `missing high-contrast HUD override: ${token}`);
}

// 5. Simulation micro-benchmark: 100k physics + camera ticks well within real-time budget.
const cam = createCameraState(0);
let vx = 0;
const t0 = performance.now();
for (let i = 0; i < 100_000; i++) {
  vx = stepHorizontalVelocity(vx, i & 1 ? 280 : -280, 1 / 120, { grounded: true, slick: false });
  movementSubSteps(vx, 320, 1 / 120);
  stepCamera(
    cam,
    {
      mode: 'run',
      levelWidth: 3600,
      viewWidth: 1000,
      groundY: GROUND,
      playerX: 1200 + (i % 600),
      playerY: GROUND - (i % 180),
      playerVx: vx,
      playerFacing: 1,
      dashing: false,
      escapeActive: false,
      bossX: null,
      nearNpcX: null,
      reduceMotion: false,
    },
    1 / 120,
  );
}
const elapsedMs = performance.now() - t0;
pass(elapsedMs < 250, `100k simulation ticks took too long: ${elapsedMs.toFixed(1)}ms`);

console.log(JSON.stringify({ checks, sim100kMs: Number(elapsedMs.toFixed(2)), perf: 'passed' }, null, 2));
