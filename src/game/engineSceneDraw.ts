import { GROUND, persian, type Backdrop, type GroundStyle, type Level } from './levels';
import { hash, INK } from './art';
import { drawRooftops } from './art2';

export const BASE: Record<Backdrop, string> = {
  street: '#f1d9a8', office: '#d7dcc3', bazaar: '#cfae7e', rooftops: '#2a2352', day: '#bfe0e8', barracks: '#e6dcc0', mountain: '#c3dde6', warehouse: '#cfc6a8', dusk: '#f0a77d', night: '#1d2b4a',
  kitchen: '#dbe7cd', barber: '#e8d8bd', training: '#ddb68f',
};

export const GP: Record<GroundStyle, { a: string; b: string; lip: string; dark: string; spec: string }> = {
  sand: { a: '#e3c78f', b: '#b98f5a', lip: '#f4dfae', dark: '#9a7347', spec: '#caa56c' },
  wood: { a: '#bd9160', b: '#8c6840', lip: '#d9b886', dark: '#5e4328', spec: '#caa16b' },
  concrete: { a: '#bdb8ac', b: '#8f8b80', lip: '#d8d4c7', dark: '#6a665d', spec: '#a39f94' },
  night: { a: '#4c586b', b: '#2f394a', lip: '#7f8da3', dark: '#232b38', spec: '#5f6c82' },
  rock: { a: '#c19c70', b: '#8f6e4b', lip: '#deba8a', dark: '#6e5238', spec: '#a98558' },
  road: { a: '#d9a577', b: '#a97650', lip: '#f0c99c', dark: '#7e5436', spec: '#c08d62' },
  pavement: { a: '#ddd0b8', b: '#b9aa8f', lip: '#f1e8d3', dark: '#8d806a', spec: '#c8bba1' },
  lino: { a: '#cfd8c4', b: '#aab59d', lip: '#e8eedc', dark: '#7d8a73', spec: '#bcc7ad' },
  stone: { a: '#d0b78f', b: '#a38760', lip: '#e6d1ab', dark: '#7a6444', spec: '#bba17a' },
  tar: { a: '#5b5253', b: '#3d3637', lip: '#85787a', dark: '#2a2526', spec: '#6c6263' },
  painted: { a: '#e6e0cc', b: '#b9b39b', lip: '#efe9d6', dark: '#4a4339', spec: '#cfc8ae' },
};

export interface SceneEnv {
  c: CanvasRenderingContext2D;
  width: number;
  camera: number;
  time: number;
  images: Map<string, HTMLImageElement>;
  fireflySprite: HTMLCanvasElement | null;
}

export function drawSceneBackground(env: SceneEnv, level: Level) {
  const { c, width, camera, time, images } = env;
  c.fillStyle = BASE[level.backdrop]; c.fillRect(-40, -40, width + 80, 560);
  if (level.backdrop === 'rooftops') drawRooftops(c, width, camera, time);
  else {
    const background = images.get(level.backdrop);
    if (background?.complete && background.naturalWidth) {
      const bgWidth = background.naturalWidth / background.naturalHeight * 480;
      if (level.mode === 'boss' && bgWidth < width + 8) {
        const sc = Math.max(1, width / bgWidth); c.drawImage(background, (width - bgWidth * sc) / 2, 480 - 480 * sc, bgWidth * sc, 480 * sc);
      } else {
        const scroll = camera * 0.22; const first = Math.floor(scroll / bgWidth);
        for (let k = first; k * bgWidth - scroll < width + 40; k++) { c.save(); c.translate(k * bgWidth - scroll + (k % 2 ? bgWidth : 0), 0); c.scale(k % 2 ? -1 : 1, 1); c.drawImage(background, 0, 0, bgWidth + 1, 480); c.restore(); }
      }
    }
  }
  if (level.tint) { c.fillStyle = level.tint; c.fillRect(-40, -40, width + 80, 560); }
}

