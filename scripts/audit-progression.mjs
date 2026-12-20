import assert from 'node:assert/strict';
import { LEVELS } from '../src/game/levels.ts';
import {
  GRADE_ORDER,
  STORAGE_KEYS,
  evaluateResults,
  mergeCompletion,
  nextRouteForLevel,
  parseProfile,
  parseProgress,
  parseSeen,
  parseSound,
  starCriteriaLabel,
} from '../src/game/progress.ts';

let checks = 0;
const pass = (cond, msg) => {
  assert.ok(cond, msg);
  checks++;
};

// 1. Preserve exact localStorage save keys for backwards compatibility.
pass(STORAGE_KEYS.sound === 'sarbaz-sound', 'sound key must remain sarbaz-sound');
pass(STORAGE_KEYS.profile === 'sarbaz-profile-v3', 'profile key must remain sarbaz-profile-v3');
pass(STORAGE_KEYS.progress === 'sarbaz-progress-v4', 'progress key must remain sarbaz-progress-v4');
pass(STORAGE_KEYS.seen === 'sarbaz-seen-v4', 'seen key must remain sarbaz-seen-v4');

// 2. Sound parser resilience.
pass(parseSound(false) === false, 'false sound must stay false');
pass(parseSound(true) === true, 'true sound must stay true');
pass(parseSound('yes') === true && parseSound(null) === true, 'corrupt sound defaults to true');

// 3. Profile validation & portrait XSS / size defense.
const validPng = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=';
const parsedGood = parseProfile({ name: '  سهراب  ', before: validPng, after: validPng });
pass(parsedGood.name === 'سهراب' && parsedGood.before === validPng && parsedGood.after === validPng, 'valid portrait preserved');
const parsedEvil = parseProfile({
  name: 'X'.repeat(40),
  before: 'data:image/svg+xml;base64,PHN2Zy8+',
  after: `data:image/png;base64,${'A'.repeat(1_600_000)}`,
});
pass(parsedEvil.name.length === 22, 'name must be clamped to 22 chars');
pass(parsedEvil.before === undefined, 'SVG data URIs must be rejected');
pass(parsedEvil.after === undefined, 'oversized portrait data URIs must be rejected');
pass(parseProfile(null).name === 'ویکتور', 'missing profile falls back to default hero name');

// 4. Progress parser sanitization.
const cleanProg = parseProgress({
  completed: [0, 0, 5, -1, 14, 99, 'bad', 2.5],
  best: 1234.9,
  stars: { 0: 5, 1: 2, 14: 3, bad: 1, 2: -1 },
  scores: { 0: 900, 1: Infinity, 2: NaN },
  grades: { 0: 'S', 1: 'Z', 14: 'A', 2: 'B' },
});
assert.deepEqual(cleanProg.completed, [0, 5]);
checks++;
pass(cleanProg.best === 1234, 'best score floors safely');
pass(cleanProg.stars['0'] === 3 && cleanProg.stars['1'] === 2 && cleanProg.stars['14'] === undefined, 'stars clamped & bounded');
pass(cleanProg.scores['0'] === 900 && cleanProg.scores['1'] === undefined && cleanProg.scores['2'] === undefined, 'non-finite scores dropped');
pass(cleanProg.grades['0'] === 'S' && cleanProg.grades['1'] === undefined && cleanProg.grades['14'] === undefined, 'invalid grades dropped');

// 5. Seen cutscenes parser filters unknown IDs and deduplicates.
assert.deepEqual(parseSeen(['prologue', 'prologue', 'unknown', 42, 'ending']), ['prologue', 'ending']);
checks++;

// 6. mergeCompletion monotonic progression rules.
let p = parseProgress(null);
p = mergeCompletion(p, 3, 1200, 3, 'S');
p = mergeCompletion(p, 3, 800, 1, 'C');
p = mergeCompletion(p, 0, 600, 2, 'B');
assert.deepEqual(p.completed, [0, 3]);
checks++;
pass(p.best === 1200 && p.scores['3'] === 1200, 'worse replay must never lower best score');
pass(p.stars['3'] === 3 && p.grades['3'] === 'S', 'worse replay must never lower best stars or grade');
pass(p.stars['0'] === 2 && p.grades['0'] === 'B', 'new level entry merges cleanly');
pass(GRADE_ORDER.join(',') === 'D,C,B,A,S', 'grade order remains D < C < B < A < S');

// 7. evaluateResults grading & star criteria.
const bossLevel = LEVELS.find((l) => l.mode === 'boss');
const precLevel = LEVELS.find((l) => l.mode === 'precision');
const stdLevel = LEVELS[0];
const sRun = evaluateResults(stdLevel, { elapsed: 25, sugar: 4, sugarTotal: 4, lives: 3, hits: 0, deaths: 0, parries: 0 });
pass(sRun.grade === 'S' && sRun.stars === 3 && sRun.clean === true, 'flawless fast run earns S and 3 stars');
const dirtyRun = evaluateResults(stdLevel, { elapsed: 200, sugar: 0, sugarTotal: 4, lives: 1, hits: 3, deaths: 0, parries: 0 });
pass(dirtyRun.grade === 'D' && dirtyRun.stars === 1 && dirtyRun.clean === false, 'slow hit-heavy run earns D and 1 star');
const bossOneHit = evaluateResults(bossLevel, { elapsed: bossLevel.par, sugar: 0, sugarTotal: 0, lives: 2, hits: 1, deaths: 0, parries: 2 });
pass(bossOneHit.stars === 3 && bossOneHit.clean === true && bossOneHit.grade === 'A', 'boss with >=2 lives, 1 hit, and parries earns 3 stars & A');
const bossFlawless = evaluateResults(bossLevel, { elapsed: bossLevel.par, sugar: 0, sugarTotal: 0, lives: 3, hits: 0, deaths: 0, parries: 1 });
pass(bossFlawless.stars === 3 && bossFlawless.clean === true && bossFlawless.grade === 'S', 'flawless boss with parry earns 3 stars & S');
const precRun = evaluateResults(precLevel, { elapsed: precLevel.par, sugar: 1, sugarTotal: 1, lives: 3, hits: 0, deaths: 8, parries: 0 });
pass(precRun.stars === 3 && precRun.clean === true, 'precision run with 8 deaths satisfies clean threshold');
const precFail = evaluateResults(precLevel, { elapsed: precLevel.par, sugar: 1, sugarTotal: 1, lives: 3, hits: 0, deaths: 9, parries: 0 });
pass(precFail.stars === 2 && precFail.clean === false, 'precision run with 9 deaths drops to 2 stars');

// 8. Post-stage routing parity across all 14 levels.
for (let i = 0; i < LEVELS.length; i++) {
  const route = nextRouteForLevel(i, LEVELS.length);
  if (i === 4) assert.deepEqual(route, { kind: 'cutscene', id: 'party' });
  else if (i === 5) assert.deepEqual(route, { kind: 'cutscene', id: 'chapter' });
  else if (i === LEVELS.length - 1) assert.deepEqual(route, { kind: 'cutscene', id: 'ending' });
  else assert.deepEqual(route, { kind: 'level', index: i + 1 });
  checks++;
  const label = starCriteriaLabel(LEVELS[i]);
  pass(typeof label === 'string' && label.length > 8, `starCriteriaLabel missing for level ${i + 1}`);
}

console.log(JSON.stringify({ checks, progression: 'passed' }, null, 2));
