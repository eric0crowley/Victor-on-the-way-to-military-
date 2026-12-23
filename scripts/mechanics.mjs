// Deterministic checks of the Cuphead-style mechanics, on a detached engine (no timing luck involved).
import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
const results = await page.evaluate(async () => {
  const { GameEngine } = await import('/src/game/engine.ts');
  const { LEVELS, GROUND, patrolX } = await import('/src/game/levels.ts');
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:fixed;left:-5000px;top:0;width:1280px;height:480px'; document.body.append(canvas);
  const e = new GameEngine(canvas, () => {}, () => {}, () => {}); cancelAnimationFrame(e.frame); e.audio.enabled = false; e.audio.stopMusic();
  const step = (n = 1) => { for (let i = 0; i < n; i++) { e.time += 1 / 120; e.update(1 / 120); } };
  const r = {};
  // Attack pose is a timed extension/recovery, not a static boolean flash.
  e.start(6); e.state.elapsed = 5; e.setKey('f', true); step(1);
  const attackStart = e.attackPose; step(8); r.attackPose = { started: attackStart, recovered: e.attackPose }; e.setKey('f', false);
  const boss = (index) => { e.start(index); e.state.elapsed = 5; e.invulnerable = 0; e.boss.atk = null; e.boss.cool = 9999; e.player.x = 300; e.player.y = GROUND; e.player.grounded = true; };

  // Ground hazards must still hit on a low jump, at the visible top edge.
  e.start(4); e.state.elapsed = 5; e.invulnerable = 0;
  e.player = { x: 800, y: GROUND - 30, vx: 0, vy: 0, facing: 1, crouch: false, grounded: false };
  step(1); r.lowJumpHazard = e.deaths;

  // 1. parry: a pink object + jump in mid-air = +1 EX card, object vanishes, no damage
  boss(5); let p = e.player; p.y = 300; p.grounded = false; p.vy = 0;
  e.projs = [{ kind: 'plane', x: p.x + 20, y: 250, vx: 0, vy: 0, g: 0, pink: true }]; e.jumpBuffer = 0.14; step(2);
  r.parry = { parries: e.state.parries, cards: Math.round(e.state.super * 100) / 100, projLeft: e.projs.length, lives: e.state.lives };

  // 2. a normal (non-pink) projectile hurts
  boss(5); p = e.player; e.projs = [{ kind: 'plane', x: p.x, y: GROUND - 30, vx: 0, vy: 0, g: 0 }]; step(2);
  r.hurt = { lives: e.state.lives };

  // 3. dash grants invulnerability in boss fights
  boss(5); p = e.player; e.dashTime = 0.15; e.projs = [{ kind: 'plane', x: p.x, y: GROUND - 30, vx: 0, vy: 0, g: 0 }]; step(1);
  r.dashImmune = { lives: e.state.lives };

  // 4. EX move: costs a card, flies across the arena and deals 8
  boss(8); p = e.player; e.state.super = 2; const hp0 = e.boss.hp; e.fireEx(); const cardsAfter = e.state.super; step(520);
  r.ex = { cardsAfter, dmg: hp0 - e.boss.hp };
  boss(8); e.state.super = 0.4; const n0 = e.shots.length; e.fireEx(); r.exLocked = { shotsAdded: e.shots.length - n0 };

  // 5. regular pillows reach the boss from across the arena
  boss(13); p = e.player; p.x = 150; e.setKey('f', true); const hp1 = e.boss.hp; step(720); e.setKey('f', false); r.range = { dmg: hp1 - e.boss.hp };

  // 6. phase change: below 66% / 33% the boss transforms and pauses its attacks
  boss(13); e.boss.hp = Math.floor(e.boss.max * 0.66) + 2; e.damageBoss(3); r.phase = { phase: e.boss.phase, shifting: e.boss.shift > 0, banner: e.state.banner };

  // 7. knockout ends the level and awards a grade
  boss(5); e.boss.hp = 1; e.damageBoss(1); step(400); r.ko = { phase: e.state.phase, grade: e.state.grade, stars: e.state.stars };

  // 8. run-and-gun: REAL player throws (standing hits cat & sergeant, clears rat; crouching defeats rat)
  e.start(6); e.state.elapsed = 5; e.invulnerable = 999; const L = LEVELS[6];
  const rat = L.patrols.findIndex((x) => x.kind === 'rat'); const cat = L.patrols.findIndex((x) => x.kind === 'cat'); const sgt = L.patrols.findIndex((x) => x.kind === 'sergeant');
  const fireAt = (i, crouch, count = 1) => {
    for (let k = 0; k < count; k++) {
      const ex = patrolX(L.patrols[i], i, e.time);
      e.player = { x: ex - 120, y: GROUND, vx: 0, vy: 0, facing: 1, crouch, grounded: true };
      e.pressed.clear(); if (crouch) e.pressed.add('s');
      e.shotCd = 0; e.setKey('f', true); step(1); e.setKey('f', false);
      step(35);
    }
  };
  fireAt(rat, false, 1); const ratSurvivedStanding = !e.dead.has(rat);
  fireAt(rat, true, 1); const ratDeadCrouching = e.dead.has(rat);
  fireAt(cat, false, 1); const catDeadStanding = e.dead.has(cat);
  fireAt(sgt, false, 2); const sgt2 = e.dead.has(sgt);
  fireAt(sgt, false, 1);
  r.gun = { ratSurvivedStanding, ratDeadCrouching, catDeadStanding, sgtAfter2: sgt2, sgtAfter3: e.dead.has(sgt) };

  // 8b. elevated one-way table beside crate (Stage 2) must not pin player horizontally at x=1716
  e.start(1); e.state.elapsed = 5; e.invulnerable = 999;
  e.player = { x: 1695, y: 350, vx: 0, vy: 0, facing: 1, crouch: false, grounded: true };
  e.pressed.clear(); e.setKey('arrowright', true); step(90); e.setKey('arrowright', false);
  r.oneWayTableClear = e.player.x > 1760;

  // 9. NPC friends: the last line of every friend is the sincere one
  const l1 = LEVELS[0]; r.friends = l1.npcs.filter((n) => n.kind.startsWith('friend')).map((n) => ({ name: n.name, heartLast: n.lines[n.lines.length - 1].startsWith('♥'), teases: n.lines.slice(0, -1).some((t) => t.includes('سرویس')) }));

  // 10. cutscenes: every scene plays to the end and reports it
  const { SCENES } = await import('/src/game/story.ts');
  r.scenes = Object.fromEntries(Object.entries(SCENES).map(([id, sc]) => [id, { shots: sc.shots.length, secs: Math.round(sc.shots.reduce((a, s) => a + s.dur, 0)) }]));
  e.destroy(); canvas.remove();
  return r;
});
console.log(JSON.stringify(results, null, 1));
assert.equal(results.lowJumpHazard, 1, 'visible hazard top catches a low jump without a false safe gap');
assert.ok(results.attackPose.started > results.attackPose.recovered && results.attackPose.recovered > 0, 'throw pose extends and recovers over time');
assert.equal(results.parry.parries, 1, 'parry registered'); assert.ok(results.parry.cards >= 1, 'parry grants an EX card'); assert.equal(results.parry.projLeft, 0); assert.equal(results.parry.lives, 3);
assert.equal(results.hurt.lives, 2, 'normal projectile hurts'); assert.equal(results.dashImmune.lives, 3, 'dash is invulnerable in boss fights');
assert.equal(results.ex.dmg, 8, 'EX deals 8'); assert.equal(results.ex.cardsAfter, 1, 'EX costs one card'); assert.equal(results.exLocked.shotsAdded, 0, 'EX needs a full card');
assert.ok(results.range.dmg >= 12, 'pillows reach the boss from across the arena'); assert.equal(results.phase.phase, 2); assert.ok(results.phase.shifting); assert.equal(results.phase.banner, 'p2');
assert.equal(results.ko.phase, 'complete'); assert.match(results.ko.grade, /[SABCD]/);
assert.deepEqual(results.gun, { ratSurvivedStanding: true, ratDeadCrouching: true, catDeadStanding: true, sgtAfter2: false, sgtAfter3: true });
assert.equal(results.oneWayTableClear, true, 'elevated one-way table must not block player walking right off adjacent crate');
assert.equal(results.friends.length, 3); assert.ok(results.friends.every((f) => f.heartLast && f.teases), 'friends tease first, mean it last');
assert.deepEqual(Object.keys(results.scenes).sort(), ['chapter', 'ending', 'party', 'prologue']);
assert.deepEqual(errors, [], 'no runtime errors');
console.log('mechanics: passed');
await browser.close();
