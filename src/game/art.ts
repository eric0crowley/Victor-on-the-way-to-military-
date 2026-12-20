import { GROUND, type CollectibleKind, type Decor, type Platform, type Zone } from './levels';

type C = CanvasRenderingContext2D;
export const INK = '#2d2a24';
export const TAU = Math.PI * 2;
export const hash = (n: number) => { const s = Math.sin(n * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); };

/* ---------- tiny vector toolkit ---------- */
export function rrect(c: C, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
  c.beginPath(); c.moveTo(x + k, y); c.arcTo(x + w, y, x + w, y + h, k); c.arcTo(x + w, y + h, x, y + h, k); c.arcTo(x, y + h, x, y, k); c.arcTo(x, y, x + w, y, k); c.closePath();
}
export function poly(c: C, pts: number[][]) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); }
export function ell(c: C, x: number, y: number, rx: number, ry: number, rot = 0) { c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); }
export function paint(c: C, fill: string | CanvasGradient, lw = 2.2) { c.fillStyle = fill; c.fill(); if (lw) { c.lineWidth = lw; c.strokeStyle = INK; c.lineJoin = 'round'; c.lineCap = 'round'; c.stroke(); } }
export function grad(c: C, y0: number, y1: number, a: string, b: string) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
export function hgrad(c: C, x0: number, x1: number, a: string, b: string) { const g = c.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g; }
export function line(c: C, pts: number[][], w: number, color: string) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.lineWidth = w; c.strokeStyle = color; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(); }
export function limb(c: C, pts: number[][], w: number, color: string) {
  const ww = w * 0.78;
  const trace = () => {
    c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
    if (pts.length === 2) c.lineTo(pts[1][0], pts[1][1]);
    else if (pts.length === 3) c.quadraticCurveTo(pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    else { for (let i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2); const l = pts[pts.length - 1]; c.lineTo(l[0], l[1]); }
  };
  c.lineCap = 'round'; c.lineJoin = 'round';
  trace(); c.lineWidth = ww + 4.4; c.strokeStyle = INK; c.stroke();
  trace(); c.lineWidth = ww; c.strokeStyle = color; c.stroke();
}
export function star(c: C, x: number, y: number, r: number, rot: number, color = '#ffd84d') {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot + (i * Math.PI) / 5 - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath(); paint(c, color, 1.6);
}
export function ik(hx: number, hy: number, fx: number, fy: number, l1: number, l2: number, dir: number) {
  let dx = fx - hx, dy = fy - hy; let d = Math.hypot(dx, dy) || 0.001; const m = l1 + l2 - 0.05;
  if (d > m) { dx *= m / d; dy *= m / d; d = m; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d); const h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  const mx = hx + (dx * a) / d, my = hy + (dy * a) / d;
  return { kx: mx + (-dy / d) * h * dir, ky: my + (dx / d) * h * dir, fx: hx + dx, fy: hy + dy };
}
export function boot(c: C, x: number, y: number, color = '#3a362f') {
  ell(c, x + 3, y - 6.5, 12.5, 7.6); paint(c, grad(c, y - 14, y + 1, '#6a645a', color), 2.3);
  line(c, [[x - 8, y - 0.6], [x + 14, y - 0.6]], 3.4, '#f4efe2');
  ell(c, x + 8, y - 9.5, 3.8, 1.8); c.fillStyle = 'rgba(255,255,255,.45)'; c.fill();
}
export function skinHand(c: C, x: number, y: number, tone: string, r = 4.6) {
  const fillHand = (cx: number, cy: number, rx: number, ry: number, rot = 0) => {
    ell(c, cx, cy, rx, ry, rot);
    const g = c.createRadialGradient(cx - rx * 0.35, cy - ry * 0.42, 0.5, cx, cy, Math.max(rx, ry) * 1.3);
    g.addColorStop(0, '#ffffff44'); g.addColorStop(0.44, tone); g.addColorStop(1, '#4b29251f');
    c.fillStyle = g; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
  };
  fillHand(x, y, r * 1.2, r * 1.08);
  fillHand(x + r * 0.78, y - r * 0.5, r * 0.55, r * 0.42, -0.45);
  line(c, [[x - r * 0.45, y - r * 0.1], [x + r * 0.1, y + r * 0.55]], 0.9, 'rgba(75,41,37,.42)');
  line(c, [[x - r * 0.05, y - r * 0.5], [x + r * 0.4, y + r * 0.35]], 0.9, 'rgba(75,41,37,.34)');
}
export function pieEye(c: C, x: number, y: number, rx: number, ry: number, look = 1) {
  ell(c, x, y, rx, ry); paint(c, '#fffdf4', 1.9);
  const px = x + look * 1.1, py = y + 0.9, pr = rx * 0.8, pq = ry * 0.82;
  ell(c, px, py, pr, pq); c.fillStyle = INK; c.fill();
  c.save(); ell(c, px, py, pr, pq); c.clip(); c.fillStyle = '#fffdf4'; c.beginPath(); c.moveTo(px, py); c.lineTo(px + pr * 1.1, py - pq * 1.4); c.lineTo(px + pr * 0.05, py - pq * 1.4); c.closePath(); c.fill(); c.restore();
}
/** Tailored cloth silhouette: broad shoulders, a shaped waist, and restrained fabric highlights. */
export function tunicPath(c: C, x: number, y: number, w: number, h: number) {
  const shoulder = w * 0.43;
  c.beginPath();
  c.moveTo(x - shoulder, y + 2);
  c.quadraticCurveTo(x - w * 0.36, y, x - w * 0.28, y + h * 0.12);
  c.lineTo(x - w * 0.21, y + h * 0.72);
  c.quadraticCurveTo(x - w * 0.2, y + h * 0.9, x - w * 0.31, y + h * 0.94);
  c.quadraticCurveTo(x, y + h * 1.04, x + w * 0.31, y + h * 0.94);
  c.quadraticCurveTo(x + w * 0.2, y + h * 0.9, x + w * 0.21, y + h * 0.72);
  c.lineTo(x + w * 0.28, y + h * 0.12);
  c.quadraticCurveTo(x + w * 0.36, y, x + shoulder, y + 2);
  c.quadraticCurveTo(x, y - h * 0.04, x - shoulder, y + 2);
  c.closePath();
}

export function tunic(c: C, x: number, y: number, w: number, h: number, top: string, bottom: string, seam = true) {
  tunicPath(c, x, y, w, h);
  const g = c.createLinearGradient(x - w * 0.42, y, x + w * 0.42, y + h);
  g.addColorStop(0, top); g.addColorStop(0.48, top); g.addColorStop(1, bottom);
  c.fillStyle = g; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.lineJoin = 'round'; c.stroke();
  c.save(); c.globalAlpha = 0.16;
  c.beginPath(); c.moveTo(x - w * 0.28, y + h * 0.12); c.quadraticCurveTo(x - w * 0.08, y + h * 0.18, x - w * 0.11, y + h * 0.53); c.lineTo(x - w * 0.2, y + h * 0.82); c.strokeStyle = '#fff'; c.lineWidth = Math.max(2, w * 0.09); c.stroke();
  c.restore();
  if (seam) { line(c, [[x, y + h * 0.25], [x, y + h * 0.84]], 1.25, 'rgba(30,30,24,.32)'); }
  c.save(); c.globalAlpha = 0.2; c.lineWidth = 1.35; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - w * 0.29, y + h * 0.2); c.quadraticCurveTo(x - w * 0.13, y + h * 0.27, x - w * 0.15, y + h * 0.43); c.strokeStyle = '#fff7de'; c.stroke();
  c.beginPath(); c.moveTo(x + w * 0.28, y + h * 0.3); c.quadraticCurveTo(x + w * 0.1, y + h * 0.4, x + w * 0.18, y + h * 0.55); c.strokeStyle = '#fff7de'; c.stroke();
  c.beginPath(); c.moveTo(x - w * 0.2, y + h * 0.79); c.quadraticCurveTo(x, y + h * 0.73, x + w * 0.2, y + h * 0.79); c.strokeStyle = '#292820'; c.globalAlpha = 0.18; c.stroke();
  c.restore();
  // Keep a reusable garment path for callers that clip patterned fabric afterward.
  tunicPath(c, x, y, w, h);
}

