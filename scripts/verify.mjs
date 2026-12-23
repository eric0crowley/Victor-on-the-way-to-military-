import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';

await mkdir('artifacts', { recursive: true });
const browser = await chromium.launch({ headless: true, executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined, args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
const errors = [];
page.on('pageerror', (error) => errors.push(error.message));
page.on('console', (message) => { if (message.type() === 'error') errors.push(message.text()); });
// Seed valid JSON with invalid shapes once, then verify the app recovers instead of crashing.
await page.addInitScript(() => {
  if (sessionStorage.getItem('seeded-bad-save') === '1') return;
  localStorage.setItem('sarbaz-sound', JSON.stringify('loud'));
  localStorage.setItem('sarbaz-profile-v3', JSON.stringify({ name: {}, before: false }));
  localStorage.setItem('sarbaz-progress-v4', JSON.stringify({ completed: 'not-an-array', best: 'NaN', stars: { 5: 'many' } }));
  localStorage.setItem('sarbaz-seen-v4', JSON.stringify({ prologue: true }));
  sessionStorage.setItem('seeded-bad-save', '1');
});
await page.goto('http://localhost:5173', { waitUntil: 'networkidle' });
await page.waitForTimeout(900);
assert.ok((await page.locator('.game-subtitle').textContent()).includes('ویکتور'), 'invalid saved profile falls back to Victor');
assert.equal(await page.getByRole('button', { name: 'صدای روشن' }).count(), 1, 'invalid saved sound preference falls back safely');
await page.getByRole('button', { name: 'راهنما', exact: true }).click();
assert.equal(await page.getByRole('dialog').count(), 1, 'the help guide opens from the menu');
await page.keyboard.press('Escape');
assert.equal(await page.getByRole('dialog').count(), 0, 'Escape closes the help guide');
await page.getByRole('button', { name: 'انتخاب مرحله' }).click();
assert.equal(await page.locator('.level-tile').count(), 14, 'fourteen selectable levels in the game panel');
assert.equal(await page.locator('.chapter').count(), 2, 'two chapters');
await page.getByRole('button', { name: 'بستن انتخاب مرحله' }).click();
await page.screenshot({ path: 'artifacts/desktop.png', fullPage: true });

// character editor: two chapter faces, rename, upload a custom photo for chapter 2
await page.getByRole('button', { name: 'نام و چهره' }).click();
assert.equal(await page.locator('.face-option').count(), 2);
await page.getByLabel('اسم یا لقبی که صداش می‌زنید').fill('رفیق قهرمان');
await page.locator('input[type="file"]').nth(1).setInputFiles('public/images/head-buzz.png');
await page.waitForFunction(() => document.querySelectorAll('.face-option img')[1]?.getAttribute('src')?.startsWith('data:'));
await page.getByRole('button', { name: 'همینه، اعزامش کن!' }).click();
const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('sarbaz-profile-v3')));
assert.equal(saved.name, 'رفیق قهرمان'); assert.ok(saved.after?.startsWith('data:image/png')); assert.equal(saved.before, undefined);
await page.getByRole('button', { name: 'صدای روشن' }).click();
await page.reload({ waitUntil: 'networkidle' });
assert.equal(await page.getByRole('button', { name: 'صدای خاموش' }).count(), 1, 'sound preference persists');
await page.getByRole('button', { name: 'صدای خاموش' }).click();

// first run: the story starts with the prologue cutscene, which can be advanced and skipped
await page.getByRole('button', { name: 'شروع ماجرا' }).click();
await page.waitForSelector('.cutscene');
assert.ok(await page.locator('.cut-card').count() > 0, 'intertitle card shown first');
await page.locator('.cut-next').click();
await page.waitForFunction(() => document.querySelector('.cut-sub') || document.querySelector('.cut-card'));
await page.locator('.cut-skip').click();
await page.waitForSelector('.phase-playing');
assert.equal(await page.evaluate(() => window.__game.audio.current), '1', 'level music switches to its composed level theme');
assert.equal(await page.locator('.touch-active:not(.fullscreen-touch-controls)').isVisible(), true, 'mouse/keyboard gamepad HUD is visible during play');
const gamepadRight = await page.locator('.touch-controls:not(.fullscreen-touch-controls) button[aria-label="حرکت به راست"]').boundingBox();
const beforePadMove = await page.evaluate(() => window.__game.player.x);
await page.mouse.move(gamepadRight.x + gamepadRight.width / 2, gamepadRight.y + gamepadRight.height / 2);
await page.mouse.down(); await page.waitForTimeout(350); await page.mouse.up();
assert.ok(await page.evaluate(() => window.__game.player.x) > beforePadMove + 20, 'on-screen right button drives the player');
assert.equal(await page.evaluate(() => window.__game.state.level), 0, 'prologue leads into level 1');
assert.ok(await page.evaluate(() => JSON.parse(localStorage.getItem('sarbaz-seen-v4')).includes('prologue')), 'cutscene remembered');

