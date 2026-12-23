import sharp from 'sharp';
import { rm } from 'node:fs/promises';

// ---------- 1. Head sprites: tight per-photo silhouettes + baked cartoon outline ----------
const W = 240, H = 320, PAD = 18;
const k = 1200 / 1128; // friend-1 was measured on a downscaled preview

const mirror = (pts, cx) => pts.map(([x, y]) => [2 * cx - x, y]);
const outline = (right, cx, bottom) => {
  const left = mirror(right, cx).reverse();
  return [...right, ...bottom, ...left];
};

const portraits = [
  {
    source: 'friend-2.jpg', output: 'head-buzz.png',
    crop: { left: 368, top: 180, width: 243, height: 324 },
    poly: outline(
      [[489, 196], [536, 207], [568, 240], [581, 290], [589, 337], [590, 372], [576, 400], [563, 432], [541, 466], [514, 487]],
      489,
      [[518, 500], [489, 505], [460, 500]],
    ),
  },
  {
    source: 'friend-1.jpg', output: 'head-smile.png',
    crop: { left: 374, top: 200, width: 446, height: 595 },
    poly: (() => {
      const right = [[561, 205], [634, 213], [696, 250], [726, 312], [731, 380], [730, 440], [723, 500], [713, 545], [699, 590], [681, 633], [648, 674], [606, 700]]
        .map(([x, y]) => [x * k, y * k]);
      const bottom = [[620, 724], [561, 736], [502, 724]].map(([x, y]) => [x * k, y * k]);
      return outline(right, 561 * k, bottom);
    })(),
  },
];

for (const p of portraits) {
  const { left, top, width, height } = p.crop;
  const d = p.poly.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join(' ') + 'Z';
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="${left} ${top} ${width} ${height}" preserveAspectRatio="none"><path d="${d}" fill="#fff" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>`;
  // Round the polygon into a smooth silhouette, then give it an anti-aliased edge.
  const smooth = await sharp(Buffer.from(svg)).extractChannel(3).blur(5).threshold(158).blur(0.9).toBuffer();
  const mask = await sharp({ create: { width: W, height: H, channels: 3, background: '#fff' } }).joinChannel(smooth).png().toBuffer();
  const photo = await sharp(`references/${p.source}`)
    .extract(p.crop).resize(W, H, { fit: 'fill', kernel: 'lanczos3' })
    .modulate({ saturation: 0.72, brightness: 1.03 }).linear(1.1, -9).sharpen({ sigma: 0.8 }).ensureAlpha().toBuffer();
  const wash = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 226, g: 184, b: 128, alpha: 0.2 } } }).png().toBuffer();
  const graded = await sharp(photo).composite([{ input: wash, blend: 'multiply' }]).png().toBuffer();
  const masked = await sharp(graded).composite([{ input: mask, blend: 'dest-in' }]).png().toBuffer();
  const padded = await sharp(masked).extend({ top: PAD, bottom: PAD, left: PAD, right: PAD, background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer();
  const grown = await sharp(padded).extractChannel(3).blur(6).threshold(10).blur(0.8).toBuffer();
  const ink = await sharp({ create: { width: W + 2 * PAD, height: H + 2 * PAD, channels: 3, background: '#2d2a24' } }).joinChannel(grown).png().toBuffer();
  await sharp(ink).composite([{ input: padded }]).png({ compressionLevel: 9 }).toFile(`public/images/${p.output}`);
}

// Preview sheet to inspect edges against a neutral backdrop.
const [a, b] = await Promise.all(portraits.map((p) => sharp(`public/images/${p.output}`).toBuffer()));
await sharp({ create: { width: 640, height: 380, channels: 3, background: '#8aa6a1' } })
  .composite([{ input: a, left: 30, top: 18 }, { input: b, left: 340, top: 18 }]).png().toFile('artifacts/heads-preview.png');

// ---------- 2. Painted backdrops -> web-sized webp ----------
import { existsSync } from 'node:fs';
for (const name of ['day', 'street', 'office', 'bazaar', 'barracks', 'night', 'mountain', 'warehouse', 'dusk', 'kitchen', 'barber']) {
  // Keep an already-optimised backdrop if its large original is not around.
  if (!existsSync(`references/bg-${name}.png`)) { console.log(`skip ${name}: no original`); continue; }
  await sharp(`references/bg-${name}.png`).resize({ width: 1920 }).webp({ quality: 86 }).toFile(`public/images/bg-${name}.webp`);
}
for (const old of ['camp-day.webp', 'camp-night.webp', 'camp-room.webp']) await rm(`public/images/${old}`, { force: true });
console.log('assets ready');
