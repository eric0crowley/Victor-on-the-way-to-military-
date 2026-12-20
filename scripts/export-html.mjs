import { readFile, writeFile } from 'node:fs/promises';

// Turns the production build into ONE self-contained HTML file: every image, font and
// the game brief is embedded, so it runs offline from disk (double-click and play).
let html = await readFile('dist/index.html', 'utf8');

const images = [
  ...['day', 'street', 'office', 'bazaar', 'barracks', 'night', 'mountain', 'warehouse', 'dusk', 'training-yard'].map((n) => [`bg-${n}.webp`, 'image/webp']),
  ['characters/mother-illustrated-sprite.webp', 'image/webp'], ['characters/mother-walk-sheet.webp', 'image/webp'],
  ['characters/friend-two-illustrated-sprite.webp', 'image/webp'], ['characters/friend-two-walk-sheet.webp', 'image/webp'],
  ['characters/cook-walk-sheet.webp', 'image/webp'], ['characters/officer-walk-sheet.webp', 'image/webp'], ['characters/clerk-walk-sheet.webp', 'image/webp'],
  ['characters/cook-illustrated-sprite.webp', 'image/webp'],
  ['characters/officer-illustrated-sprite.webp', 'image/webp'], ['characters/clerk-illustrated-sprite.webp', 'image/webp'],
  ['characters/shopkeeper-illustrated-sprite.webp', 'image/webp'], ['characters/elder-illustrated-sprite.webp', 'image/webp'],
  ['characters/barber-illustrated-sprite.webp', 'image/webp'],
  ['characters/friend-one-illustrated-sprite.webp', 'image/webp'], ['characters/friend-one-walk-sheet.webp', 'image/webp'],
  ['characters/friend-three-illustrated-sprite.webp', 'image/webp'], ['characters/friend-three-walk-sheet.webp', 'image/webp'],
  ['characters/sergeant-illustrated-sprite.webp', 'image/webp'], ['characters/sergeant-walk-sheet.webp', 'image/webp'],
  ['characters/hero-civil-sheet.webp', 'image/webp'], ['characters/hero-army-sheet.webp', 'image/webp'],
  ['characters/cat-illustrated-sprite.webp', 'image/webp'],
  ['characters/goat-illustrated-sprite.webp', 'image/webp'],
  ['characters/rat-illustrated-sprite.webp', 'image/webp'],
  ['props/crate.webp', 'image/webp'], ['props/barrel.webp', 'image/webp'],
  ['props/mud.webp', 'image/webp'], ['props/spikes.webp', 'image/webp'],
  ['props/wire.webp', 'image/webp'], ['props/glass.webp', 'image/webp'],
  ['props/sandbag.webp', 'image/webp'], ['props/lamp.webp', 'image/webp'],
  ['props/palm.webp', 'image/webp'], ['props/soap.webp', 'image/webp'],
  ['props/oil.webp', 'image/webp'], ['props/tent.webp', 'image/webp'],
  ['props/boulder.webp', 'image/webp'],
  ['head-buzz.png', 'image/png'], ['head-smile.png', 'image/png'],
];
const small = [
  ['/fonts/vazirmatn-regular.ttf', 'font/ttf'], ['/fonts/vazirmatn-bold.ttf', 'font/ttf'], ['/fonts/vazirmatn-black.ttf', 'font/ttf'],
  ['/game-brief.txt', 'text/plain;charset=utf-8'], ['/favicon.svg', 'image/svg+xml'],
];

// Images are referenced as JS string literals: swap each literal for a lookup in one shared
// table so a picture is embedded exactly once even if the code mentions it several times.
const table = {};
for (const [name, mime] of images) {
  const path = `/images/${name}`;
  table[path] = `data:${mime};base64,${(await readFile(`public${path}`)).toString('base64')}`;
  html = html.split(`"${path}"`).join(`window.__A["${path}"]`);
}
if (/(?<!window\.__A\[")\/images\//.test(html)) throw new Error('An image path is still referenced in a form the exporter cannot embed.');

for (const [path, mime] of small) {
  const data = `data:${mime};base64,${(await readFile(`public${path}`)).toString('base64')}`;
  for (const source of [`.${path}`, path]) html = html.split(source).join(data);
}

const fontLicense = await readFile('public/fonts/OFL.txt', 'utf8');
html = html.replace('<head>', `<head><script>window.__A=${JSON.stringify(table)}</script>`);
html = html.replace('</head>', `<script type="text/plain" id="font-license">${fontLicense}</script></head>`);

// A downloaded copy can hand out a copy of itself without a server or a network request.
html = html.replace('</body>', `<script>
document.addEventListener('click', function(event) {
  const link = event.target.closest('a.download-link');
  if (!link) return;
  event.preventDefault();
  const file = new Blob(['<!doctype html>' + document.documentElement.outerHTML], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(file);
  const download = document.createElement('a');
  download.href = url; download.download = 'sarbaz-sefr.html'; download.click();
  setTimeout(function() { URL.revokeObjectURL(url); }, 1000);
});
</script></body>`);

await Promise.all([writeFile('public/sarbaz-sefr.html', html), writeFile('dist/sarbaz-sefr.html', html)]);
console.log(`Offline game exported: ${(Buffer.byteLength(html) / 1024 / 1024).toFixed(2)} MB, all images and fonts embedded once.`);