export function skin(c: C, x: number, y: number, rx: number, ry: number, base: string) {
  ell(c, x, y, rx, ry); const g = c.createRadialGradient(x - rx * 0.3, y - ry * 0.4, 2, x, y, Math.max(rx, ry) * 1.1); g.addColorStop(0, '#ffffff22'); g.addColorStop(1, '#00000018');
  c.fillStyle = base; c.fill(); c.fillStyle = g; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
}

export const CAMO: [number, number, number, number, number, string][] = [
  [-12, -32, 9, 5, 0.5, '#4d4630'], [9, -35, 8, 5, -0.4, '#33442f'], [-3, -22, 9, 5, 0.2, '#2c2c26'], [13, -18, 7, 4, 0.7, '#6b563a'],
  [-14, -11, 7, 4, -0.6, '#98a266'], [3, -41, 7, 4, 0.3, '#98a266'], [-8, -3, 8, 4, 0, '#33442f'], [11, -5, 7, 4, 0.4, '#4d4630'], [0, -29, 5, 3, 0, '#98a266'],
];
/* ---------- supporting cast ---------- */
export interface PersonPose { facing: number; walk: number; moving: number; t: number; stunned: boolean; alert: boolean; raise?: number; sprite?: HTMLImageElement | null; walkSprite?: HTMLImageElement | null; spriteFacing?: 1 | -1 }

import { SPRITE_FACING } from './characterManifest';

export { SPRITE_FACING };

/** Draws a baseline-anchored character sprite or frame from a horizontal strip. */
export function drawPaintedCharacter(c: C, image: HTMLImageElement | null | undefined, x: number, feet: number, height: number, facing: number, spriteFacing: 1 | -1 = 1, t = 0, walkFrame?: 0 | 1, frameCount = 2): boolean {
  if (!image?.complete || !image.naturalWidth || !image.naturalHeight) return false;
  const frameWidth = walkFrame === undefined ? image.naturalWidth : image.naturalWidth / frameCount;
  const w = height * frameWidth / image.naturalHeight;
  c.save(); c.translate(x, feet + Math.sin(t * 2.2) * 0.65); c.scale((facing < 0 ? -1 : 1) * spriteFacing, 1);
  if (walkFrame === undefined) c.drawImage(image, -w / 2, -height, w, height);
  else c.drawImage(image, walkFrame * frameWidth, 0, frameWidth, image.naturalHeight, -w / 2, -height, w, height);
  c.restore();
  return true;
}
const PEOPLE = {
  sergeant: { skin: '#d9a07a', coat: '#5d6f3d', coat2: '#4a5b30', pants: '#46552f', scale: 1.08 },
  cook: { skin: '#e2ae86', coat: '#f3eee0', coat2: '#d8d2bb', pants: '#6a6a70', scale: 1.05 },
  officer: { skin: '#d6a47d', coat: '#b3a77d', coat2: '#9a8f69', pants: '#6a6a54', scale: 1.04 },
} as const;
const PERSON_PROPORTIONS = {
  sergeant: { torso: 42, headX: 19.5, headY: 21 },
  cook: { torso: 44, headX: 21, headY: 22 },
  officer: { torso: 38, headX: 19, headY: 20 },
} as const;