// level 1: talking to the friends (they tease first, mean it last)
assert.equal(await page.locator('.level-card').count(), 1, 'level title card appears');
await page.keyboard.down('ArrowRight'); await page.waitForTimeout(1200); await page.keyboard.up('ArrowRight');
await page.evaluate(() => { const g = window.__game; g.player.x = 1200; g.camera = 800; });
await page.keyboard.press('e'); await page.waitForTimeout(200);
assert.equal(await page.locator('.dialogue').count(), 0, 'in-game dialogue box is removed');
assert.ok((await page.evaluate(() => window.__game.state.message)).includes('سرویس'), 'friend teases first');
await page.keyboard.press('e'); await page.keyboard.press('e'); await page.waitForTimeout(250);
assert.ok((await page.evaluate(() => window.__game.state.message)).startsWith('♥'), 'the last line is the sincere one');
await page.screenshot({ path: 'artifacts/gameplay.png' });
await page.keyboard.press('Escape');
assert.equal(await page.locator('.phase-paused').count(), 1);
await page.getByRole('button', { name: 'ادامهٔ مأموریت', exact: true }).click();
assert.equal(await page.locator('.phase-playing').count(), 1);
await page.getByRole('button', { name: 'تمام‌صفحه', exact: true }).click();
await page.waitForFunction(() => Boolean(document.fullscreenElement));
await page.evaluate(() => document.exitFullscreen());
// every level via mode-aware bots + physics reachability proofs (+ the mechanics unit checks)
if (!process.env.SKIP_ROUTES) { const routes = execFileSync('node', ['scripts/routes.mjs'], { encoding: 'utf8', timeout: 560000 }); assert.ok(!routes.includes('PROBLEMS'), routes); }
execFileSync('node', ['scripts/mechanics.mjs'], { encoding: 'utf8', timeout: 200000 });

// results screen + the three story cutscenes that follow levels 5, 6 and 14
await page.evaluate(() => { const g = window.__game; g.start(2); g.state.sugar = g.state.sugarTotal; g.finish(); });
await page.waitForSelector('.result-stars');
assert.equal(await page.locator('.result-stars svg').count(), 3); assert.ok(await page.locator('.grade-stamp').count() === 1, 'grade stamp');
assert.ok(await page.locator('.result-stars svg.on').count() >= 1);
await page.evaluate(() => { const g = window.__game; g.start(4); g.finish(); });
await page.getByRole('button', { name: 'مهمانی خداحافظی' }).click();
await page.waitForSelector('.cutscene'); await page.keyboard.press('Escape');
await page.waitForSelector('.phase-playing'); assert.equal(await page.evaluate(() => window.__game.state.level), 5, 'party leads into the clerk boss');
await page.evaluate(() => { const g = window.__game; g.start(5); g.finish(); });
assert.ok((await page.locator('.letter').count()) === 0, 'level 6 has no letter');
await page.getByRole('button', { name: 'سینمای اعزام' }).click();
await page.waitForSelector('.cutscene'); await page.keyboard.press('Escape');
await page.waitForSelector('.phase-playing'); assert.equal(await page.evaluate(() => window.__game.state.level), 6, 'barber/bus cutscene leads into chapter two');
await page.evaluate(() => { const g = window.__game; g.start(8); g.finish(); });
await page.waitForSelector('.letter'); assert.ok((await page.locator('.letter').textContent()).includes('رفیق'), 'friend letter after chapter-two levels');
const stars = await page.evaluate(() => JSON.parse(localStorage.getItem('sarbaz-progress-v4')).stars['2']);
assert.ok(stars >= 1, 'stars are saved');
await page.evaluate(() => { const g = window.__game; g.start(13); g.finish(); });
await page.getByRole('button', { name: 'پایان داستان' }).click();
await page.waitForSelector('.cutscene'); await page.keyboard.press('Escape');
await page.waitForSelector('.phase-menu');
await page.getByRole('button', { name: 'سینمای داستان', exact: true }).first().click();
assert.equal(await page.locator('.story-item:not(.locked)').count(), 4, 'all four cutscenes unlocked in the gallery');
await page.keyboard.press('Escape');

// game-over screen for a boss shows the knockout progress bar
await page.evaluate(() => { const g = window.__game; g.start(8); g.state.elapsed = 5; g.boss.hp = 40; g.state.lives = 1; g.invulnerable = 0; g.hurt(); });
await page.waitForSelector('.ko-progress'); assert.ok((await page.locator('.ko-progress').textContent()).includes('٪'));
await page.evaluate(() => window.__game.start(0));