export function drawSceneGround(env: SceneEnv, level: Level, menu: boolean) {
  const { c, width, camera: cam } = env;
  const gp = GP[level.ground]; const W = width + 60;
  if (level.ground === 'painted') {
    c.fillStyle = 'rgba(45,42,36,.55)'; c.fillRect(-30, GROUND - 1, W, 2.4); return;
  }
  const g = c.createLinearGradient(0, GROUND, 0, 520); g.addColorStop(0, gp.a); g.addColorStop(1, gp.b);
  c.fillStyle = g; c.fillRect(-30, GROUND, W, 110);
  if (level.ground === 'wood') {
    for (let row = 0; row < 3; row++) {
      const y = GROUND + 7 + row * 20; c.fillStyle = row % 2 ? 'rgba(80,50,25,.10)' : 'rgba(255,230,180,.10)'; c.fillRect(-30, y, W, 20);
      c.fillStyle = gp.dark; c.globalAlpha = 0.55; c.fillRect(-30, y + 19, W, 1.6); c.globalAlpha = 1;
      for (let i = Math.floor(cam / 130) - 1; i < (cam + width) / 130 + 1; i++) { const x = i * 130 + hash(i + row * 7) * 60 - cam; c.fillStyle = 'rgba(60,38,18,.55)'; c.fillRect(x, y, 1.8, 20); }
    }
  } else if (level.ground === 'concrete') {
    c.fillStyle = '#f0c52f'; c.fillRect(-30, GROUND + 9, W, 6);
    for (let i = Math.floor(cam / 36) - 1; i < (cam + width) / 36 + 1; i++) { const x = i * 36 - cam; c.fillStyle = 'rgba(40,35,20,.65)'; c.beginPath(); c.moveTo(x, GROUND + 15); c.lineTo(x + 10, GROUND + 9); c.lineTo(x + 20, GROUND + 9); c.lineTo(x + 10, GROUND + 15); c.fill(); }
    c.fillStyle = gp.dark; c.globalAlpha = 0.45; for (let i = Math.floor(cam / 170) - 1; i < (cam + width) / 170 + 1; i++) c.fillRect(i * 170 - cam, GROUND + 17, 1.8, 50); c.globalAlpha = 1;
  } else if (['pavement', 'lino', 'stone'].includes(level.ground)) {
    const step = level.ground === 'lino' ? 120 : level.ground === 'stone' ? 70 : 96;
    c.strokeStyle = gp.dark; c.globalAlpha = 0.4; c.lineWidth = 1.6;
    for (let i = Math.floor(cam / step) - 1; i < (cam + width) / step + 1; i++) { const x = i * step - cam; c.beginPath(); c.moveTo(x, GROUND + 8); c.lineTo(x, 520); c.stroke(); }
    if (level.ground === 'stone') { c.beginPath(); c.moveTo(-30, GROUND + 34); c.lineTo(W, GROUND + 34); c.stroke(); }
    c.globalAlpha = 1;
    for (let i = Math.floor(cam / 53) - 1; i < (cam + width) / 53 + 1; i++) { const h1 = hash(i * 1.7), h2 = hash(i * 3.3); c.fillStyle = gp.spec; c.globalAlpha = 0.45; c.beginPath(); c.ellipse(i * 53 + h1 * 30 - cam, GROUND + 16 + h2 * 40, 3 + h1 * 5, 1.6, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; }
  } else {
    for (let i = Math.floor(cam / 31) - 1; i < (cam + width) / 31 + 1; i++) {
      const h1 = hash(i * 1.7), h2 = hash(i * 3.3), h3 = hash(i * 5.1);
      const x = i * 31 + h1 * 20 - cam, y = GROUND + 14 + h2 * 42;
      c.fillStyle = h3 > 0.5 ? gp.spec : gp.dark; c.globalAlpha = h3 > 0.5 ? 0.55 : 0.3; c.beginPath(); c.ellipse(x, y, 2.4 + h3 * 6, 1.4 + h3 * 2.2, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
      if (level.ground === 'rock' && h1 > 0.82) { c.beginPath(); c.ellipse(x, y, 9, 5, 0, 0, Math.PI * 2); c.fillStyle = gp.spec; c.fill(); c.lineWidth = 1.8; c.strokeStyle = 'rgba(45,42,36,.7)'; c.stroke(); }
    }
    if (level.ground === 'road') { c.fillStyle = 'rgba(255,240,205,.75)'; for (let i = Math.floor(cam / 120) - 1; i < (cam + width) / 120 + 1; i++) c.fillRect(i * 120 - cam, GROUND + 36, 64, 4); }
  }
  c.fillStyle = gp.lip; c.fillRect(-30, GROUND, W, 7);
  c.fillStyle = 'rgba(45,42,36,.6)'; c.fillRect(-30, GROUND - 1, W, 2.4);
  c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-30, GROUND + 7, W, 3);
  if (!menu) for (const gap of level.gaps) {
    const x = gap.x - cam; if (x > width + 20 || x + gap.w < -20) continue;
    const pit = c.createLinearGradient(0, GROUND, 0, 520); pit.addColorStop(0, '#3c2e22'); pit.addColorStop(1, '#0d0907');
    c.fillStyle = pit; c.fillRect(x, GROUND - 1, gap.w, 110);
    c.fillStyle = gp.lip; c.beginPath(); c.moveTo(x - 6, GROUND); c.quadraticCurveTo(x + 3, GROUND + 14, x + 1, GROUND + 22); c.lineTo(x - 8, GROUND + 22); c.fill();
    c.beginPath(); c.moveTo(x + gap.w + 6, GROUND); c.quadraticCurveTo(x + gap.w - 3, GROUND + 14, x + gap.w - 1, GROUND + 22); c.lineTo(x + gap.w + 8, GROUND + 22); c.fill();
    c.lineWidth = 2.4; c.strokeStyle = INK; c.beginPath(); c.moveTo(x, GROUND); c.lineTo(x + 1, GROUND + 22); c.moveTo(x + gap.w, GROUND); c.lineTo(x + gap.w - 1, GROUND + 22); c.stroke();
  }
}

export function drawSceneAmbient(env: SceneEnv, level: Level, front: boolean) {
  const { c, width, time: t, fireflySprite } = env;
  const w = width + 60;
  const n = level.ambient === 'sand' ? (front ? 80 : 0) : front ? 0 : level.ambient === 'fireflies' ? 22 : level.ambient === 'leaves' ? 14 : level.ambient === 'petals' ? 16 : level.ambient === 'stars' ? 0 : 24;
  for (let i = 0; i < n; i++) {
    const sp = 0.4 + hash(i * 7.7);
    if (level.ambient === 'sand') {
      const gust = 0.5 + 0.5 * Math.sin(t * 0.8); const x = ((hash(i * 3.1) * w - t * (180 + sp * 240) * (0.6 + gust)) % w + w) % w - 30; const y = 40 + hash(i * 5.3) * 400;
      c.strokeStyle = `rgba(250,225,170,${0.18 + gust * 0.3})`; c.lineWidth = 1.2 + sp; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 + sp * 30, y + 2); c.stroke();
    } else if (level.ambient === 'fireflies') {
      const x = (hash(i * 3.1) * w + Math.sin(t * 0.6 + i) * 30) % w - 30, y = 190 + hash(i * 5.3) * 210 + Math.cos(t * 0.8 + i * 2) * 14; const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2 + i * 1.7));
      if (fireflySprite) { c.globalAlpha = a; c.drawImage(fireflySprite, x - 9, y - 9, 18, 18); c.globalAlpha = 1; }
      else { c.fillStyle = `rgba(255,243,150,${a})`; c.beginPath(); c.arc(x, y, 4.5, 0, Math.PI * 2); c.fill(); }
    } else if (level.ambient === 'leaves' || level.ambient === 'petals') {
      const x = ((hash(i * 3.1) * w - t * (30 + sp * 30)) % w + w) % w - 30, y = (hash(i * 5.3) * 380 + t * (14 + sp * 16)) % 420;
      c.save(); c.translate(x, y); c.rotate(t * sp + i); c.fillStyle = level.ambient === 'petals' ? (i % 2 ? '#f6b4c4' : '#ffe0a8') : i % 2 ? '#b97d3f' : '#8aa04e'; c.beginPath(); c.ellipse(0, 0, 5, 2.4, 0, 0, Math.PI * 2); c.fill(); c.restore();
    } else {
      const x = ((hash(i * 3.1) * w + t * 8 * sp) % w) - 30, y = 70 + hash(i * 5.3) * 340 + Math.sin(t * sp + i) * 10;
      c.fillStyle = level.ambient === 'steam' ? 'rgba(255,255,255,.35)' : 'rgba(255,250,225,.4)'; c.beginPath(); c.arc(x, y, 1.2 + sp * 1.6, 0, Math.PI * 2); c.fill();
    }
  }
  if (front && level.ambient === 'sand') { const gust = 0.5 + 0.5 * Math.sin(t * 0.8); c.fillStyle = `rgba(226,170,90,${0.10 + gust * 0.14})`; c.fillRect(-40, -40, width + 80, 560); }
}

