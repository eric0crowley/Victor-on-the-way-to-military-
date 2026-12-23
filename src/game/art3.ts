import { GROUND } from './levels';
import type { PropKind } from './story';
import { INK, TAU, ell, grad, hgrad, line, paint, poly, rrect, star } from './art';

type C = CanvasRenderingContext2D;

export interface PropOpts { s?: number; text?: string; head?: HTMLImageElement | null; open?: boolean }

/** Props for the story scenes. `y` is the ground line for standing props and the centre for floating ones. */
export function drawProp(c: C, k: PropKind, x: number, y: number, t: number, o: PropOpts = {}) {
  c.save();
  switch (k) {
    case 'envelope': {
      const s = o.s ?? 1; c.translate(x, y + Math.sin(t * 2.2) * 5); c.rotate(-0.12 + Math.sin(t * 1.6) * 0.03); c.scale(s, s);
      if (o.open) { rrect(c, -62, -88 - Math.min(1, t * 1.5) * 10, 124, 84, 4); paint(c, '#fffdf4', 2); for (let i = 0; i < 4; i++) line(c, [[-46, -74 + i * 14 - Math.min(1, t * 1.5) * 10], [i % 2 ? 30 : 46, -74 + i * 14 - Math.min(1, t * 1.5) * 10]], 2, '#b8b19b'); }
      rrect(c, -74, -46, 148, 94, 6); paint(c, grad(c, -46, 48, '#f6ebcc', '#e6d3a4'), 2.6);
      line(c, [[-70, 44], [-8, 2]], 1.6, 'rgba(120,90,40,.4)'); line(c, [[70, 44], [8, 2]], 1.6, 'rgba(120,90,40,.4)');
      if (o.open) { poly(c, [[-74, -46], [0, -96], [74, -46]]); paint(c, '#ecdcb0', 2.4); }
      else { poly(c, [[-74, -46], [0, 8], [74, -46]]); paint(c, '#eddcae', 2.4); ell(c, 0, 4, 14, 14); paint(c, '#c43a30', 2.2); star(c, 0, 4, 8, 0, '#f6c9c4'); }
      rrect(c, 46, -40, 22, 26, 2); paint(c, '#7aa6cf', 1.6);
      c.save(); c.translate(-30, 28); c.rotate(-0.1); c.font = '900 15px Vazirmatn, sans-serif'; c.textAlign = 'center'; c.lineWidth = 3; c.strokeStyle = '#c43a30'; c.strokeRect(-34, -14, 68, 22); c.fillStyle = '#c43a30'; c.fillText('اعزام', 0, 3); c.restore();
      break;
    }
    case 'bus': {
      c.translate(x, y + Math.sin(t * 19) * 1.3);
      for (let i = 0; i < 4; i++) { const px = -150 - ((t * 70 + i * 34) % 130); ell(c, px, -22 - i * 3, 9 + i * 3, 8 + i * 2); c.fillStyle = `rgba(235,235,235,${0.65 - i * 0.14})`; c.fill(); }
      for (const wx of [-86, 84]) { ell(c, wx, -21, 22, 22); paint(c, '#2c2c30', 2.6); ell(c, wx, -21, 10, 10); paint(c, '#c9ccd3', 1.8); for (let i = 0; i < 5; i++) { const a = t * 14 + (i * TAU) / 5; line(c, [[wx, -21], [wx + Math.cos(a) * 9, -21 + Math.sin(a) * 9]], 1.6, '#80838c'); } }
      rrect(c, -138, -122, 276, 96, 20); paint(c, grad(c, -122, -26, '#f1b64a', '#d98c24'), 2.8);
      rrect(c, -138, -64, 276, 14, 2); c.fillStyle = '#fff3d4'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
      for (let i = 0; i < 5; i++) {
        const wx = -120 + i * 50; rrect(c, wx, -108, 40, 36, 7); paint(c, grad(c, -108, -72, '#cfeaf0', '#8fc3cf'), 2.2);
        if (i === 2 && o.head && o.head.complete && o.head.naturalWidth) { c.save(); rrect(c, wx, -108, 40, 36, 7); c.clip(); c.drawImage(o.head, wx + 5, -112, 30, 39); c.restore(); rrect(c, wx, -108, 40, 36, 7); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); }
      }
      ell(c, 134, -46, 7, 9); paint(c, '#fff3b0', 2); rrect(c, 126, -34, 14, 8, 2); paint(c, '#7a7d86', 1.8);
      rrect(c, -122, -134, 200, 10, 3); paint(c, '#7a5232', 2); rrect(c, -100, -150, 54, 18, 6); paint(c, '#6f7f4a', 2); rrect(c, -34, -146, 44, 14, 5); paint(c, '#b4522a', 2);
      break;
    }
    case 'chair': {
      ell(c, x, y - 4, 46, 8); paint(c, '#5b5f68', 2.2); rrect(c, x - 7, y - 40, 14, 36, 3); paint(c, hgrad(c, x - 7, x + 7, '#a9aeb8', '#e5e8ee'), 2);
      rrect(c, x - 56, y - 140, 24, 102, 11); paint(c, grad(c, y - 140, y - 38, '#c4463a', '#8e2c25'), 2.6);
      rrect(c, x - 62, y - 172, 34, 36, 12); paint(c, '#a9332b', 2.4);
      rrect(c, x - 48, y - 42, 98, 24, 10); paint(c, grad(c, y - 42, y - 18, '#cf4d41', '#9a2f27'), 2.6);
      rrect(c, x - 24, y - 84, 76, 11, 5); paint(c, '#7a7d86', 2); line(c, [[x + 40, y - 36], [x + 76, y - 14]], 8, INK); line(c, [[x + 40, y - 36], [x + 76, y - 14]], 5, '#c9ccd3'); rrect(c, x + 66, y - 14, 28, 8, 3); paint(c, '#7a7d86', 2);
      break;
    }
    case 'cake': {
      for (const lx of [x - 78, x + 70]) { rrect(c, lx, y - 52, 8, 52, 2); paint(c, '#6e4b2d', 1.8); }
      rrect(c, x - 96, y - 62, 192, 12, 5); paint(c, grad(c, y - 62, y - 50, '#e8c58a', '#c79a52'), 2.4);
      rrect(c, x - 38, y - 92, 76, 30, 7); paint(c, grad(c, y - 92, y - 62, '#ffd2e0', '#f29cba'), 2.4); rrect(c, x - 26, y - 116, 52, 26, 7); paint(c, grad(c, y - 116, y - 90, '#fff0d0', '#f1cf94'), 2.4);
      for (let i = -1; i <= 1; i++) { rrect(c, x + i * 14 - 2, y - 134, 4, 20, 1.5); paint(c, '#7ab6e8', 1.4); const fl = Math.sin(t * 16 + i * 2) * 1.4; poly(c, [[x + i * 14, y - 150 + fl], [x + i * 14 - 4, y - 136], [x + i * 14 + 4, y - 136]]); paint(c, '#ffd23f', 1.4); }
      ell(c, x + 58, y - 78, 13, 12); paint(c, grad(c, y - 90, y - 66, '#e9edf0', '#b6bcc4'), 2); rrect(c, x + 50, y - 98, 16, 8, 3); paint(c, '#b6bcc4', 1.8); line(c, [[x + 70, y - 80], [x + 82, y - 90]], 4, INK); line(c, [[x + 70, y - 80], [x + 82, y - 90]], 2, '#e9edf0');
      for (let i = 0; i < 3; i++) { rrect(c, x - 82 + i * 16, y - 78, 10, 14, 2); paint(c, 'rgba(255,255,255,.7)', 1.6); rrect(c, x - 81 + i * 16, y - 72, 8, 7, 1); c.fillStyle = '#b3541f'; c.fill(); }
      break;
    }
    case 'banner': {
      const w = 340; for (const px of [x - w / 2, x + w / 2]) { rrect(c, px - 4, y - 176, 8, GROUND - (y - 176), 3); paint(c, '#7a5a3a', 2); ell(c, px, y - 180, 7, 7); paint(c, '#e8c55a', 1.8); }
      c.beginPath(); c.moveTo(x - w / 2, y - 160); c.quadraticCurveTo(x, y - 118 + Math.sin(t * 2) * 3, x + w / 2, y - 160); c.lineTo(x + w / 2, y - 120); c.quadraticCurveTo(x, y - 78 + Math.sin(t * 2) * 3, x - w / 2, y - 120); c.closePath(); paint(c, grad(c, y - 160, y - 90, '#d6453c', '#a8312a'), 2.8);
      c.save(); c.font = '900 19px Vazirmatn, sans-serif'; c.textAlign = 'center'; c.fillStyle = '#fff3cf'; c.lineWidth = 3; c.strokeStyle = 'rgba(80,20,15,.8)'; const ty2 = y - 112 + Math.sin(t * 2) * 1.5; c.strokeText(o.text ?? '', x, ty2); c.fillText(o.text ?? '', x, ty2); c.restore();
      for (let i = 0; i < 8; i++) { const q = (i + 0.5) / 8; const bx = x - w / 2 + q * w; const by = y - 160 + 4 * q * (1 - q) * 42; poly(c, [[bx - 9, by], [bx + 9, by], [bx, by + 16]]); paint(c, ['#ffd23f', '#6bd6ff', '#9dff8a', '#ff9de6'][i % 4], 1.4); }
      break;
    }
    case 'clippers': {
      c.translate(x + Math.sin(t * 3.1) * 40, y + Math.sin(t * 6) * 5); c.rotate(0.35 + Math.sin(t * 3.1) * 0.12);
      rrect(c, -22, -12, 44, 24, 7); paint(c, grad(c, -12, 12, '#4a6fa8', '#2f4a7c'), 2.4); rrect(c, -18, 12, 36, 7, 2); paint(c, '#d8dce2', 2);
      for (let i = 0; i < 9; i++) line(c, [[-16 + i * 4, 19], [-16 + i * 4, 24]], 1.6, INK);
      for (let i = 0; i < 3; i++) { c.beginPath(); c.arc(0, 4, 32 + i * 7 + (t * 30) % 7, Math.PI * 0.15, Math.PI * 0.85); c.lineWidth = 2; c.strokeStyle = `rgba(255,255,255,${0.7 - i * 0.2})`; c.stroke(); }
      break;
    }
    case 'mirror': {
      c.translate(x, y); ell(c, 0, 0, 66, 90); paint(c, grad(c, -90, 90, '#e8c55a', '#a8832a'), 3); ell(c, 0, 0, 56, 80); paint(c, grad(c, -80, 80, '#dff0f4', '#a9cfd8'), 2.2);
      if (o.head && o.head.complete && o.head.naturalWidth) { c.save(); ell(c, 0, 0, 56, 80); c.clip(); c.globalAlpha = 0.95; c.drawImage(o.head, -34, -46, 68, 88); c.restore(); }
      c.save(); ell(c, 0, 0, 56, 80); c.clip(); const sh = (t * 80) % 260 - 130; poly(c, [[sh - 14, -90], [sh + 6, -90], [sh + 46, 90], [sh + 26, 90]]); c.fillStyle = 'rgba(255,255,255,.28)'; c.fill(); c.restore();
      break;
    }
    case 'suitcase': {
      c.translate(x, y); rrect(c, -34, -42, 68, 42, 10); paint(c, grad(c, -42, 0, '#7e8e55', '#5d6b3a'), 2.6); line(c, [[-34, -22], [34, -22]], 3, '#3d4627'); rrect(c, -10, -52, 20, 12, 5); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); rrect(c, -14, -28, 28, 10, 3); paint(c, '#e8c55a', 1.6);
      break;
    }
    case 'uniform': {
      c.translate(x, y);
      line(c, [[0, -236], [0, -254]], 5, INK); c.beginPath(); c.arc(7, -254, 8, Math.PI, Math.PI * 1.85); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#8a6a42'; c.stroke();
      line(c, [[-58, -212], [0, -234], [58, -212]], 6, INK); line(c, [[-58, -212], [0, -234], [58, -212]], 3, '#8a6a42');
      const sleeve = (m: number) => { poly(c, [[m * 44, -212], [m * 88, -196], [m * 106, -50], [m * 74, -42], [m * 62, -148], [m * 46, -170]]); paint(c, grad(c, -212, -42, '#7d8a4e', '#566638'), 2.8); rrect(c, m > 0 ? 72 : -108, -58, 36, 18, 4); paint(c, '#4a5a30', 2); };
      sleeve(-1); sleeve(1);
      rrect(c, -48, -220, 96, 138, 12); paint(c, grad(c, -220, -82, '#8a9757', '#6b7a43'), 3);
      c.save(); rrect(c, -48, -220, 96, 138, 12); c.clip();
      for (const [px, py, r, col] of [[-30, -176, 22, '#4d4630'], [28, -152, 20, '#33442f'], [-8, -112, 24, '#2c2c26'], [34, -100, 17, '#6b563a'], [-34, -98, 16, '#98a266'], [4, -196, 14, '#98a266']] as const) { ell(c, px, py, r, r * 0.6, 0.3); c.fillStyle = col; c.fill(); }
      c.restore();
      rrect(c, -48, -220, 96, 138, 12); c.lineWidth = 3; c.strokeStyle = INK; c.stroke();
      poly(c, [[-24, -222], [0, -190], [24, -222], [38, -214], [0, -170], [-38, -214]]); paint(c, '#a8b574', 2.2);
      line(c, [[0, -186], [0, -84]], 2.2, 'rgba(30,30,20,.6)'); for (let i = 0; i < 4; i++) { ell(c, 0, -164 + i * 24, 2.6, 2.6); c.fillStyle = '#e0b24a'; c.fill(); }
      for (const px of [-40, 12]) { rrect(c, px, -152, 28, 28, 3); paint(c, 'rgba(60,72,36,.55)', 2); line(c, [[px + 3, -146], [px + 25, -146]], 1.6, 'rgba(0,0,0,.4)'); }
      c.save(); c.font = '900 11px monospace'; c.textAlign = 'center'; c.fillStyle = '#fff3d0'; c.strokeStyle = INK; c.lineWidth = 3; c.strokeText('XXL', 0, -202); c.fillText('XXL', 0, -202); c.restore();
      break;
    }
    case 'tray': {
      c.translate(x, y); ell(c, 0, 4, 44, 8); paint(c, '#c9ccd3', 2.2);
      for (let i = -1; i <= 1; i++) { rrect(c, i * 26 - 8, -20, 16, 22, 3); paint(c, 'rgba(255,255,255,.7)', 1.8); rrect(c, i * 26 - 6, -12, 12, 12, 2); c.fillStyle = '#b3541f'; c.fill(); for (const s of [-2, 2]) { c.beginPath(); c.moveTo(i * 26 + s, -24); c.quadraticCurveTo(i * 26 + s + 3 * Math.sin(t * 3 + i), -32, i * 26 + s, -38); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); } }
      break;
    }
    default: break;
  }
  c.restore();
}