// level selector: each mode has its own HUD
const check = async (index, selector) => { await page.evaluate((i) => window.__game.start(i), index); await page.waitForTimeout(250); assert.ok(await page.locator(selector).count() > 0, `level ${index + 1} -> ${selector}`); };
await check(1, '.mode-stealth .detect-hud');
assert.equal(await page.locator('.heart-row[role="meter"][aria-valuenow]').count(), 1, 'player health exposes a numeric accessible value');
assert.equal(await page.locator('.detect-hud[role="meter"]').count(), 1, 'stealth meter exposes a numeric accessible value');
await check(3, '.mode-escape .chase-bar');
await check(5, '.mode-boss .boss-bar');
assert.equal(await page.locator('.boss-bar [role="progressbar"][aria-valuenow]').count(), 1, 'boss health exposes progress to assistive technology');
await check(5, '.super-hud .super-card');
assert.equal(await page.locator('.hp-card[role="meter"][aria-valuenow]').count(), 1, 'boss-fight player health is accessible');
assert.equal(await page.locator('.super-hud[role="meter"]').count(), 1, 'EX resource exposes its accessible value');
await check(8, '.mode-boss .boss-bar');
await check(9, '.mode-precision .death-chip');
assert.match(await page.locator('.death-chip').getAttribute('aria-label'), /افتادن/);
await check(10, '.mode-explore .mission-hud');
await page.getByRole('button', { name: 'توقف بازی', exact: true }).click();
await page.getByRole('button', { name: 'برگشت به شروع', exact: true }).click();
await page.evaluate(() => window.__game.start(0));

// OS reduced-motion changes are respected without reconstructing the game.
await page.emulateMedia({ reducedMotion: 'reduce' });
await page.waitForFunction(() => window.__game.reduceMotion === true);
assert.equal(await page.evaluate(() => window.__game.reduceMotion), true, 'engine responds to a live reduced-motion preference change');
await page.emulateMedia({ reducedMotion: 'no-preference' });
await page.waitForFunction(() => window.__game.reduceMotion === false);
assert.equal(await page.evaluate(() => window.__game.reduceMotion), false, 'engine restores motion when the preference is cleared');

// phone layout + touch controls (dash/throw/EX buttons where they matter)
await page.setViewportSize({ width: 390, height: 844 });
await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
await page.waitForTimeout(300);
assert.equal(await page.evaluate(() => document.body.scrollWidth), 390, 'no horizontal overflow on phones');
await page.setViewportSize({ width: 320, height: 568 }); await page.waitForTimeout(150);
assert.equal(await page.evaluate(() => document.body.scrollWidth), 320, 'small 320px phones do not force a wider page');
await page.setViewportSize({ width: 390, height: 844 });
const hud = await page.locator('.game-hud').boundingBox();
assert.ok(hud.x >= 16 && hud.x + hud.width <= 374);
await page.screenshot({ path: 'artifacts/mobile.png', fullPage: true });
await page.evaluate(() => window.__game.start(4));
assert.equal(await page.locator('.touch-active:not(.fullscreen-touch-controls)').isVisible(), true);
assert.equal(await page.locator('.touch-active:not(.fullscreen-touch-controls) .touch-dash').isVisible(), true, 'dash button in precision level');
const right = page.getByRole('button', { name: 'حرکت به راست', exact: true }).first();
await right.dispatchEvent('pointerdown', { pointerId: 1, pointerType: 'touch' });
await page.waitForTimeout(400);
await right.dispatchEvent('pointerup', { pointerId: 1, pointerType: 'touch' });
await page.screenshot({ path: 'artifacts/mobile-gameplay.png' });
await page.evaluate(() => window.__game.start(13));
await page.waitForTimeout(300);
assert.equal(await page.locator('.touch-active:not(.fullscreen-touch-controls) .touch-throw').isVisible(), true, 'throw button in boss level');
assert.ok((await page.locator('.touch-active:not(.fullscreen-touch-controls)').getByRole('button', { name: 'ضربهٔ ویژه' }).count()) === 1, 'EX button in boss level');
await page.screenshot({ path: 'artifacts/mobile-boss.png' });
await page.evaluate(() => { const g = window.__game; g.start(8); g.state.sugar = g.state.sugarTotal; g.finish(); });
await page.waitForSelector('.result-stars'); await page.waitForTimeout(900);
const stageBox = await page.locator('.game-stage').boundingBox(); const contentBox = await page.locator('.complete-overlay .state-content').boundingBox();
assert.ok(contentBox.y >= stageBox.y - 1 && contentBox.y + contentBox.height <= stageBox.y + stageBox.height + 1, 'results fit the phone stage');
await page.screenshot({ path: 'artifacts/mobile-result.png' });
await page.evaluate(() => window.__game.startCutscene('party')); await page.waitForTimeout(500); await page.evaluate(() => window.__game.cut.advance()); await page.waitForTimeout(1500);
await page.screenshot({ path: 'artifacts/mobile-cutscene.png' });

assert.deepEqual(errors, [], 'No browser runtime errors');
const report = { ui: 'passed', levels: 14, chapters: 2, bosses: 3, cutscenes: 4, mobile: 'passed', persistence: 'passed', browserErrors: errors };
await writeFile('artifacts/verification.json', JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
await browser.close();