export function drawPerson(c: C, kind: 'sergeant' | 'cook' | 'officer', x: number, feet: number, p: PersonPose, extraScale = 1) {
  const st = PEOPLE[kind]; const proportions = PERSON_PROPORTIONS[kind];
  const walking = p.moving > 0.15; const painted = walking && p.walkSprite ? p.walkSprite : p.sprite;
  const frame = ((Math.floor(p.walk / Math.PI) % 2) + 2) % 2 as 0 | 1;
  const sf = p.spriteFacing ?? SPRITE_FACING[kind] ?? 1;
  if (!p.stunned && drawPaintedCharacter(c, painted, x, feet, 138 * st.scale * extraScale, p.facing, sf, p.t, painted === p.walkSprite ? frame : undefined)) return;
  c.save(); c.translate(x, feet); c.scale(st.scale * extraScale, st.scale * extraScale);
  const f = p.facing < 0 ? -1 : 1; const m = p.stunned ? 0 : p.moving; const ph = p.walk;
  const hipY = p.stunned ? -22 : -33 - Math.abs(Math.sin(ph)) * 2 * m;
  c.save(); c.scale(f, 1);
  const foot = (side: number): [number, number] => {
    if (p.stunned) return [side * 11, 0];
    const q = ph + (side > 0 ? 0 : Math.PI);
    return [side * 7 + Math.sin(q) * 11 * m, -Math.max(0, Math.cos(q)) * 7 * m];
  };
  const leg = (side: number) => {
    const [fx, fy] = foot(side); const k = ik(side * 7, hipY, fx, fy, 16.5, 16.5, -1);
    limb(c, [[side * 7, hipY], [k.kx, k.ky], [k.fx, k.fy]], 12.5, side > 0 ? st.pants : st.coat2);
    boot(c, k.fx, k.fy, '#2b2823');
  };
  const arm = (side: number, near: boolean) => {
    const sx = side * 19, sy = hipY - 37; let hx = sx + side * 2 + Math.sin(ph + (near ? 0 : Math.PI)) * 7 * m, hy = sy + 25;
    if (near && kind === 'officer') { hx = 15; hy = hipY - 20; }
    if (near && kind === 'cook') { hx = 24; hy = hipY - 33 + Math.sin(p.t * 6) * 3; }
    if (p.stunned) { hx = sx + side * 4; hy = sy + 26; }
    if (near && p.raise) { hx = 6 + (1 - p.raise) * 16; hy = hipY - 44 - p.raise * 70; }
    const e = ik(sx, sy, hx, hy, 14, 14, 1);
    limb(c, [[sx, sy], [e.kx, e.ky], [e.fx, e.fy]], 10.5, near ? st.coat : st.coat2);
    if (kind === 'sergeant' && near) for (let i = 0; i < 3; i++) { const mx = (sx + e.kx) / 2 + 1; const my = (sy + e.ky) / 2 - 3 + i * 3.4; line(c, [[mx - 4, my + 1.4], [mx, my - 1.2], [mx + 4, my + 1.4]], 1.5, '#e8c55a'); }
    skinHand(c, e.fx, e.fy, st.skin, 5);
    return e;
  };
  leg(-1); arm(-1, false);
  const tw = proportions.torso, ty = hipY - 43;
  tunic(c, 0, ty, tw, 47, st.coat, st.coat2);
  if (kind === 'cook') {
    rrect(c, -14, ty + 14, 28, 33, 7); paint(c, '#fffdf5', 2); rrect(c, -7, ty + 29, 14, 9, 2); paint(c, '#ece6d2', 1.6);
    line(c, [[-14, ty + 20], [-22, ty + 14]], 2, INK); line(c, [[14, ty + 20], [22, ty + 14]], 2, INK);
    for (const bx of [-5, 5]) { ell(c, bx, ty + 5, 2.4, 2.4); paint(c, '#d33f35', 1.4); }
  } else {
    rrect(c, -tw / 2 - 1, hipY - 3, tw + 2, 7, 2.5); paint(c, '#3c3023', 2); rrect(c, -5, hipY - 3, 10, 7, 1.5); paint(c, '#dcae45', 1.6);
    poly(c, [[-9, ty + 1], [0, ty + 12], [9, ty + 1]]); paint(c, kind === 'officer' ? '#f2ead0' : '#6d7f49', 1.8);
    for (const px of [-15, 4]) { rrect(c, px, ty + 18, 11, 11, 2); paint(c, 'rgba(0,0,0,.14)', 1.6); }
    if (kind === 'sergeant') { for (let i = 0; i < 3; i++) line(c, [[-14, ty + 13 + i * 3.4], [-9, ty + 10 + i * 3.4], [-4, ty + 13 + i * 3.4]], 1.6, '#e8c55a'); }
    if (kind === 'officer') { poly(c, [[-2, ty + 12], [2, ty + 12], [3.5, ty + 30], [0, ty + 34], [-3.5, ty + 30]]); paint(c, '#9c2f33', 1.6); }
  }
  leg(1);
  const near = arm(1, true);
  if (kind === 'cook') { line(c, [[near.fx, near.fy], [near.fx + 12, near.fy - 28]], 4.6, INK); line(c, [[near.fx, near.fy], [near.fx + 12, near.fy - 28]], 2.6, '#a8a8aa'); ell(c, near.fx + 14, near.fy - 32, 8, 6, -0.6); paint(c, '#c5c6cb', 2); }
  if (kind === 'officer') { c.save(); c.translate(near.fx + 6, near.fy - 4); c.rotate(-0.12); rrect(c, -12, -17, 24, 31, 3); paint(c, '#c28a4f', 2); rrect(c, -9, -13, 18, 24, 1.5); paint(c, '#fffaf0', 1.4); for (let i = 0; i < 4; i++) line(c, [[-6, -8 + i * 5], [6, -8 + i * 5]], 1.2, '#9c9a8c'); rrect(c, -4, -19, 8, 5, 1.4); paint(c, '#7b7f86', 1.4); c.restore(); }
  // head
  const hy = hipY - 62 + (p.stunned ? 2 : 0); const tilt = p.stunned ? 0.35 * Math.sin(p.t * 4) : Math.sin(ph * 2) * 0.03 * m;
  c.save(); c.translate(2, hy); c.rotate(tilt);
  ell(c, -17, 2, 4.2, 6); paint(c, st.skin, 2);
  skin(c, 0, 0, proportions.headX, proportions.headY, st.skin);
  ell(c, 12, 7, 5.4, 3.6); c.fillStyle = 'rgba(224,80,70,.28)'; c.fill();
  // eyes look toward the hero side
  const look = p.alert ? 1.8 : 1;
  for (const ex of [3, 15]) {
    if (p.stunned) { c.beginPath(); for (let a = 0; a < 15; a += 0.4) c.lineTo(ex + Math.cos(a + p.t * 8) * (a * 0.32), -2 + Math.sin(a + p.t * 8) * (a * 0.32)); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
    else { pieEye(c, ex, -2, 4.8, 5.6, look); }
  }
  const brow = p.alert && !p.stunned ? 3.6 : 0.6;
  line(c, [[-1, -9 - brow * 0.4], [7, -7.5 + brow * 0.4]], 3.2, INK); line(c, [[11, -7.5 + brow * 0.4], [20, -9.5 - brow * 0.4]], 3.2, INK);
  ell(c, 22, 5, 3.9, 3.6); paint(c, st.skin === '#e2ae86' ? '#dd9a77' : '#cc8765', 1.8);
  if (p.stunned) { ell(c, 12, 14, 3.2, 3.8); c.fillStyle = '#6a2c28'; c.fill(); }
  // mustaches and hats
  if (kind === 'sergeant') {
    c.beginPath(); c.moveTo(6, 9); c.bezierCurveTo(8, 6, 20, 6, 24, 9); c.bezierCurveTo(30, 6, 32, 11, 28, 14); c.bezierCurveTo(22, 11, 14, 14, 6, 12); c.closePath(); paint(c, '#2b2622', 1.8);
    ell(c, 29, 18, 3, 3); paint(c, '#c9ccd2', 1.5); line(c, [[26, 17], [14, 28], [4, 30]], 1.2, '#999');
    c.beginPath(); c.arc(1, -15, 21, Math.PI * 1.02, Math.PI * 1.98); c.lineTo(22, -14); c.closePath(); paint(c, '#566a38', 2.2);
    rrect(c, -20, -17, 42, 6, 3); paint(c, '#34452a', 2); rrect(c, 12, -14, 20, 5, 2.5); paint(c, '#262a1c', 2);
    ell(c, 3, -22, 4.2, 4.2); paint(c, '#e8c55a', 1.6);
  } else if (kind === 'cook') {
    c.beginPath(); c.moveTo(6, 10); c.bezierCurveTo(8, 6, 22, 6, 24, 10); c.bezierCurveTo(20, 16, 10, 16, 6, 12); c.closePath(); paint(c, '#5a3f2b', 1.8);
    rrect(c, -16, -23, 32, 8, 3); paint(c, '#f6f1e3', 2);
    for (const [bx, by, r] of [[-12, -33, 9], [0, -39, 11], [12, -33, 9]]) { ell(c, bx, by, r, r); paint(c, '#fffdf5', 2); }
    rrect(c, -15, -34, 30, 14, 3); c.fillStyle = '#fffdf5'; c.fill();
  } else {
    c.beginPath(); c.moveTo(9, 9); c.bezierCurveTo(14, 7, 22, 7, 25, 9); c.bezierCurveTo(22, 12, 14, 12, 9, 10); c.closePath(); paint(c, '#2f2924', 1.6);
    for (const gx of [3, 15]) { pieEye(c, gx, -2, 3.7, 4.2, look); ell(c, gx, -2, 6.2, 6.5); c.lineWidth = 1.8; c.strokeStyle = '#2b2a26'; c.stroke(); }
    line(c, [[9, -2], [9.5, -2]], 1.8, '#2b2a26');
    ell(c, 2, -17, 22, 9, -0.12); paint(c, '#8c2f35', 2.2); ell(c, 7, -23, 3.5, 3.5); paint(c, '#8c2f35', 1.8); ell(c, -9, -17, 3.4, 3.4); paint(c, '#e8c55a', 1.4);
  }
  c.restore();
  c.restore();
  if (p.stunned) for (let i = 0; i < 3; i++) { const a = p.t * 6 + (i * TAU) / 3; star(c, Math.cos(a) * 24, hipY - 96 + Math.sin(a) * 6, 6, a); }
  else if (p.alert) { const bob = Math.sin(p.t * 9) * 2; rrect(c, -3.5, -176 + bob, 7, 17, 3.4); paint(c, '#e0453a', 2); ell(c, 0, -150 + bob, 3.8, 3.8); paint(c, '#e0453a', 2); }
  c.restore();
}

/* ---------- animals ---------- */
export function drawCat(c: C, x: number, feet: number, facing: number, walk: number, stunned: boolean, t: number, sprite?: HTMLImageElement | null) {
  if (sprite?.complete && sprite.naturalWidth > 0 && sprite.naturalHeight > 0) {
    const h = 56;
    const w = h * sprite.naturalWidth / sprite.naturalHeight;
    const bob = stunned ? 0 : Math.abs(Math.sin(walk * 0.8)) * 2.2;
    const tilt = stunned ? -0.18 : Math.sin(walk * 0.8) * 0.04;
    c.save();
    c.translate(x, feet - bob);
    c.scale(facing < 0 ? -1 : 1, 1);
    c.rotate(tilt);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(sprite, -w / 2, -h, w, h);
    c.restore();
    if (stunned) for (let i = 0; i < 2; i++) { const a = t * 6 + i * Math.PI; star(c, x + Math.cos(a) * 16, feet - 60 + Math.sin(a) * 4, 5, a); }
    return;
  }
  c.save(); c.translate(x, feet); c.scale(facing < 0 ? -1 : 1, 1);
  const lg = (lx: number, off: number, col: string) => { const s = stunned ? 0 : Math.sin(walk + off) * 6; line(c, [[lx, -15], [lx + s, -3]], 5.5, INK); line(c, [[lx, -15], [lx + s, -3]], 3.4, col); ell(c, lx + s + 1.5, -2.2, 3.8, 2.4); paint(c, col, 1.6); };
  lg(-13, Math.PI, '#b87636'); lg(14, Math.PI, '#b87636');
  const sw = stunned ? 0 : Math.sin(t * 5 + walk * 0.3) * 8;
  c.beginPath(); c.moveTo(-18, -26); c.bezierCurveTo(-34, -32, -36 + sw * 0.3, -50, -26 + sw, -58); line(c, [[-18, -26], [-30, -33], [-33 + sw * 0.5, -48], [-26 + sw, -58]], 7, INK); line(c, [[-18, -26], [-30, -33], [-33 + sw * 0.5, -48], [-26 + sw, -58]], 4.4, '#d1883f');
  ell(c, 0, -26, 22, 12.5, -0.02); paint(c, hgrad(c, -22, 22, '#cf8740', '#e8a85a'), 2.2);
  for (const sx of [-10, -2, 7]) { c.beginPath(); c.moveTo(sx, -37); c.quadraticCurveTo(sx + 2, -30, sx - 1, -24); c.lineWidth = 2.4; c.strokeStyle = '#8a5326'; c.stroke(); }
  ell(c, 5, -17, 12, 6); c.fillStyle = '#f6e3bf'; c.fill();
  lg(-7, 0, '#d1883f'); lg(8, 0, '#d1883f');
  poly(c, [[16, -41], [20, -53], [27, -43]]); paint(c, '#cf8740', 2); poly(c, [[19, -43], [21, -49], [24, -43]]); c.fillStyle = '#f2a0a0'; c.fill();
  poly(c, [[28, -43], [34, -52], [38, -40]]); paint(c, '#cf8740', 2);
  ell(c, 27, -33, 13, 11.5); paint(c, '#e8a85a', 2.2);
  ell(c, 33, -29, 7, 5); c.fillStyle = '#f6e3bf'; c.fill();
  for (const ex of [24, 33]) { if (stunned) { line(c, [[ex - 2.6, -38], [ex + 2.6, -33]], 1.6, INK); line(c, [[ex + 2.6, -38], [ex - 2.6, -33]], 1.6, INK); } else { ell(c, ex, -35, 3.2, 3.8); paint(c, '#9bd35d', 1.5); ell(c, ex + 0.6, -35, 1, 3); c.fillStyle = INK; c.fill(); } }
  poly(c, [[37, -31], [41, -31], [39, -28]]); paint(c, '#e87a8a', 1.2);
  for (const w of [-1, 1]) { line(c, [[38, -28], [47, -29 + w * 3]], 1, INK); line(c, [[37, -28], [46, -26 + w * 2]], 1, INK); }
  c.restore();
  if (stunned) for (let i = 0; i < 2; i++) { const a = t * 6 + i * Math.PI; star(c, x + Math.cos(a) * 16, feet - 62 + Math.sin(a) * 4, 5, a); }
}

export type { PropSprites } from './characterManifest';
import type { PropSprites } from './characterManifest';

export function drawGoat(c: C, x: number, feet: number, facing: number, walk: number, stunned: boolean, t: number, sprite?: HTMLImageElement | null) {
  if (sprite?.complete && sprite.naturalWidth > 0 && sprite.naturalHeight > 0) {
    const h = 80;
    const w = h * sprite.naturalWidth / sprite.naturalHeight;
    const bob = stunned ? 0 : Math.abs(Math.sin(walk * 0.7)) * 3.0;
    const tilt = stunned ? -0.16 : Math.sin(walk * 0.7) * 0.045;
    c.save();
    c.translate(x, feet - bob);
    c.scale(facing < 0 ? -1 : 1, 1);
    c.rotate(tilt);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(sprite, -w / 2, -h, w, h);
    c.restore();
    if (stunned) for (let i = 0; i < 2; i++) { const a = t * 6 + i * Math.PI; star(c, x + Math.cos(a) * 18, feet - 84 + Math.sin(a) * 4, 5, a); }
    return;
  }
  c.save(); c.translate(x, feet); c.scale(facing < 0 ? -1 : 1, 1);
  const lg = (lx: number, off: number, col: string) => { const s = stunned ? 0 : Math.sin(walk + off) * 7; line(c, [[lx, -28], [lx + s, -3]], 6, INK); line(c, [[lx, -28], [lx + s, -3]], 3.8, col); rrect(c, lx + s - 3.5, -5, 8, 5, 2); paint(c, '#2e2923', 1.4); };
  lg(-19, Math.PI, '#d4cbb4'); lg(17, Math.PI, '#d4cbb4');
  poly(c, [[-26, -50], [-34, -62], [-30, -44]]); paint(c, '#efe8d6', 2);
  ell(c, 0, -42, 29, 16, -0.04); paint(c, grad(c, -58, -26, '#f5efdd', '#d8cfb6'), 2.2);
  for (let i = 0; i < 5; i++) line(c, [[-16 + i * 9, -50 + (i % 2) * 6], [-13 + i * 9, -44 + (i % 2) * 6]], 1.4, 'rgba(120,105,80,.4)');
  lg(-9, 0, '#efe8d6'); lg(9, 0, '#efe8d6');
  poly(c, [[17, -50], [32, -68], [38, -64], [29, -42]]); paint(c, '#efe8d6', 2);
  c.save(); c.translate(34, -62); c.rotate(0.15); ell(c, 0, 0, 13, 8.5); paint(c, '#f5efdd', 2.2); ell(c, 10, 2, 5, 4.6); paint(c, '#e4d9c2', 1.6); c.restore();
  for (const hx of [27, 35]) { c.beginPath(); c.moveTo(hx, -66); c.bezierCurveTo(hx - 6, -78, hx - 14, -76, hx - 16, -68); line(c, [[hx, -66], [hx - 4, -76], [hx - 12, -76], [hx - 16, -68]], 5, INK); line(c, [[hx, -66], [hx - 4, -76], [hx - 12, -76], [hx - 16, -68]], 2.8, '#c8b27c'); }
  poly(c, [[28, -64], [20, -61], [26, -58]]); paint(c, '#d8cfb6', 1.6);
  if (stunned) { line(c, [[37, -68], [42, -63]], 1.6, INK); line(c, [[42, -68], [37, -63]], 1.6, INK); } else { ell(c, 39, -65.5, 3, 3); paint(c, '#f1d667', 1.4); rrect(c, 38.5, -67.2, 1.6, 3.8, 0.6); c.fillStyle = INK; c.fill(); }
  poly(c, [[43, -58], [47, -50], [40, -54]]); paint(c, '#efe8d6', 1.6);
  c.restore();
  if (stunned) for (let i = 0; i < 2; i++) { const a = t * 6 + i * Math.PI; star(c, x + Math.cos(a) * 18, feet - 88 + Math.sin(a) * 4, 5, a); }
}

export function drawRat(c: C, x: number, feet: number, facing: number, walk: number, stunned: boolean, t: number, sprite?: HTMLImageElement | null) {
  if (sprite?.complete && sprite.naturalWidth > 0 && sprite.naturalHeight > 0) {
    const h = 34;
    const w = h * sprite.naturalWidth / sprite.naturalHeight;
    const bob = stunned ? 0 : Math.abs(Math.sin(walk * 0.9)) * 1.8;
    const tilt = stunned ? -0.22 : Math.sin(walk * 0.9) * 0.045;
    c.save();
    c.translate(x, feet - bob);
    c.scale(facing < 0 ? -1 : 1, 1);
    c.rotate(tilt);
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(sprite, -w / 2, -h, w, h);
    c.restore();
    if (stunned) star(c, x + Math.cos(t * 6) * 11, feet - 38, 4.5, t * 6);
    return;
  }
  c.save(); c.translate(x, feet); c.scale(facing < 0 ? -1 : 1, 1);
  const sw = Math.sin(t * 7 + walk) * 5;
  line(c, [[-11, -9], [-22, -4 + sw * 0.3], [-30, -10 + sw]], 4.4, INK); line(c, [[-11, -9], [-22, -4 + sw * 0.3], [-30, -10 + sw]], 2, '#e7a3a8');
  for (const [lx, o] of [[-6, 0], [7, Math.PI]] as const) { const s = stunned ? 0 : Math.sin(walk + o) * 4; line(c, [[lx, -6], [lx + s, -1]], 4.4, INK); line(c, [[lx, -6], [lx + s, -1]], 2.4, '#7b7d85'); }
  ell(c, 0, -11, 13, 8); paint(c, hgrad(c, -13, 13, '#8f919a', '#b4b6bd'), 2);
  poly(c, [[10, -17], [26, -10], [11, -5]]); paint(c, '#a9abb3', 2); ell(c, 8, -18.5, 5.4, 6); paint(c, '#d98a94', 1.8); ell(c, 8, -18, 2.8, 3.6); c.fillStyle = '#f2b5bb'; c.fill();
  ell(c, 26, -10, 2.2, 2.2); paint(c, '#e87a8a', 1.2);
  if (stunned) { line(c, [[16, -14], [20, -10]], 1.4, INK); line(c, [[20, -14], [16, -10]], 1.4, INK); } else { ell(c, 18, -12.5, 1.9, 2.1); c.fillStyle = INK; c.fill(); }
  line(c, [[24, -9], [31, -12]], 0.9, INK); line(c, [[24, -9], [31, -7]], 0.9, INK);
  c.restore();
  if (stunned) star(c, x + Math.cos(t * 6) * 10, feet - 34, 4.5, t * 6);
}

/* ---------- collectibles ---------- */
export function drawItem(c: C, kind: CollectibleKind | 'sugar', x: number, y: number, t: number, i: number) {
  c.save(); c.translate(x, y);
  const halo = c.createRadialGradient(0, 0, 2, 0, 0, 34); halo.addColorStop(0, 'rgba(255,244,176,.65)'); halo.addColorStop(1, 'rgba(255,244,176,0)');
  c.fillStyle = halo; c.beginPath(); c.arc(0, 0, 34, 0, TAU); c.fill();
  const spin = Math.sin(t * 2.2 + i) * 0.1; c.rotate(kind === 'sugar' ? 0 : spin);
  switch (kind) {
    case 'tea': {
      ell(c, 0, 16, 16, 4.4); paint(c, '#f6e7c6', 1.8);
      c.beginPath(); c.moveTo(-9.5, -12); c.bezierCurveTo(-7, -4, -5.8, 0, -6.4, 4); c.bezierCurveTo(-7, 9, -8.6, 12, -8.6, 14.5); c.lineTo(8.6, 14.5); c.bezierCurveTo(8.6, 12, 7, 9, 6.4, 4); c.bezierCurveTo(5.8, 0, 7, -4, 9.5, -12); c.closePath();
      c.fillStyle = 'rgba(255,255,255,.6)'; c.fill(); c.save(); c.clip(); c.fillStyle = grad(c, -7, 15, '#c8651f', '#7a2f12'); c.fillRect(-12, -7, 24, 24); c.restore();
      c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); line(c, [[-9.5, -12], [9.5, -12]], 2.6, '#e8b94c'); line(c, [[-5, -6], [-4.6, 8]], 1.6, 'rgba(255,255,255,.7)');
      rrect(c, 11, 11, 7, 5.5, 1.4); paint(c, '#fff', 1.4);
      c.globalAlpha = 0.75; for (const s of [-3, 3]) { c.beginPath(); c.moveTo(s, -16); c.bezierCurveTo(s + 4 * Math.sin(t * 3), -22, s - 4, -26, s + 3 * Math.cos(t * 3 + i), -32); c.lineWidth = 2.6; c.strokeStyle = '#fff'; c.stroke(); } c.globalAlpha = 1; break;
    }
    case 'paper': {
      c.rotate(-0.1); poly(c, [[-12, -18], [6, -18], [13, -11], [13, 17], [-12, 17]]); paint(c, '#fff6dc', 2); poly(c, [[6, -18], [6, -11], [13, -11]]); paint(c, '#e6d6a8', 1.6);
      for (let k = 0; k < 4; k++) line(c, [[-8, -8 + k * 5], [k % 2 ? 5 : 8, -8 + k * 5]], 1.5, '#a9a086');
      ell(c, 3, 10, 5.6, 5.6); paint(c, 'rgba(214,63,50,.85)', 1.4); star(c, 3, 10, 3.2, 0, '#ffe3df'); break;
    }
    case 'blanket': {
      rrect(c, -19, -3, 38, 14, 5); paint(c, '#80915f', 2); rrect(c, -15, -15, 30, 13, 5); paint(c, '#b4735a', 2);
      for (const sx of [-10, 0, 10]) { line(c, [[sx, -1], [sx, 9]], 2, '#e8dcaa'); line(c, [[sx + 1, -14], [sx + 1, -4]], 2, '#f0d9b0'); } line(c, [[-17, 4], [17, 4]], 1.6, 'rgba(255,255,255,.25)'); break;
    }
    case 'boot': {
      c.beginPath(); c.moveTo(-9, -19); c.lineTo(4, -19); c.lineTo(5, -3); c.bezierCurveTo(13, -3, 17, 0, 17, 6); c.lineTo(17, 11); c.lineTo(-10, 11); c.closePath(); paint(c, grad(c, -19, 11, '#58534a', '#2f2c27'), 2.2);
      rrect(c, -11, 8, 29, 5, 2); paint(c, '#16140f', 1.6); for (let k = 0; k < 3; k++) line(c, [[-5, -13 + k * 5], [2, -13 + k * 5]], 1.6, '#e9e0c0'); line(c, [[-7, -17], [-7, 0]], 1.4, 'rgba(255,255,255,.3)'); break;
    }
    case 'canteen': {
      ell(c, 0, 3, 14, 16); paint(c, grad(c, -13, 19, '#93a566', '#637342'), 2.2); ell(c, 0, 3, 10, 12); c.fillStyle = 'rgba(255,255,255,.08)'; c.fill();
      rrect(c, -5, -18, 10, 7, 2); paint(c, '#434a35', 1.8); ell(c, 0, -21, 4.6, 3.6); paint(c, '#c4c8cc', 1.6);
      c.beginPath(); c.arc(0, -2, 17, Math.PI * 1.08, Math.PI * 1.92); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); c.lineWidth = 1.5; c.strokeStyle = '#8a6b44'; c.stroke(); break;
    }
    case 'key': {
      c.rotate(0.45 + spin); line(c, [[0, -2], [0, 19]], 8, INK); line(c, [[0, -2], [0, 19]], 4.4, '#f3c548');
      for (const [ky, kw] of [[12, 7], [18, 9]] as const) { rrect(c, 1, ky - 2, kw, 4, 1); paint(c, '#f3c548', 1.4); }
      ell(c, 0, -10, 9, 9); paint(c, '#f3c548', 2.2); ell(c, 0, -10, 4.2, 4.2); c.fillStyle = '#7a5c1d'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); line(c, [[-5, -14], [-2, -16]], 1.6, '#fff4bd'); break;
    }
    case 'hat': {
      ell(c, 0, 3, 18, 12); paint(c, '#707f48', 2.2); for (const [bx, by, rr, col] of [[-8, 0, 4.4, '#4d4630'], [6, -2, 4, '#33442f'], [1, 8, 3.8, '#98a266']] as const) { ell(c, bx, by, rr, rr * 0.7); c.fillStyle = col; c.fill(); }
      c.beginPath(); c.ellipse(0, 3, 18, 12, 0, Math.PI, 0); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
      ell(c, 8, 12, 14, 4.4); paint(c, '#33392a', 1.8); rrect(c, -18, 9, 36, 4, 2); paint(c, '#505e35', 1.6); ell(c, -1, -3, 4, 4); paint(c, '#e8c55a', 1.5); break;
    }
    case 'sock': {
      c.beginPath(); c.moveTo(-8, -18); c.lineTo(6, -18); c.lineTo(6, 1); c.bezierCurveTo(6, 6, 16, 7, 16, 14); c.bezierCurveTo(16, 21, 9, 22, 3, 20); c.bezierCurveTo(-6, 17, -9, 10, -8, 1); c.closePath(); c.fillStyle = '#fffdf6'; c.fill();
      c.save(); c.clip(); c.fillStyle = '#d6453c'; c.fillRect(-12, -18, 24, 4); c.fillRect(-12, -10, 24, 3); c.fillStyle = '#4a91cf'; c.fillRect(-12, 12, 28, 10); c.restore(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke(); break;
    }
    case 'sugar': {
      rrect(c, -13, -2, 13, 13, 2.5); paint(c, '#fffdf8', 1.8); rrect(c, -1, -9, 13, 13, 2.5); paint(c, '#f3f1ea', 1.8); line(c, [[2, -6], [9, -6]], 1.2, 'rgba(160,160,150,.6)'); line(c, [[-10, 1], [-4, 1]], 1.2, 'rgba(160,160,150,.6)');
      const tw = 0.5 + 0.5 * Math.sin(t * 5 + i * 2); star(c, 11, -14, 2.4 + tw * 2.4, t, '#fff6bb'); break;
    }
  }
  c.restore();
}

