import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import sharp from 'sharp';

const file = 'public/sarbaz-sefr.html';
const [html, metadata] = await Promise.all([readFile(file, 'utf8'), stat(file)]);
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
assert.ok(embeddedImages >= 31, 'ten backgrounds, eleven idle portraits, eight animated walk loops and two hero portraits are embedded');
const walkLoops = ['mother', 'friend-one', 'friend-two', 'friend-three', 'sergeant', 'cook', 'officer', 'clerk'];
for (const name of walkLoops) {
  const animation = await sharp(`public/images/characters/${name}-walk.webp`).metadata();
  assert.equal(animation.pages, 2, `${name} walk loop has two frames`);
  assert.equal(animation.loop, 0, `${name} walk loop repeats indefinitely`);
  assert.equal(animation.delay?.length, 2, `${name} walk loop has per-frame timing`);
}
assert.ok(embeddedFonts >= 3, 'font files are embedded');
assert.ok(metadata.size < 10 * 1024 * 1024, `offline file remains under 10 MB (${metadata.size} bytes)`);
console.log(JSON.stringify({ file, bytes: metadata.size, embeddedImages, embeddedFonts, remoteResources: 0, standaloneReferences: 0, behaviorTested: false }, null, 2));