/** Soft diagonal light shafts drifting across outdoor and indoor stages. */
export function drawSceneRays(env: SceneEnv, level: Level) {
  if (level.backdrop === 'night' || level.backdrop === 'rooftops') return;
  const { c, width, camera, time } = env;
  const indoor = ['office', 'bazaar', 'barracks', 'warehouse', 'kitchen'].includes(level.backdrop);
  c.save(); c.globalCompositeOperation = 'lighter';
  for (let k = 0; k < 3; k++) {
    const x0 = ((k * 470 + time * 7 - camera * 0.12) % (width + 500)) - 220;
    const g = c.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, `rgba(255,234,180,${indoor ? 0.13 : 0.09})`); g.addColorStop(1, 'rgba(255,234,180,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(x0, -20); c.lineTo(x0 + 80, -20); c.lineTo(x0 + 360, GROUND); c.lineTo(x0 + 190, GROUND); c.closePath(); c.fill();
  }
  c.restore();
}

export function drawSceneFog(env: SceneEnv, level: Level) {
  if (!['mountain', 'dusk', 'night', 'street', 'day'].includes(level.backdrop)) return;
  const { c, width, time } = env;
  const night = level.backdrop === 'night';
  for (let k = 0; k < 2; k++) {
    const y = 318 + k * 40; const a = (0.07 + 0.04 * Math.sin(time * 0.25 + k * 2)) * (night ? 1.4 : 1);
    const g = c.createLinearGradient(0, y, 0, y + 90); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, night ? `rgba(130,150,210,${a})` : `rgba(255,242,222,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g; c.fillRect(-40, y, width + 80, 90);
  }
}

/** Parallax foreground grass silhouettes moving faster than the ground plane. */
export function drawSceneForeground(env: SceneEnv, level: Level) {
  const style = level.ground; if (!['sand', 'rock', 'road', 'pavement', 'night'].includes(style)) return;
  const { c, width, camera, time } = env;
  const cam = camera * 1.38; const step = 54;
  const col = style === 'night' ? '#18202e' : style === 'pavement' ? '#4a6838' : style === 'rock' ? '#65522f' : '#52602e';
  c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = 3.2;
  for (let i = Math.floor(cam / step) - 1; i < (cam + width) / step + 1; i++) {
    const h1 = hash(i * 2.1), h2 = hash(i * 4.7); const x = i * step + h1 * 30 - cam; const hh = 15 + h2 * 22;
    for (let b = -1; b <= 1; b++) {
      const sway = Math.sin(time * 1.8 + i + b) * 2.4;
      c.beginPath(); c.moveTo(x + b * 5, 484); c.quadraticCurveTo(x + b * 5 + sway * 0.5, 484 - hh * 0.6, x + b * 9 + sway, 484 - hh * (0.8 + b * 0.1)); c.stroke();
    }
  }
}

export function drawSceneGate(env: SceneEnv, level: Level, collected: number, total: number, playerX: number) {
  const { c, width, camera, time } = env;
  const x = level.width - 150 - camera;
  if (x > width + 200 || x < -250) return;
  const open = collected >= total;
  const post = (px: number) => { c.beginPath(); c.rect(px, GROUND - 124, 22, 124); c.fillStyle = '#d9c8a2'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(px + 12, GROUND - 120, 8, 116); };
  post(x - 4); post(x + 120);
  c.beginPath(); c.moveTo(x - 14, GROUND - 120); c.lineTo(x + 152, GROUND - 120); c.lineTo(x + 152, GROUND - 156); c.quadraticCurveTo(x + 69, GROUND - 176, x - 14, GROUND - 156); c.closePath(); c.fillStyle = '#566e45'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke();
  c.fillStyle = '#fff4cf'; c.font = '900 17px Vazirmatn, sans-serif'; c.textAlign = 'center'; c.fillText(level.exitLabel || 'خروج', x + 69, GROUND - 130);
  c.beginPath(); c.arc(x + 138, GROUND - 139, 5, 0, Math.PI * 2); c.fillStyle = open ? '#59d17a' : '#e0453a'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
  c.save(); c.translate(x + 18, GROUND - 52); c.rotate(open ? -1.15 : 0); c.fillStyle = '#fff'; c.fillRect(0, -5, 104, 10);
  for (let k = 0; k < 5; k++) { c.fillStyle = '#d6372f'; c.fillRect(k * 21 + 4, -5, 10, 10); }
  c.lineWidth = 2.2; c.strokeStyle = INK; c.strokeRect(0, -5, 104, 10); c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fillStyle = '#7a7d86'; c.fill(); c.stroke(); c.restore();
  if (playerX > level.width - 250 && level.mode !== 'escape') {
    const bob = Math.sin(time * 6) * 2;
    if (open) {
      c.beginPath(); c.rect(x + 54, GROUND - 205 + bob, 32, 30); c.fillStyle = '#dff9e6'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#1f5e34'; c.font = '900 19px monospace'; c.fillText('E', x + 70, GROUND - 184 + bob);
    } else {
      const remaining = total - collected;
      const label = `${persian(remaining)} باقی`;
      c.font = '800 13px Vazirmatn, sans-serif';
      const bw = Math.max(58, c.measureText(label).width + 18);
      c.beginPath(); c.rect(x + 69 - bw / 2, GROUND - 206 + bob, bw, 28); c.fillStyle = '#ffe5df'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
      c.fillStyle = '#9c2c20'; c.fillText(label, x + 69, GROUND - 187 + bob);
    }
  }
}

export function drawSceneExitBeacon(env: SceneEnv, level: Level, collected: number, total: number) {
  if (['boss', 'escape'].includes(level.mode) || collected < total) return;
  const { c, width, camera, time } = env;
  const gateScreenX = level.width - 80 - camera;
  if (gateScreenX <= width - 10) return;
  const pulse = Math.sin(time * 5.5) * 3;
  const label = level.exitLabel || 'خروج';
  c.save();
  c.font = '800 12px Vazirmatn, sans-serif';
  const w = Math.max(74, Math.ceil(c.measureText(label).width) + 34);
  const right = width - 14 + pulse * 0.5;
  const left = right - w;
  const y = 225;
  c.fillStyle = 'rgba(20, 32, 22, 0.88)';
  c.strokeStyle = '#7be29c';
  c.lineWidth = 2.2;
  c.beginPath(); c.roundRect(left, y - 16, w, 32, 99); c.fill(); c.stroke();
  c.fillStyle = '#e7ffed';
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText(label, left + (w - 14) / 2, y + 1);
  const ax = right - 12;
  c.beginPath(); c.moveTo(ax - 5, y - 5); c.lineTo(ax + 1, y); c.lineTo(ax - 5, y + 5);
  c.strokeStyle = '#7be29c'; c.lineWidth = 2.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
  c.restore();
}

export function drawSceneSpeech(c: CanvasRenderingContext2D, width: number, x: number, y: number, text: string) {
  if (width < 800) return;
  c.font = '800 15px Vazirmatn, sans-serif'; const w = c.measureText(text).width + 32;
  c.beginPath(); c.rect(x - w / 2, y, w, 36); c.fillStyle = '#fff8e2'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
  c.beginPath(); c.moveTo(x - 7, y + 35); c.lineTo(x, y + 47); c.lineTo(x + 8, y + 35); c.fillStyle = '#fff8e2'; c.fill(); c.stroke(); c.fillStyle = '#fff8e2'; c.fillRect(x - 6, y + 33, 13, 4);
  c.fillStyle = '#4b4332'; c.textAlign = 'center'; c.fillText(text, x, y + 24);
}