/* ---------- solid pieces ---------- */
export function drawPlatform(c: C, p: Platform, x: number, y: number, t: number, props?: PropSprites) {
  const { w, h } = p;
  if (p.kind === 'sandbag') {
    const sbImg = props?.sandbag;
    if (sbImg?.complete && sbImg.naturalWidth > 0) {
      c.save();
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      const tileW = Math.max(70, h * (sbImg.naturalWidth / sbImg.naturalHeight));
      const tiles = Math.max(1, Math.round(w / tileW));
      const tw = w / tiles;
      for (let i = 0; i < tiles; i++) c.drawImage(sbImg, x + i * tw - 2, y - 2, tw + 4, h + 4);
      c.restore();
      return;
    }
    for (let row = 0; row < Math.ceil(h / 18); row++) for (let col = -1; col < Math.ceil(w / 36) + 1; col++) {
      const bx = x + col * 36 + (row % 2 ? 18 : 0), by = y + row * 18; if (bx + 36 < x - 1 || bx > x + w + 1) continue;
      c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); rrect(c, bx + 1, by + 1, 34, 19, 9); paint(c, hgrad(c, bx, bx + 36, '#d8c595', '#b9a273'), 2); line(c, [[bx + 10, by + 10], [bx + 26, by + 10]], 1.3, 'rgba(110,90,50,.55)'); c.restore();
    }
  } else if (p.kind === 'crate') {
    const crateImg = props?.crate;
    if (crateImg?.complete && crateImg.naturalWidth > 0) {
      c.save();
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      const tiles = Math.max(1, Math.round(w / Math.max(24, h)));
      const tw = w / tiles;
      for (let i = 0; i < tiles; i++) c.drawImage(crateImg, x + i * tw - 1, y - 1, tw + 2, h + 2);
      c.restore();
      return;
    }
    rrect(c, x, y, w, h, 5); paint(c, grad(c, y, y + h, '#cf9d5c', '#a67a42'), 2.6);
    c.save(); rrect(c, x, y, w, h, 5); c.clip();
    for (let py = y + 17; py < y + h - 3; py += 17) line(c, [[x, py], [x + w, py]], 1.8, 'rgba(70,45,20,.5)');
    line(c, [[x + 6, y + h - 6], [x + w - 6, y + 6]], 6, 'rgba(90,60,28,.55)'); line(c, [[x + 6, y + 6], [x + w - 6, y + h - 6]], 0.001, 'rgba(0,0,0,0)');
    c.fillStyle = 'rgba(255,240,200,.35)'; c.fillRect(x, y, w, 5); c.restore();
    rrect(c, x + 5, y + 5, w - 10, h - 10, 3); c.lineWidth = 3; c.strokeStyle = 'rgba(80,52,24,.8)'; c.stroke();
    for (const [nx, ny] of [[x + 5, y + 5], [x + w - 5, y + 5], [x + 5, y + h - 5], [x + w - 5, y + h - 5]]) { ell(c, nx, ny, 2.4, 2.4); c.fillStyle = '#e8d3a2'; c.fill(); }
  } else if (p.kind === 'moving') {
    const spin = t * 5;
    for (const wx of [x + 22, x + w - 22]) { ell(c, wx, y + h + 6, 8, 8); paint(c, '#4b4a46', 2); for (let k = 0; k < 4; k++) { const a = spin + (k * Math.PI) / 2; line(c, [[wx, y + h + 6], [wx + Math.cos(a) * 6.5, y + h + 6 + Math.sin(a) * 6.5]], 1.5, '#cfcfc8'); } }
    rrect(c, x, y, w, h + 2, 7); paint(c, grad(c, y, y + h, '#c9975a', '#9c6f3c'), 2.4); rrect(c, x + 2, y + 2, w - 4, 5, 3); c.fillStyle = 'rgba(255,240,200,.45)'; c.fill();
    for (let bx = x + 20; bx < x + w - 6; bx += 28) line(c, [[bx, y + 3], [bx, y + h - 2]], 1.5, 'rgba(70,45,20,.45)');
    c.fillStyle = 'rgba(255,255,255,.0)';
  } else if (p.kind === 'table') {
    const slab = Math.min(h, 14); const floor = y + h >= GROUND - 2;
    if (floor) { rrect(c, x + 4, y + slab - 2, w - 8, h - slab + 2, 5); paint(c, grad(c, y, y + h, '#a9754a', '#7e5230'), 2.4); line(c, [[x + w / 2, y + slab + 3], [x + w / 2, y + h - 4]], 1.8, 'rgba(50,30,15,.6)'); for (const kx of [x + w / 2 - 8, x + w / 2 + 8]) { ell(c, kx, y + slab + 14, 2, 2); c.fillStyle = '#e6c670'; c.fill(); } }
    else { for (const lx of [x + 8, x + w - 12]) { rrect(c, lx, y + slab, 4, 10, 1.5); paint(c, '#6c4a2d', 1.6); } }
    rrect(c, x, y, w, slab, 5); paint(c, grad(c, y, y + slab, '#e0b676', '#be8d52'), 2.4); line(c, [[x + 6, y + 3.5], [x + w - 6, y + 3.5]], 2, 'rgba(255,255,255,.4)');
  } else if (p.kind === 'bunk') {
    for (const px of [x + 3, x + w - 9]) { rrect(c, px, y, 6, h, 2); paint(c, '#566846', 1.8); }
    rrect(c, x + 3, y + 12, w - 6, 5, 2); paint(c, '#455337', 1.6);
    rrect(c, x, y - 1, w, 14, 6); paint(c, grad(c, y, y + 13, '#9fb0c2', '#7c8ea2'), 2.4);
    ell(c, x + 20, y + 1, 15, 7); paint(c, '#f6f1e4', 1.8); rrect(c, x + 44, y + 1, Math.max(20, w - 56), 10, 4); paint(c, '#c7b88b', 1.6); for (let k = x + 55; k < x + w - 20; k += 22) line(c, [[k, y + 3], [k, y + 9]], 1.5, 'rgba(90,70,40,.6)');
  } else {
    poly(c, [[x, y + h], [x + 2, y + h * 0.42], [x + w * 0.12, y + 7], [x + w * 0.3, y], [x + w * 0.58, y + 4], [x + w * 0.82, y + 1], [x + w * 0.96, y + h * 0.28], [x + w, y + h * 0.5], [x + w, y + h]]);
    paint(c, grad(c, y, y + h, '#bfa07a', '#8a6b4d'), 2.6);
    c.save(); poly(c, [[x, y + h], [x + 2, y + h * 0.42], [x + w * 0.12, y + 7], [x + w * 0.3, y], [x + w * 0.58, y + 4], [x + w * 0.82, y + 1], [x + w * 0.96, y + h * 0.28], [x + w, y + h * 0.5], [x + w, y + h]]); c.clip();
    c.fillStyle = 'rgba(255,240,210,.38)'; c.fillRect(x, y, w, 6); c.fillStyle = 'rgba(60,40,25,.18)'; c.fillRect(x + w * 0.7, y, w * 0.3, h); c.restore();
    line(c, [[x + w * 0.25, y + 12], [x + w * 0.35, y + h * 0.5], [x + w * 0.3, y + h * 0.75]], 1.6, 'rgba(60,40,25,.6)'); line(c, [[x + w * 0.65, y + 8], [x + w * 0.58, y + h * 0.45]], 1.4, 'rgba(60,40,25,.5)');
    for (const gx of [0.2, 0.55, 0.85]) { ell(c, x + w * gx, y + 2, 7, 3.4); c.fillStyle = '#7f9a4c'; c.fill(); }
  }
}