const FLOORS: Record<string, [string, string]> = {
  pavement: ['#ddd0b8', '#b9aa8f'], tar: ['#5b5253', '#3d3637'], sand: ['#e3c78f', '#b98f5a'], road: ['#d9a577', '#a97650'], wood: ['#bd9160', '#8c6840'], barber: ['#d8cbb4', '#b4a58d'],
};
export function drawStageFloor(c: C, w: number, kind: string) {
  const f = FLOORS[kind]; if (!f) return;
  const g = c.createLinearGradient(0, GROUND, 0, 520); g.addColorStop(0, f[0]); g.addColorStop(1, f[1]);
  c.fillStyle = g; c.fillRect(-40, GROUND, w + 80, 110); c.fillStyle = 'rgba(255,255,255,.28)'; c.fillRect(-40, GROUND, w + 80, 6); c.fillStyle = 'rgba(45,42,36,.6)'; c.fillRect(-40, GROUND - 1, w + 80, 2.4);
}

/** Small speech-pop above a head: ! for shock, a laugh word for laughing. */
export function drawPop(c: C, kind: 'shock' | 'laugh', x: number, y: number, t: number) {
  c.save(); c.translate(x, y);
  if (kind === 'shock') {
    const k = 1 + Math.sin(t * 22) * 0.07; c.scale(k, k); rrect(c, -8, -26, 16, 34, 6); paint(c, '#e0453a', 2.4); ell(c, 0, 16, 5.4, 5.4); paint(c, '#e0453a', 2.4);
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.55; line(c, [[Math.cos(a) * 26, Math.sin(a) * 26 - 6], [Math.cos(a) * 36, Math.sin(a) * 36 - 6]], 3, INK); }
  } else {
    c.rotate(Math.sin(t * 8) * 0.18); c.font = '900 20px Vazirmatn, sans-serif'; c.textAlign = 'center'; c.lineWidth = 4; c.strokeStyle = INK; c.strokeText('ههه!', 0, 0); c.fillStyle = '#ffe27a'; c.fillText('ههه!', 0, 0);
  }
  c.restore();
}
