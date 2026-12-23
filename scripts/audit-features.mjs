import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  applyComfort,
  clampHudScale,
  defaultComfort,
  parseComfort,
  triggerHaptic,
} from '../src/game/comfort.ts';
import {
  GhostRecorder,
  isGhostMode,
  parseGhostStore,
  sampleGhostAt,
  saveGhostIfBest,
} from '../src/game/ghost.ts';
import { resolveBackAction } from '../src/game/navigation.ts';
import {
  decodeBackup,
  encodeBackup,
  mergeBackup,
  parseProgress,
} from '../src/game/progress.ts';

let checks = 0;
const pass = (cond, msg) => {
  assert.ok(cond, msg);
  checks++;
};

// 1. Comfort & Accessibility parsing, clamping, DOM binding, and haptics.
pass(clampHudScale(0.2) === 0.85, 'hudScale clamps below minimum');
pass(clampHudScale(2.5) === 1.25, 'hudScale clamps above maximum');
pass(clampHudScale(1.07) === 1.05, 'hudScale snaps to 0.05 increments');
pass(clampHudScale('bad') === 1, 'hudScale ignores non-numeric input');
pass(defaultComfort(true).reduceFlash === true, 'system reduce-motion defaults reduceFlash to true');
pass(defaultComfort(false).reduceFlash === false, 'standard motion defaults reduceFlash to false');

const parsedComfort = parseComfort({ hudScale: 1.15, highContrast: true, reduceFlash: false, haptics: false, showGhost: false }, true);
pass(
  parsedComfort.hudScale === 1.15 &&
    parsedComfort.highContrast === true &&
    parsedComfort.reduceFlash === false &&
    parsedComfort.haptics === false &&
    parsedComfort.showGhost === false,
  'explicit comfort choices override OS default',
);

const fakeVars = {};
const fakeDoc = {
  documentElement: { style: { setProperty: (k, v) => { fakeVars[k] = v; } } },
  body: { dataset: {} },
};
applyComfort(parsedComfort, fakeDoc);
pass(fakeVars['--hud-scale'] === '1.15', 'applyComfort sets --hud-scale');
pass(fakeDoc.body.dataset.highContrast === 'true' && fakeDoc.body.dataset.reduceFlash === 'false', 'applyComfort sets body datasets');

let vibrated = 0;
const fakeNav = { vibrate: (ms) => { vibrated += ms; return true; } };
pass(triggerHaptic('jump', { haptics: true }, false, fakeNav) === true && vibrated === 10, 'haptics vibrate when allowed');
pass(triggerHaptic('damage', { haptics: false }, false, fakeNav) === false && vibrated === 10, 'haptics respect user off toggle');
pass(triggerHaptic('parry', { haptics: true }, true, fakeNav) === false && vibrated === 10, 'haptics respect reduceMotion');

// 2. Navigation Escape / Back priority resolution.
pass(resolveBackAction({ modalOpen: true, levelSelectOpen: true, phase: 'playing' }) === 'close-modal', 'modal closes first');
pass(resolveBackAction({ modalOpen: false, levelSelectOpen: true, phase: 'playing' }) === 'close-level-select', 'level select closes before pause');
pass(resolveBackAction({ modalOpen: false, levelSelectOpen: false, phase: 'cutscene' }) === 'skip-cutscene', 'cutscene skips on Back');
pass(resolveBackAction({ modalOpen: false, levelSelectOpen: false, phase: 'playing' }) === 'pause', 'playing pauses on Back');
pass(resolveBackAction({ modalOpen: false, levelSelectOpen: false, phase: 'paused' }) === 'resume', 'paused resumes on Back');
pass(resolveBackAction({ modalOpen: false, levelSelectOpen: false, phase: 'menu' }) === 'none', 'menu returns none on Back');

// 3. Personal-best Ghost Runner recording, interpolation, validation, and monotonic save.
pass(isGhostMode('precision') && isGhostMode('escape') && !isGhostMode('boss'), 'ghost mode targets precision and escape stages');
const rec = new GhostRecorder();
rec.sample(0.016, 100, 420, 1);
rec.sample(0.05, 110, 410, 1);
rec.sample(0.05, 120, 400, 1); // 0.10s reached -> sample #2
rec.sample(0.1, 140, 380, -1); // 0.20s reached -> sample #3
rec.sample(0.1, 160, 420, 1); // 0.30s reached -> sample #4
pass(rec.frames.length === 4, `expected 4 ghost samples, got ${rec.frames.length}`);
const mid = sampleGhostAt(rec.frames, 0.05);
pass(mid && mid.x === 110 && mid.y === 410, 'ghost interpolation glides linearly between 10Hz samples');
const end = sampleGhostAt(rec.frames, 99);
pass(end && end.x === 160 && end.y === 420, 'ghost clamps cleanly at final sample');