export function drawSpring(c: C, x: number, g: number, squash: number) {
  const hgt = 20 - squash * 10;
  for (let k = 0; k < 4; k++) { const yy = g - 3 - (k * hgt) / 4; line(c, [[x - 15, yy], [x + 15, yy - hgt / 8]], 4.6, INK); line(c, [[x - 15, yy], [x + 15, yy - hgt / 8]], 2.6, k % 2 ? '#e9553e' : '#f4a63a'); }
  rrect(c, x - 22, g - 3, 44, 6, 3); paint(c, '#575a64', 2); rrect(c, x - 21, g - hgt - 8, 42, 8, 4); paint(c, '#3e8bd0', 2); line(c, [[x - 15, g - hgt - 5], [x + 15, g - hgt - 5]], 1.6, 'rgba(255,255,255,.55)');
}

export function drawCheckpoint(c: C, x: number, g: number, active: boolean, t: number) {
  rrect(c, x - 2.5, g - 62, 5, 62, 2); paint(c, '#7b6a52', 1.8);
  c.beginPath(); c.moveTo(x + 2, g - 60); for (let i = 0; i <= 24; i += 4) c.lineTo(x + 2 + i, g - 60 + Math.sin(t * 5 + i * 0.3) * 2); for (let i = 24; i >= 0; i -= 4) c.lineTo(x + 2 + i, g - 42 + Math.sin(t * 5 + i * 0.3) * 2); c.closePath(); paint(c, active ? '#4fb06b' : '#c9c1a8', 1.8);
  if (active) { line(c, [[x + 8, g - 51], [x + 12, g - 47], [x + 20, g - 56]], 2, '#fff'); }
  ell(c, x, g - 64, 3.4, 3.4); paint(c, '#e8c55a', 1.4);
}

