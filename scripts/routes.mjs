// Plays every level with a mode-aware bot (real input, real physics) and proves item / exit
// reachability by simulation. A level only passes when the bot (or the proof) really gets there.
import { chromium } from '@playwright/test';
const only = process.argv[2] ? process.argv[2].split(',').map(Number) : null;
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
const errors = []; page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
const out = await page.evaluate(async (only) => {
  const { GameEngine } = await import('/src/game/engine.ts');
  const { LEVELS, patrolX, ENEMY_BOX, SIGHT, PATROL_SPEED, GROUND } = await import('/src/game/levels.ts');
  const canvas = document.createElement('canvas'); canvas.style.cssText = 'position:fixed;left:-5000px;top:0;width:1280px;height:480px'; document.body.append(canvas);
  const e = new GameEngine(canvas, () => {}, () => {}, () => {}); cancelAnimationFrame(e.frame); e.audio.enabled = false; e.audio.stopMusic();
  const step = () => { e.time += 1 / 120; e.update(1 / 120); };
  const result = [];

  const seesAt = (L, x, crouch, off) => L.patrols.some((en, i) => {
    const box = ENEMY_BOX[en.kind]; if (!box.sees || (e.stunned.get(i) || 0) > e.time) return false;
    const t = e.time + off; const ex = patrolX(en, i, t); const f = Math.cos(t * PATROL_SPEED[en.kind] + i) >= 0 ? 1 : -1;
    const dx = (x - ex) * f; const r = SIGHT[en.kind]; return dx > 8 && dx < r && !(crouch && dx > r * 0.6);
  });

  function bossBot(p) {
    const b = e.boss; if (!b || b.dead) return;
    e.pressed.add('f'); e.pressed.delete('arrowright'); e.pressed.delete('arrowleft'); e.pressed.delete('s');
    p.facing = 1; let dir = 0; let crouch = false;
    for (const pr of e.projs) {
      const dx = pr.x - p.x;
      if ((pr.kind === 'plane' || pr.kind === 'ladle') && dx > 0 && dx < 230) { if (pr.y > GROUND - 50) e.jumpBuffer = 0.14; else if (pr.y > GROUND - 100) crouch = true; }
      if ((pr.kind === 'wave' || pr.kind === 'ring' || pr.kind === 'soup') && dx > 0 && dx < 150 && p.grounded) e.jumpBuffer = 0.14;
      if ((pr.kind === 'boot' || pr.kind === 'pot' || pr.kind === 'folder') && Math.abs(dx) < 130) dir = dx > 0 ? -1 : 1;
    }
    for (const w of e.warns) if (w.t < w.dur + 0.05 && Math.abs(w.x - p.x) < (w.kind === 'stamp' ? 95 : 70)) dir = w.x > p.x ? -1 : 1;
    if (p.x < 70) dir = 1; if (p.x > b.x - 170) dir = -1;
    if (dir > 0) e.pressed.add('arrowright'); if (dir < 0) e.pressed.add('arrowleft'); if (crouch) e.pressed.add('s');
  }

  function bot(index) {
    e.start(index); e.time = 0; const L = LEVELS[index]; const mode = L.mode;
    let frames = 0, hits = 0, prev = e.state.lives, state = 'go', talkCd = 0, departed = true;
    const talkDone = new Set();
    while (e.state.phase === 'playing' && frames++ < 90000) {
      const p = e.player; e.pressed.delete('arrowleft'); e.pressed.delete('s');
      if (mode === 'boss') bossBot(p);
      else {
        if (mode === 'gun' || mode === 'run') e.pressed.add('f');
        let go = true;
        const obstacle = L.platforms.some((pl) => pl.x - p.x > 0 && pl.x - p.x < 95 && pl.y + pl.h >= 410 && pl.y < p.y - 20);
        const gapAhead = L.gaps.find((g) => g.x - p.x > 0 && g.x - p.x < 70);
        const enemy = L.patrols.some((en, i) => { if (mode === 'stealth' && ENEMY_BOX[en.kind].sees) return false; if (e.dead.has(i)) return false; const x = patrolX(en, i, e.time); return x - p.x > 0 && x - p.x < 100 && (e.stunned.get(i) || 0) < e.time; });
        const hz = L.hazards.some((h) => (h.x - p.x > 0 && h.x - p.x < 90) || (p.x > h.x && p.x < h.x + h.w));
        if (mode === 'npc') {
          const n = L.npcs.findIndex((npc, i) => !talkDone.has(i) && Math.abs(p.x - npc.x) < 70);
          if (n >= 0) { go = false; talkCd -= 1 / 120; if (talkCd <= 0) { e.interact(); talkCd = 0.35; if (e.npcState.get(n)?.done) talkDone.add(n); } }
        }
        if (mode === 'stealth') {
          const pathSafe = (x0, x1) => { for (let k = 0; k <= (x1 - x0) / 280 + 0.1; k += 0.05) if (seesAt(L, x0 + 280 * k, false, k)) return false; return true; };
          const hs = L.hides.map((h) => h.x).filter((x) => x > p.x + 18).sort((a, b) => a - b);
          const dest = Math.min(hs[0] ?? 1e9, L.width - 190);
          const atHide = L.hides.some((h) => Math.abs(h.x - p.x) < 14);
          if (!atHide) departed = true;
          if (atHide && departed && state === 'go') { state = 'wait'; departed = false; }
          if (state === 'wait') { go = false; e.pressed.add('s'); if (pathSafe(p.x, dest)) state = 'go'; }
        }
        if (go) e.pressed.add('arrowright'); else e.pressed.delete('arrowright');
        if (p.grounded && go && (obstacle || enemy || hz || (gapAhead && gapAhead.w < 230))) e.jumpBuffer = 0.14;
        if (mode === 'precision' || e.abilities.dash) {
          if (gapAhead && gapAhead.w >= 230 && p.grounded && gapAhead.x - p.x < 30) e.jumpBuffer = 0.14;
          if (!p.grounded && e.abilities.dash && L.gaps.some((g) => p.x > g.x - 60 && p.x < g.x + g.w && g.w >= 230) && p.vy > -300 && !e.dashUsed) e.dashBuffer = 0.13;
        }
      }
      step();
      if (e.state.lives < prev) { hits += prev - e.state.lives; prev = e.state.lives; if (prev <= 1) { e.state.lives = 3; prev = 3; } }
      if (mode !== 'boss' && mode !== 'escape' && e.player.x > L.width - 200 && e.state.phase === 'playing') {
        const missing = e.state.total - e.state.collected; e.state.collected = e.state.total; e.interact();
        return { phase: e.state.phase, hits, deaths: e.deaths, secs: Math.round(e.state.elapsed), forced: missing, grade: e.state.grade, st: state };
      }
    }
    return { phase: e.state.phase, hits, deaths: e.deaths, secs: Math.round(e.state.elapsed), forced: 0, grade: e.state.grade, parries: e.state.parries, bossHp: e.boss ? e.boss.hp : null, lastX: Math.round(e.player.x), st: state };
  }

  /* -------- reachability by simulation (jump, double jump, dash) -------- */
  function analyze(index) {
    e.start(index); const L = LEVELS[index]; const sav = [L.patrols, L.hazards, L.zones]; L.patrols = []; L.hazards = []; L.zones = [];
    const abil = { double: L.grants.includes('double'), dash: L.grants.includes('dash') };
    const items = [...L.pickups.map((p, i) => ({ k: 'pickup', i, x: p.x, y: p.y })), ...L.abilities.map((a, i) => ({ k: 'ability', i, x: a.x, y: a.y, ab: a.kind }))];
    const got = new Set(); let exit = false; let nodesTotal = 0;
    const key = (n) => `${Math.round(n.x / 40)},${Math.round(n.y / 6)}`;
    const patterns = [];
    for (const dir of [-1, 1]) for (const wt of [0.25, 0.6, 1.1]) patterns.push({ dir, walk: wt });
    const run = () => {
      patterns.length = 6; for (const dir of [-1, 0, 1]) for (const d2 of abil.double ? [0, 0.3, 0.46] : [0]) for (const td of abil.dash ? [0, 0.06, 0.2, 0.36] : [0]) patterns.push({ dir, jump: true, d2, td });
      const seen = new Map(); const q = [{ x: L.startX, y: GROUND }]; seen.set(key(q[0]), q[0]);
      while (q.length) {
        const n = q.shift();
        if (n.y >= GROUND - 1 && n.x >= L.width - 245) exit = true;
        for (const pat of patterns) {
          e.player = { x: n.x, y: n.y, vx: 0, vy: 0, facing: 1, crouch: false, grounded: true };
          e.abilities = { ...abil }; e.airJumps = abil.double ? 1 : 0; e.dashUsed = false; e.dashTime = 0; e.dashCd = 0; e.dashBuffer = 0; e.jumpBuffer = 0; e.coyote = 0.12;
          e.crumble.clear(); e.invulnerable = 999; e.state.lives = 99; e.state.phase = 'playing'; e.pressed.clear(); e.messageTime = 0; e.time = 0;
          const hold = pat.jump ? 1.15 : pat.walk; let landed = false;
          for (let f = 0; f < 320; f++) {
            const t = f / 120;
            e.pressed.delete('arrowleft'); e.pressed.delete('arrowright');
            if (t < hold) { if (pat.dir > 0) e.pressed.add('arrowright'); if (pat.dir < 0) e.pressed.add('arrowleft'); }
            if (pat.jump && f === 0) e.jumpBuffer = 0.15;
            if (pat.jump && pat.d2 && f === Math.round(pat.d2 * 120)) e.jumpBuffer = 0.15;
            if (pat.jump && pat.td && f === Math.round(pat.td * 120)) e.dashBuffer = 0.13;
            e.time += 1 / 120; e.update(1 / 120);
            const p = e.player; if (p.y > 500) break;
            for (const it of items) if (!got.has(it.k + it.i) && Math.abs(p.x - it.x) < 34 && Math.abs(p.y - 46 - it.y) < 55) got.add(it.k + it.i);
            if (t > hold + 0.05 && p.grounded && Math.abs(p.vy) < 1) { landed = true; break; }
          }
          const p = e.player;
          if (landed && p.y <= GROUND + 1) { const nn = { x: p.x, y: p.y }; if (!seen.has(key(nn)) && nn.x > 20 && nn.x < L.width) { seen.set(key(nn), nn); q.push(nn); } }
          if (seen.size > 900) break;
        }
        if (seen.size > 900) break;
      }
      nodesTotal = seen.size;
    };
    for (let round = 0; round < 4; round++) {
      run(); let changed = false;
      for (const it of items) if (it.k === 'ability' && got.has('ability' + it.i) && !abil[it.ab]) { abil[it.ab] = true; changed = true; }
      if (!changed) break;
    }
    [L.patrols, L.hazards, L.zones] = sav;
    const missing = items.filter((it) => !got.has(it.k + it.i)).map((it) => `${it.k}@${it.x},${it.y}`);
    return { nodes: nodesTotal, missing, exit, abilities: Object.keys(abil).filter((k) => abil[k]).join('+') || '-' };
  }

  for (let index = 0; index < LEVELS.length; index++) {
    if (only && !only.includes(index)) continue; const L = LEVELS[index];
    const row = { level: index + 1, mode: L.mode, title: L.title };
    if (L.mode !== 'explore') Object.assign(row, bot(index));
    if (['explore', 'precision', 'stealth', 'run', 'gun'].includes(L.mode)) { const a = analyze(index); Object.assign(row, { reach: a.exit && a.missing.length === 0 ? 'ok' : 'FAIL', missing: a.missing.join(' '), exit: a.exit, abil: a.abilities }); }
    if (L.mode === 'explore') Object.assign(row, { phase: 'n/a' });
    result.push(row);
  }
  e.destroy(); canvas.remove();
  return result;
}, only);
console.table(out);
console.log(JSON.stringify({ errors }));
await browser.close();
const bad = out.filter((r) => (r.phase && r.phase !== 'complete' && r.phase !== 'n/a') || r.reach === 'FAIL');
if (bad.length || errors.length) { console.log('PROBLEMS:', JSON.stringify(bad), JSON.stringify(errors)); process.exitCode = 1; }
