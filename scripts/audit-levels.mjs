import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { resolve } from 'node:path';
import { LEVELS, CHAPTERS, IMG } from '../src/game/levels.ts';

const problems = [];
const within = (level, label, x, width = 0) => {
  if (!Number.isFinite(x) || x < 0 || x + width > level.width) problems.push(`L${level.id} ${label} out of bounds: ${x}+${width}/${level.width}`);
};

assert.equal(LEVELS.length, 14, 'campaign must contain 14 levels');
assert.deepEqual(LEVELS.map((level) => level.id), Array.from({ length: 14 }, (_, i) => i + 1), 'level ids are ordered and unique');
assert.equal(CHAPTERS.length, 2, 'campaign must contain two chapters');
assert.equal(LEVELS.filter((level) => level.boss).length, 3, 'campaign must contain three bosses');

for (const level of LEVELS) {
  if (level.decor.some((item) => item.kind === 'flag')) problems.push(`L${level.id} has a flag prop; military-world banners must remain neutral`);
  for (const field of ['title', 'subtitle', 'mission', 'intro', 'ending', 'image']) {
    if (!level[field]) problems.push(`L${level.id} missing ${field}`);
  }
  if (!(Number.isFinite(level.width) && level.width > 0 && level.startX >= 0 && level.startX < level.width - 245)) problems.push(`L${level.id} invalid start/world width or no exit runway`);
  if (level.boss && (level.mode !== 'boss' || !Number.isFinite(level.boss.hp) || level.boss.hp <= 0 || !level.boss.name)) problems.push(`L${level.id} invalid boss configuration`);
  if (level.mode === 'boss' && !level.boss) problems.push(`L${level.id} boss mode has no boss`);
  if (level.mode !== 'boss' && !level.chase && level.pickups.length + level.npcs.length === 0) problems.push(`L${level.id} has no objective collectible/NPC`);
  if (level.mode === 'escape' && !level.chase) problems.push(`L${level.id} escape mode has no chaser`);
  if (level.mode !== 'escape' && level.chase) problems.push(`L${level.id} has a chaser outside escape mode`);
  for (const [i, checkpoint] of level.checkpoints.entries()) within(level, `checkpoint ${i}`, checkpoint);
  const sortedGaps = [...level.gaps].sort((a, b) => a.x - b.x);
  for (let i = 0; i < sortedGaps.length; i++) {
    const gap = sortedGaps[i];
    if (!(Number.isFinite(gap.w) && gap.w > 0)) problems.push(`L${level.id} invalid gap ${i}`);
    if (i && sortedGaps[i - 1].x + sortedGaps[i - 1].w > gap.x) problems.push(`L${level.id} overlapping gaps ${i - 1}/${i}`);
  }
  for (const [i, point] of [...level.pickups, ...level.bonuses].entries()) {
    if (!Number.isFinite(point.y) || point.y < -20 || point.y > 430) problems.push(`L${level.id} collectible ${i} has implausible height ${point.y}`);
  }
  for (const [i, item] of level.abilities.entries()) {
    within(level, `ability ${i}`, item.x);
    if (!Number.isFinite(item.y) || item.y < -20 || item.y > 430) problems.push(`L${level.id} ability ${i} has implausible height ${item.y}`);
  }
  for (const [i, platform] of level.platforms.entries()) {
    if (!(platform.w > 0 && platform.h > 0 && platform.y >= 0 && platform.y <= 420)) problems.push(`L${level.id} platform ${i} has invalid dimensions/height`);
  }
  if (level.image.startsWith('/images/')) {
    try { await access(resolve('public', `.${level.image}`)); } catch { problems.push(`L${level.id} missing thumbnail ${level.image}`); }
  }
  for (const [i, item] of level.pickups.entries()) within(level, `pickup ${i}`, item.x);
  for (const [i, item] of level.bonuses.entries()) within(level, `bonus ${i}`, item.x);
  for (const [i, platform] of level.platforms.entries()) within(level, `platform ${i}`, platform.x, platform.w);
  for (const [i, gap] of level.gaps.entries()) within(level, `gap ${i}`, gap.x, gap.w);
  for (const [i, hazard] of level.hazards.entries()) within(level, `hazard ${i}`, hazard.x, hazard.w);
  for (const [i, zone] of level.zones.entries()) within(level, `zone ${i}`, zone.x, zone.w);
  for (const [i, patrol] of level.patrols.entries()) within(level, `patrol ${i}`, patrol.x - patrol.range, patrol.range * 2);
  for (const [i, npc] of level.npcs.entries()) {
    within(level, `NPC ${i}`, npc.x);
    if (npc.kind.startsWith('friend') && npc.name !== 'رفیق') problems.push(`L${level.id} friend has a non-generic name: ${npc.name}`);
  }
  for (const name of level.grants) if (!['double', 'dash'].includes(name)) problems.push(`L${level.id} unknown ability ${name}`);
}

for (const [backdrop, url] of Object.entries(IMG)) {
  try { await access(resolve('public', `.${url}`)); } catch { problems.push(`Missing ${backdrop} backdrop: ${url}`); }
}
if (problems.length) {
  console.error(problems.join('\n'));
  process.exitCode = 1;
} else {
  console.log(JSON.stringify({ levels: LEVELS.length, chapters: CHAPTERS.length, bosses: LEVELS.filter((level) => level.boss).length, images: Object.keys(IMG).length, bounds: 'passed', thumbnails: 'passed' }, null, 2));
}