export function drawZone(c: C, z: Zone, x: number, g: number, t: number, props?: PropSprites) {
  const w = z.w; c.save();
  if (z.kind === 'mud') {
    const mudImg = props?.mud;
    if (mudImg?.complete && mudImg.naturalWidth > 0) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(mudImg, x - 8, g - 11, w + 16, 26);
    } else {
      ell(c, x + w / 2, g + 4, w / 2 + 4, 12); paint(c, '#6a4a2f', 2.2); ell(c, x + w / 2, g + 3, w / 2 - 6, 8); c.fillStyle = '#85603d'; c.fill();
    }
    for (let i = 0; i < Math.floor(w / 28); i++) { const bx = x + 18 + i * 28 + Math.sin(t * 2 + i) * 3; const ph = (t * 0.8 + i * 0.37) % 1; ell(c, bx, g + 4 - ph * 10, 3 + (1 - ph) * 2, 3 + (1 - ph) * 2); c.fillStyle = `rgba(150,110,70,${0.9 - ph * 0.6})`; c.fill(); c.lineWidth = 1.3; c.strokeStyle = INK; c.stroke(); }
  } else if (z.kind === 'soap') {
    const spImg = props?.soap;
    if (spImg?.complete && spImg.naturalWidth > 0) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(spImg, x - 8, g - 16, w + 16, 32);
    } else {
      ell(c, x + w / 2, g + 4, w / 2 + 3, 12); paint(c, '#9ed6ea', 2); ell(c, x + w / 2, g + 3, w / 2 - 8, 8); c.fillStyle = '#e3f6fc'; c.fill();
      rrect(c, x + w / 2 - 12, g - 8, 24, 12, 5); paint(c, '#f4a8b8', 1.8); line(c, [[x + w / 2 - 6, g - 3], [x + w / 2 + 5, g - 3]], 1.4, 'rgba(255,255,255,.8)');
    }
    for (let i = 0; i < Math.floor(w / 26); i++) { const bx = x + 16 + i * 26 + Math.sin(t * 1.5 + i * 2) * 4; const by = g - 4 - ((t * 10 + i * 9) % 22); const r = 2.8 + (i % 3) * 2.2; ell(c, bx, by, r, r); c.fillStyle = 'rgba(210,240,255,.65)'; c.fill(); c.lineWidth = 1.3; c.strokeStyle = '#5f9db5'; c.stroke(); ell(c, bx - r * 0.3, by - r * 0.3, r * 0.25, r * 0.25); c.fillStyle = '#fff'; c.fill(); }
  } else {
    const oilImg = props?.oil;
    if (oilImg?.complete && oilImg.naturalWidth > 0) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      c.drawImage(oilImg, x - 8, g - 11, w + 16, 26);
    } else {
      ell(c, x + w / 2, g + 4, w / 2 + 3, 11); paint(c, '#262a33', 2); const gr = c.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, 'rgba(120,80,220,.5)'); gr.addColorStop(0.35, 'rgba(60,200,180,.5)'); gr.addColorStop(0.7, 'rgba(240,200,60,.5)'); gr.addColorStop(1, 'rgba(230,70,120,.5)');
      ell(c, x + w / 2, g + 3, w / 2 - 6, 7); c.fillStyle = gr; c.fill(); line(c, [[x + w * 0.2, g + 1], [x + w * 0.4, g]], 1.6, 'rgba(255,255,255,.45)');
    }
  }
  c.restore();
}

