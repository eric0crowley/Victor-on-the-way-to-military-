import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { resolve } from "node:path";
import { readFile, stat, writeFile } from "node:fs/promises";

const offlineHtmlPath = "public/sarbaz-sefr.html";
const devUrl = process.env.BASE_URL || "http://localhost:5173";
const expectedEmbeddedImages = 51;
const expectedEmbeddedFonts = 3;

const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_EXECUTABLE_PATH || undefined, args: ["--no-sandbox"] });
const context = await browser.newContext({
  viewport: { width: 1280, height: 900 },
  offline: true,
});
const page = await context.newPage();
const errors = [];
const network = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("request", (request) => {
  if (/^https?:/.test(request.url())) network.push(request.url());
});
await page.goto(`file://${resolve("public/sarbaz-sefr.html")}`, {
  waitUntil: "load",
});
await page.waitForTimeout(1000);
assert.match(await page.title(), /سرباز صفر/);
assert.equal(await page.locator(".game-menu").count(), 1, "game title menu is the entry screen");
assert.equal(await page.locator("header, footer, .intro, .story-section, .friend-note").count(), 0, "no website/marketing sections are rendered");
await page.getByRole("button", { name: "انتخاب مرحله" }).click();
assert.equal(await page.locator(".level-tile").count(), 14, "all stages open inside the game menu");
await page.getByRole("button", { name: "بستن انتخاب مرحله" }).click();
await page.getByRole("button", { name: "نام و چهره" }).click();
await page.getByLabel("اسم یا لقبی که صداش می‌زنید").fill("ویکتور تست");
await page.getByRole("button", { name: "همینه، اعزامش کن!" }).click();
assert.ok((await page.locator(".game-subtitle").textContent()).includes("ویکتور تست"));
const decoded = await page.evaluate(() =>
  Promise.all(
    Object.values(window.__A).map(
      (src) =>
        new Promise((resolve) => {
          const image = new Image();
          image.onload = () => resolve(image.naturalWidth);
          image.onerror = () => resolve(0);
          image.src = src;
        }),
    ),
  ),
);
assert.equal(decoded.length, expectedEmbeddedImages, "thirteen backgrounds, eleven idle portraits, eight two-frame walk strips, two 8-frame hero sheets, three animal sprites, twelve painted props/hazards and two hero portraits are embedded");
assert.ok(decoded.every((width) => width > 0), "every embedded image decodes");
assert.equal(
  await page.evaluate(() => document.fonts.check("900 20px Vazirmatn")),
  true,
);
await page.getByRole("button", { name: "شروع ماجرا" }).click();
await page.waitForSelector(".cutscene");
await page.locator(".cut-skip").click();
await page.waitForSelector(".phase-playing");
await page.keyboard.down("ArrowRight");
await page.waitForTimeout(1450);
await page.keyboard.up("ArrowRight");
assert.match(await page.locator(".mission-hud strong").textContent(), /[۰-۹]/);
await page.getByRole("button", { name: "توقف بازی", exact: true }).click();
await page.screenshot({ path: "artifacts/offline.png", fullPage: false });
assert.deepEqual(errors, []);
assert.deepEqual(
  network,
  [],
  "The offline game must not request any network assets",
);

const landscape = await browser.newContext({
  viewport: { width: 844, height: 390 },
  isMobile: true,
  hasTouch: true,
});
const mobile = await landscape.newPage();
await mobile.goto(devUrl, { waitUntil: "networkidle" });
await mobile.getByRole("button", { name: "شروع ماجرا" }).click();
await mobile.waitForSelector(".cutscene");
await mobile.locator(".cut-skip").click();
await mobile.waitForSelector(".phase-playing");
assert.equal(
  await mobile
    .locator(".touch-active:not(.fullscreen-touch-controls)")
    .isVisible(),
  true,
);
await mobile.getByRole("button", { name: "تمام‌صفحه", exact: true }).click();
await mobile.waitForFunction(() => Boolean(document.fullscreenElement));
assert.equal(
  await mobile.locator(".game-console:fullscreen .touch-active").isVisible(),
  true,
);
await mobile.evaluate(() => document.exitFullscreen());

const rawHtml = await readFile(offlineHtmlPath);
const sha256 = createHash("sha256").update(rawHtml).digest("hex");
const embeddedFonts = (rawHtml.toString("utf8").match(/data:font\//g) ?? []).length;
assert.equal(embeddedFonts, expectedEmbeddedFonts, "three Vazirmatn font weights are embedded");

const report = {
  offline: "passed",
  embeddedFonts: "passed",
  embeddedImageCount: decoded.length,
  embeddedFontCount: embeddedFonts,
  gameMenuFlow: "passed",
  landscapeTouch: "passed",
  fullscreenTouch: "passed",
  bytes: (await stat(offlineHtmlPath)).size,
  sha256,
  networkRequests: network.length,
  browserErrors: errors,
};
await writeFile(
  "artifacts/offline-verification.json",
  JSON.stringify(report, null, 2),
);
console.log(JSON.stringify(report, null, 2));
await browser.close();
