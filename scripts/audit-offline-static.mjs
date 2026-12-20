import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import sharp from 'sharp';

const file = 'public/sarbaz-sefr.html';
const [raw, metadata] = await Promise.all([readFile(file), stat(file)]);
const html = raw.toString('utf8');
const sha256 = createHash('sha256').update(raw).digest('hex');
assert.match(html, /^<!doctype html>/i, 'offline export begins with a doctype');
assert.match(html, /<html[^>]+lang="fa"[^>]+dir="rtl"/i, 'Persian RTL document metadata is present');
assert.match(html, /<script\s+type="module"[^>]*>[\s\S]*?<\/script>/i, 'application module is inline');
assert.match(html, /<style[^>]*>[\s\S]*?<\/style>/i, 'application stylesheet is inline');
const resources = [...html.matchAll(/<(?:script|link|img|source|audio|video)[^>]+(?:src|href)="([^"]+)"[^>]*>/gi)].map((match) => match[1]);
const remote = resources.filter((url) => /^https?:/i.test(url));
const remoteCss = [...html.matchAll(/url\(\s*["']?(https?:\/\/[^)"']+)/gi)].map((match) => match[1]);
const local = resources.filter((url) => url.startsWith('/') || url.startsWith('./'));
assert.deepEqual([...remote, ...remoteCss], [], 'offline export must not request network assets');
assert.deepEqual(local, [], 'offline export must not reference files beside itself');
const assetTable = html.match(/window\.__A=(\{.*?\})<\/script>/s);
assert.ok(assetTable, 'shared embedded-image table is present');
const embeddedImages = Object.values(JSON.parse(assetTable[1])).filter((value) => value.startsWith('data:image/')).length;
const embeddedFonts = (html.match(/data:font\//g) ?? []).length;
assert.equal(embeddedImages, 51, 'thirteen backgrounds, eleven idle portraits, eight animated walk loops, two 8-frame hero sheets, cat/goat/rat sprites, twelve painted environment props/hazards and two hero portraits are embedded');
const heroSheets = ['hero-civil', 'hero-army'];
for (const name of heroSheets) {
  const sheet = await sharp(`public/images/characters/${name}-sheet.webp`).metadata();
  assert.equal(sheet.pages ?? 1, 1, `${name} hero sheet is static`);
  assert.equal(sheet.width % 8, 0, `${name} hero sheet contains eight equal-width frames`);
  assert.ok(sheet.width > 0 && sheet.height > 0, `${name} hero sheet has valid dimensions`);
}
for (const rel of [
  'public/images/characters/cat-illustrated-sprite.webp',
  'public/images/characters/goat-illustrated-sprite.webp',
  'public/images/characters/rat-illustrated-sprite.webp',
  'public/images/props/crate.webp',
  'public/images/props/barrel.webp',
  'public/images/props/mud.webp',
  'public/images/props/spikes.webp',
  'public/images/props/wire.webp',
  'public/images/props/glass.webp',
  'public/images/props/sandbag.webp',
  'public/images/props/lamp.webp',
  'public/images/props/palm.webp',
  'public/images/props/oil.webp',
  'public/images/props/tent.webp',
  'public/images/props/boulder.webp',
  'public/images/bg-kitchen.webp',
  'public/images/bg-barber.webp',
  'public/images/bg-rooftops.webp',
]) {
  const meta = await sharp(rel).metadata();
  assert.ok(meta.width > 0 && meta.height > 0, `${rel} has valid dimensions`);
}
const [engineSrc, overlaysSrc, manifestSrc] = await Promise.all([
  readFile('src/game/engine.ts', 'utf8'),
  readFile('src/game/engineOverlays.ts', 'utf8'),
  readFile('src/game/characterManifest.ts', 'utf8'),
]);
assert.ok(!engineSrc.includes('b.raise < 0.1 ?') && !overlaysSrc.includes('b.raise < 0.1 ?'), 'drawBoss keeps illustrated sprite visible during attack wind-up');
assert.ok(!engineSrc.includes('private boil('), 'dead boil() no-op wrapper is removed from engine.ts');
assert.ok(engineSrc.includes('WORLD_ASSET_ENTRIES'), 'engine loads sprites from centralized WORLD_ASSET_ENTRIES');
assert.ok(engineSrc.includes("character:goat") && engineSrc.includes("character:rat"), 'engine passes illustrated goat & rat sprites');
assert.ok(engineSrc.includes("prop:crate") && engineSrc.includes("prop:wire") && engineSrc.includes("prop:glass") && engineSrc.includes("prop:palm"), 'engine passes painted prop sprites');
assert.ok(engineSrc.includes("this.images.get('character:mother')"), 'Stage 4 chasing mother uses painted illustrated sprite');
assert.ok(manifestSrc.includes('HERO_MANIFEST') && manifestSrc.includes('CHARACTER_MANIFEST') && manifestSrc.includes('WORLD_ASSET_ENTRIES'), 'characterManifest exports unified specs and asset entries');
const walkLoops = ['mother', 'friend-one', 'friend-two', 'friend-three', 'sergeant', 'cook', 'officer', 'clerk'];
for (const name of walkLoops) {
  const sheet = await sharp(`public/images/characters/${name}-walk-sheet.webp`).metadata();
  assert.equal(sheet.pages ?? 1, 1, `${name} walk strip is a deterministic static sprite sheet`);
  assert.equal(sheet.width % 2, 0, `${name} walk strip contains two equal-width frames`);
  const frameRatio = (sheet.width / 2) / sheet.height;
  assert.ok(frameRatio < 0.78, `${name} walk strip frame aspect ratio (${frameRatio.toFixed(2)}) must represent full-body frames, not a sliced torso/legs sheet`);
  assert.ok(sheet.width > 0 && sheet.height > 0, `${name} walk strip has valid dimensions`);
}
assert.ok(embeddedFonts >= 3, 'font files are embedded');
assert.ok(metadata.size < 10 * 1024 * 1024, `offline file remains under 10 MB (${metadata.size} bytes)`);
console.log(JSON.stringify({ file, bytes: metadata.size, sha256, embeddedImages, embeddedFonts, remoteResources: 0, standaloneReferences: 0, behaviorTested: false }, null, 2));