/* ---------- scenery props ---------- */
export function drawDecor(c: C, d: Decor, x: number, g: number, t: number, night: boolean, props?: PropSprites) {
  const s = d.s ?? 1; c.save(); c.translate(x, g); c.scale(s, s);
  switch (d.kind) {
    case 'palm': {
      const pImg = props?.palm;
      if (pImg?.complete && pImg.naturalWidth > 0) {
        const ph = 148; const pw = ph * pImg.naturalWidth / pImg.naturalHeight;
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.drawImage(pImg, -pw / 2, -ph + 2, pw, ph);
        break;
      }
      line(c, [[0, 0], [-8, -50], [14, -118]], 17, INK); line(c, [[0, 0], [-8, -50], [14, -118]], 12.5, '#a67c4f');
      for (let k = 1; k < 8; k++) { const q = k / 8; const px = -8 * 2 * q * (1 - q) + 14 * q * q; const py = -100 * q * (1 - q) - 118 * q * q; line(c, [[px - 6, py], [px + 6, py + 1.4]], 1.4, 'rgba(70,45,20,.55)'); }
      for (let i = 0; i < 8; i++) { const a = -Math.PI + (i * Math.PI) / 7 + Math.sin(t * 1.2 + i) * 0.04; const len = 56 + (i % 2) * 10; const cx = 14, cy = -118; const ex = cx + Math.cos(a) * len, ey = cy + Math.sin(a) * len * 0.55 + 22;
        c.beginPath(); c.moveTo(cx, cy); c.quadraticCurveTo(cx + Math.cos(a) * len * 0.55, cy + Math.sin(a) * len - 8, ex, ey); c.quadraticCurveTo(cx + Math.cos(a) * len * 0.5, cy + Math.sin(a) * len * 0.3 + 12, cx, cy); paint(c, i % 2 ? '#4f8a43' : '#61a04d', 2); }
      ell(c, 12, -114, 5, 5); paint(c, '#7b5a35', 1.6); ell(c, 20, -112, 4.4, 4.4); paint(c, '#7b5a35', 1.6); break;
    }
    case 'barrel': {
      const bImg = props?.barrel;
      if (bImg?.complete && bImg.naturalWidth > 0) {
        const bh = 44; const bw = bh * bImg.naturalWidth / bImg.naturalHeight;
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.drawImage(bImg, -bw / 2, -bh, bw, bh);
        break;
      }
      rrect(c, -15, -36, 30, 36, 7); paint(c, hgrad(c, -15, 15, '#8a5d36', '#b88252'), 2.4); for (const by of [-28, -8]) line(c, [[-15, by], [15, by]], 3.2, '#3d3a37'); ell(c, 0, -36, 15, 4.4); paint(c, '#6f4a2a', 2); line(c, [[-9, -30], [-9, -6]], 1.6, 'rgba(255,255,255,.28)'); break;
    }
    case 'tent': {
      const tImg = props?.tent;
      if (tImg?.complete && tImg.naturalWidth > 0) {
        const th = 96; const tw = th * tImg.naturalWidth / tImg.naturalHeight;
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.drawImage(tImg, -tw / 2, -th + 2, tw, th);
        break;
      }
      poly(c, [[-52, 0], [0, -62], [52, 0]]); paint(c, hgrad(c, -52, 52, '#8a9760', '#6a7848'), 2.6); poly(c, [[-12, 0], [0, -32], [12, 0]]); paint(c, '#2c3322', 2); line(c, [[0, -62], [0, -32]], 2, INK); line(c, [[-52, 0], [-64, 4]], 1.6, INK); line(c, [[52, 0], [64, 4]], 1.6, INK); poly(c, [[0, -62], [14, -67], [0, -72]]); paint(c, '#d6453c', 1.6); break;
    }
    case 'lamp': {
      const lImg = props?.lamp;
      if (lImg?.complete && lImg.naturalWidth > 0) {
        const lh = 132; const lw = lh * lImg.naturalWidth / lImg.naturalHeight;
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.drawImage(lImg, -lw * 0.25, -lh + 2, lw, lh);
      } else {
        rrect(c, -2.4, -118, 4.8, 118, 2); paint(c, '#55544c', 1.8); line(c, [[0, -116], [14, -120]], 3, INK); poly(c, [[8, -119], [26, -119], [22, -110], [12, -110]]); paint(c, '#3c3b36', 1.8); ell(c, 17, -108, 7, 3); paint(c, night ? '#fff1a8' : '#e9e0b4', 1.4);
      }
      const gl = c.createRadialGradient(17, -104, 2, 17, -86, night ? 82 : 42); gl.addColorStop(0, night ? 'rgba(255,230,140,.55)' : 'rgba(255,240,170,.22)'); gl.addColorStop(1, 'rgba(255,230,140,0)'); c.fillStyle = gl; c.beginPath(); c.arc(17, -86, night ? 82 : 42, 0, TAU); c.fill(); break;
    }
    case 'clothes': {
      for (const px of [-74, 74]) { rrect(c, px - 2.5, -100, 5, 100, 2); paint(c, '#6f5a44', 1.8); }
      c.beginPath(); c.moveTo(-74, -96); c.quadraticCurveTo(0, -78, 74, -96); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
      const cols = ['#e5584b', '#4a91cf', '#f2c94c', '#6bb26f', '#d9d4c4']; for (let i = 0; i < 5; i++) { const q = (i + 0.7) / 5.6; const cx = -74 + q * 148; const cy = -96 + 4 * (q * (1 - q)) * 18 ; const sw = Math.sin(t * 2 + i) * 2.5;
        if (i % 2) { poly(c, [[cx - 6 + sw, cy], [cx + 6 + sw, cy], [cx + 5 + sw, cy + 18], [cx + 8 + sw * 1.2, cy + 30], [cx - 8 + sw * 1.2, cy + 30], [cx - 5 + sw, cy + 18]]); paint(c, cols[i], 1.8); }
        else { poly(c, [[cx - 14 + sw, cy + 3], [cx - 7 + sw, cy], [cx + 7 + sw, cy], [cx + 14 + sw, cy + 3], [cx + 12 + sw, cy + 12], [cx + 7 + sw, cy + 10], [cx + 8 + sw, cy + 34], [cx - 8 + sw, cy + 34], [cx - 7 + sw, cy + 10], [cx - 12 + sw, cy + 12]]); paint(c, cols[i], 1.8); } }
      break; }
    case 'boulder': {
      const boImg = props?.boulder;
      if (boImg?.complete && boImg.naturalWidth > 0) {
        const bw = 82; const bh = bw * boImg.naturalHeight / boImg.naturalWidth;
        c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
        c.drawImage(boImg, -bw / 2, -bh + 2, bw, bh);
        break;
      }
      poly(c, [[-34, 0], [-38, -20], [-24, -42], [0, -50], [26, -40], [38, -18], [36, 0]]); paint(c, grad(c, -50, 0, '#b9a07c', '#82684b'), 2.6); line(c, [[-22, -34], [-8, -44], [12, -43]], 3, 'rgba(255,245,220,.4)'); line(c, [[6, -38], [2, -22], [10, -10]], 1.6, 'rgba(60,40,25,.55)'); break;
    }
    case 'shrub': { for (const [bx, by, r] of [[-16, -14, 14], [0, -22, 18], [17, -13, 13], [30, -8, 8]]) { ell(c, bx, by, r, r * 0.9); paint(c, '#6a9a4d', 2); } for (const [bx, by] of [[-6, -26], [12, -18], [-18, -12]]) { ell(c, bx, by, 3, 3); c.fillStyle = '#8bbf68'; c.fill(); } break; }
    case 'sign': { const text = d.text ?? ''; c.font = '800 15px Vazirmatn, sans-serif'; const w = Math.max(54, c.measureText(text).width + 26); rrect(c, -3, -74, 6, 74, 2); paint(c, '#7d6244', 1.8); rrect(c, -w / 2, -88, w, 32, 6); paint(c, grad(c, -88, -56, '#f0d49a', '#d1a964'), 2.6); c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = '#4c3520'; c.fillText(text, 0, -71); c.textBaseline = 'alphabetic'; for (const nx of [-w / 2 + 6, w / 2 - 6]) { ell(c, nx, -82, 1.8, 1.8); c.fillStyle = '#6b573c'; c.fill(); } break; }
    case 'table': { for (const lx of [-34, 30]) { rrect(c, lx, -36, 6, 36, 2); paint(c, '#6e4b2d', 1.8); } rrect(c, -44, -44, 88, 10, 4); paint(c, grad(c, -44, -34, '#e0b676', '#be8d52'), 2.4);
      ell(c, -22, -62, 11, 15); paint(c, hgrad(c, -33, -11, '#d9ad45', '#f2d27a'), 2.2); rrect(c, -26, -80, 8, 6, 2); paint(c, '#c28d2f', 1.6); for (let k = 0; k < 3; k++) { c.beginPath(); c.arc(8 + k * 12, -50, 5, 0, TAU); paint(c, 'rgba(255,255,255,.8)', 1.6); ell(c, 8 + k * 12, -48.5, 3.4, 2.6); c.fillStyle = '#b5521f'; c.fill(); } break; }
    case 'pot': { rrect(c, -30, -22, 60, 22, 4); paint(c, '#575a62', 2.2); for (const bx of [-18, 0, 18]) { ell(c, bx, -22, 5, 3); paint(c, '#2d2f35', 1.2); } rrect(c, -22, -62, 44, 40, 8); paint(c, hgrad(c, -22, 22, '#aeb2bb', '#e3e6ea'), 2.4); rrect(c, -25, -66, 50, 9, 4); paint(c, '#9ea2ab', 2.2); for (const sx of [-26, 26]) { ell(c, sx, -44, 5, 7); paint(c, '#4f525a', 1.8); }
      c.globalAlpha = 0.65; for (let k = 0; k < 3; k++) { const o = (t * 0.7 + k / 3) % 1; c.beginPath(); c.moveTo(-10 + k * 10, -66); c.bezierCurveTo(-16 + k * 10 + Math.sin(t * 3 + k) * 6, -78 - o * 30, -4 + k * 10, -90 - o * 30, -10 + k * 10 + Math.cos(t * 3 + k) * 6, -108 - o * 24); c.lineWidth = 5; c.strokeStyle = `rgba(255,255,255,${0.8 - o * 0.7})`; c.stroke(); } c.globalAlpha = 1; break; }
    case 'crates': { drawPlatform(c, { kind: 'crate', x: -34, y: -42, w: 42, h: 42 }, -34, -42, t, props); drawPlatform(c, { kind: 'crate', x: 8, y: -34, w: 34, h: 34 }, 8, -34, t, props); drawPlatform(c, { kind: 'crate', x: -22, y: -76, w: 34, h: 34 }, -22, -76, t, props); break; }
    case 'fence': { for (let k = 0; k < 4; k++) { rrect(c, -70 + k * 46 - 2.5, -52, 5, 52, 2); paint(c, '#77796f', 1.6); }
      c.save(); c.beginPath(); c.rect(-70, -50, 138, 48); c.clip(); for (let k = -6; k < 22; k++) { line(c, [[-70 + k * 8, -50], [-70 + k * 8 + 48, -2]], 1, 'rgba(70,72,66,.75)'); line(c, [[-70 + k * 8 + 48, -50], [-70 + k * 8, -2]], 1, 'rgba(70,72,66,.75)'); } c.restore(); line(c, [[-70, -52], [68, -52]], 2.4, INK); break; }
    case 'shelf': { for (const sx of [-42, 42]) { rrect(c, sx - 3, -112, 6, 112, 2); paint(c, '#6d7078', 1.8); } for (const sy of [-4, -42, -80]) { rrect(c, -46, sy, 92, 5, 2); paint(c, '#8f939c', 1.8); }
      for (const [bx, by, bw, bh, col] of [[-38, -34, 26, 30, '#c9a064'], [-8, -26, 22, 22, '#b88a52'], [18, -30, 24, 26, '#d1ac72'], [-36, -72, 24, 28, '#b88a52'], [-6, -66, 30, 22, '#d1ac72'], [26, -70, 16, 26, '#c9a064'], [-34, -108 + 28, 20, 0, '#000']] as const) { if (bh <= 0) continue; rrect(c, bx, by, bw, bh, 2.5); paint(c, col, 1.8); line(c, [[bx + 2, by + 6], [bx + bw - 2, by + 6]], 1.4, 'rgba(70,45,20,.5)'); }
      for (let k = 0; k < 3; k++) { ell(c, -30 + k * 24, -88, 8, 5); paint(c, ['#7e8f63', '#b4735a', '#8aa0b4'][k], 1.6); } break; }
  }
  c.restore();
}