const gSave1 = saveGhostIfBest({}, 9, 52.4, rec.frames);
pass(gSave1.improved === true && gSave1.store['9'].time === 52.4, 'first completed ghost run persists');
const gSaveSlower = saveGhostIfBest(gSave1.store, 9, 60.1, rec.frames);
pass(gSaveSlower.improved === false && gSaveSlower.store['9'].time === 52.4, 'slower run never overwrites best ghost');
const gSaveFaster = saveGhostIfBest(gSave1.store, 9, 48.2, rec.frames);
pass(gSaveFaster.improved === true && gSaveFaster.store['9'].time === 48.2, 'faster run updates best ghost');

const parsedGhosts = parseGhostStore({
  9: gSaveFaster.store['9'],
  99: gSaveFaster.store['9'],
  2: { time: -3, frames: rec.frames },
  3: { time: 10, frames: [[10, 20, 1]] },
  4: { time: 12, frames: [[0, 0, 1], [10, NaN, 1], [20, 0, 1], [30, 0, 1]] },
});
assert.deepEqual(Object.keys(parsedGhosts), ['9']);
checks++;

// 4. Portable Backup encode / decode / tamper check / monotonic merge.
const progA = { completed: [0, 2, 4], best: 1850, stars: { 0: 3, 2: 2, 4: 1 }, scores: { 0: 1850, 2: 900, 4: 700 }, grades: { 0: 'S', 2: 'B', 4: 'C' } };
const seenA = ['prologue', 'party'];
const code = encodeBackup(progA, seenA);
pass(code.startsWith('SS1.') && code.split('.').length === 3, 'backup code uses versioned checksummed format');

const decoded = decodeBackup(code, 14, ['prologue', 'party', 'chapter', 'ending']);
pass(decoded.ok === true, 'valid backup code decodes cleanly');
assert.deepEqual(decoded.data.progress.completed, [0, 2, 4]);
assert.deepEqual(decoded.data.seen, ['prologue', 'party']);
checks += 2;

const tampered = `${code.slice(0, -1)}${code.endsWith('0') ? '1' : '0'}`;
pass(decodeBackup(tampered, 14).ok === false, 'tampered checksum is rejected');
pass(decodeBackup('SS2.abc.12345678', 14).ok === false, 'unknown version prefix is rejected');
pass(decodeBackup('', 14).ok === false, 'empty backup is rejected');

const curProg = parseProgress({ completed: [0, 1], best: 2100, stars: { 0: 2, 1: 3 }, scores: { 0: 1200, 1: 2100 }, grades: { 0: 'A', 1: 'S' } });
const merged = mergeBackup(curProg, ['prologue'], decoded.data);
assert.deepEqual(merged.progress.completed, [0, 1, 2, 4]);
assert.deepEqual(merged.seen, ['prologue', 'party']);
pass(merged.progress.best === 2100, 'backup merge preserves higher overall best');
pass(merged.progress.stars['0'] === 3 && merged.progress.grades['0'] === 'S', 'backup merge upgrades level 0 to incoming S/3★');
pass(merged.progress.stars['1'] === 3 && merged.progress.grades['1'] === 'S', 'backup merge preserves untouched level 1');
checks += 2;

// 5. Static guards for real bugs fixed during Release Audit Iteration 2.
const engine = fs.readFileSync('src/game/engine.ts', 'utf8');
const audio = fs.readFileSync('src/game/audio.ts', 'utf8');
const cutscene = fs.readFileSync('src/game/cutscene.ts', 'utf8');
const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('src/index.css', 'utf8') + '\n' + fs.readFileSync('src/styles/game-layers.css', 'utf8');

pass(engine.includes('pr.x - this.camera') && engine.includes('s.x - this.camera'), 'Stage 13 night lighting uses screen-space projectile coords');
pass(engine.includes('this.getMinimapBase(level)'), 'exploration minimap caches static world canvas');
pass(engine.includes('this.ghostRecorder.sample('), 'engine records ghost runs on precision/escape stages');
pass(engine.includes('triggerHaptic(') && !engine.includes('navigator.vibrate?.(40)'), 'engine routes haptics through comfort-aware helper');
pass(audio.includes('if (this.theme && !this.amb) this.startAmbience(this.theme);'), 'audio restarts wind/crowd ambience when re-enabled mid-level');
pass(!cutscene.includes('this.bits.filter(') && !cutscene.includes('sh.props?.filter('), 'cutscene avoids per-frame array filter allocations');
pass(html.includes('property="og:title"') && !html.includes('/images/'), 'index.html carries offline-safe OpenGraph tags');
pass(css.includes('pointer-events: none !important;') && css.includes('body[data-high-contrast="true"]'), 'CSS enforces touch-overlay pass-through and high-contrast mode');

console.log(JSON.stringify({ checks, features: 'passed' }, null, 2));
