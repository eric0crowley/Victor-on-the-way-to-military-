import { GROUND, type BossKind, type Level } from './levels';
import { drawPerson, INK } from './art';
import { drawFolk } from './art2';
import { SPRITE_FACING } from './characterManifest';

export interface Light { x: number; y: number; r: number; warm: number }
export interface Popup { x: number; y: number; text: string; life: number; max: number; color: string; size: number }
export interface BossRenderState {
  kind: BossKind; x: number; raise: number; dead: boolean; shift: number; phase: number; flash: number;
}

export const BOSS_SCALE: Record<BossKind, number> = { clerk: 1.9, chef: 1.85, sergeant: 1.8 };

export function drawNightLighting(
  c: CanvasRenderingContext2D,
  canvas: HTMLCanvasElement,
  light: HTMLCanvasElement,
  lc: CanvasRenderingContext2D | null,
  level: Level,
  lights: Light[],
  scale: number,
  shakeX: number,
  shakeY: number,
  camY: number,
) {
  if (!lc || level.backdrop !== 'night') return;
  const lx = light.width / Math.max(1, canvas.width);
  const ly = light.height / Math.max(1, canvas.height);
  lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, light.width, light.height);
  lc.fillStyle = 'rgba(6,10,34,0.38)'; lc.fillRect(0, 0, light.width, light.height);
  lc.setTransform(scale * lx, 0, 0, scale * ly, shakeX * scale * lx, (shakeY - camY) * scale * ly);
  lc.globalCompositeOperation = 'destination-out';
  for (const l of lights) {
    const g = lc.createRadialGradient(l.x, l.y, 6, l.x, l.y, l.r);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    lc.fillStyle = g; lc.beginPath(); lc.arc(l.x, l.y, l.r, 0, Math.PI * 2); lc.fill();
  }
  c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(light, 0, 0, canvas.width, canvas.height); c.restore();
  c.save(); c.globalCompositeOperation = 'lighter';
  for (const l of lights) {
    const g = c.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r * 0.8);
    g.addColorStop(0, `rgba(255,196,120,${0.2 * l.warm})`); g.addColorStop(1, 'rgba(255,196,120,0)');
    c.fillStyle = g; c.beginPath(); c.arc(l.x, l.y, l.r * 0.8, 0, Math.PI * 2); c.fill();
  }
  c.restore();
}

export function buildMinimapBase(level: Level): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const w = 280; const pad = 4; const h = 22; const k = w / level.width;
  const canvas = document.createElement('canvas');
  canvas.width = (w + pad * 2) * 2;
  canvas.height = (h + 4) * 2;
  const mc = canvas.getContext('2d');
  if (!mc) return null;
  mc.scale(2, 2);
  mc.fillStyle = 'rgba(22,30,22,.78)';
  mc.beginPath(); mc.roundRect(0, 2, w + pad * 2, h, 6); mc.fill();
  mc.strokeStyle = 'rgba(255,244,210,.55)'; mc.lineWidth = 1.4;
  mc.beginPath(); mc.roundRect(0, 2, w + pad * 2, h, 6); mc.stroke();
  mc.fillStyle = 'rgba(255,248,220,.45)';
  mc.fillRect(pad, 13, w, 2);
  mc.fillStyle = 'rgba(18,16,12,.92)';
  level.gaps.forEach((g) => mc.fillRect(pad + g.x * k, 12, Math.max(2, g.w * k), 5));
  mc.fillStyle = 'rgba(220,210,180,.52)';
  level.platforms.forEach((pl) => {
    const py = 13 - Math.min(8, Math.max(0, (GROUND - pl.y) * 0.032));
    mc.fillRect(pad + pl.x * k, py, Math.max(3, pl.w * k), 1.8);
  });
  mc.fillStyle = '#f6c35a';
  level.springs.forEach((sx) => mc.fillRect(pad + sx * k - 1, 10, 2.2, 4));
  mc.fillStyle = 'rgba(156,240,180,.7)';
  level.checkpoints.forEach((cx) => mc.fillRect(pad + cx * k, 9, 1.6, 8));
  mc.fillStyle = '#6bdc8a';
  mc.fillRect(pad + (level.width - 150) * k - 1.5, 8, 3, 10);
  return canvas;
}

export function drawOverlayMinimap(
  c: CanvasRenderingContext2D,
  width: number,
  level: Level,
  base: HTMLCanvasElement | null,
  collected: Set<number>,
  abilityGot: Set<number>,
  playerX: number,
) {
  const w = 280; const pad = 4; const x0 = width / 2 - w / 2; const y0 = 58; const k = w / level.width;
  c.save();
  if (base) c.drawImage(base, x0 - pad, y0 - 8, w + pad * 2, 26);
  else { c.fillStyle = 'rgba(22,30,22,.78)'; c.fillRect(x0 - pad, y0 - 6, w + pad * 2, 22); }
  for (let i = 0; i < level.pickups.length; i++) {
    if (collected.has(1000 + i)) continue;
    const it = level.pickups[i]; c.fillStyle = '#ffd84d'; c.beginPath(); c.arc(x0 + it.x * k, y0 + 5, 3.2, 0, Math.PI * 2); c.fill();
  }
  for (let i = 0; i < level.abilities.length; i++) {
    if (abilityGot.has(i)) continue;
    const ab = level.abilities[i]; c.fillStyle = '#7fe3ff'; c.beginPath(); c.arc(x0 + ab.x * k, y0 + 5, 3.8, 0, Math.PI * 2); c.fill();
  }
  const px = x0 + playerX * k;
  c.fillStyle = '#ff7a3d'; c.beginPath(); c.moveTo(px, y0 - 1); c.lineTo(px - 4.2, y0 - 8); c.lineTo(px + 4.2, y0 - 8); c.closePath(); c.fill();
  c.restore();
}

export function drawOverlayBoss(
  c: CanvasRenderingContext2D,
  b: BossRenderState,
  time: number,
  images: Map<string, HTMLImageElement>,
  drawShadow: (x: number, y: number, w: number) => void,
) {
  const raise = b.raise * (b.dead ? 0 : 1);
  const windup = raise > 0.1 && !b.dead && b.shift <= 0.6;
  const sc = BOSS_SCALE[b.kind] * (1 + 0.07 * (b.phase - 1)) * (1 + (b.shift > 0 ? Math.sin(b.shift * 20) * 0.05 : 0)) * (windup ? 1 + raise * 0.045 : 1);
  drawShadow(b.x, GROUND, windup ? 78 : 70);
  // Crisp glowing telegraph aura behind the painted boss sprite (never pops back to legacy vector rig).
  if (windup) {
    c.save();
    const pulse = 0.28 + Math.sin(time * 24) * 0.12;
    const g = c.createRadialGradient(b.x, GROUND - 120, 18, b.x, GROUND - 120, 125 * sc);
    g.addColorStop(0, `rgba(255,145,55,${pulse * raise})`);
    g.addColorStop(1, 'rgba(255,70,40,0)');
    c.fillStyle = g;
    c.beginPath(); c.arc(b.x, GROUND - 120, 125 * sc, 0, Math.PI * 2); c.fill();
    c.restore();
  }
  c.save();
  if (b.flash > 0) c.filter = 'brightness(1.9)';
  if (windup) {
    c.translate(b.x + Math.sin(time * 38) * 1.8 * raise, GROUND);
    c.rotate(0.055 * raise);
    c.translate(-b.x, -GROUND);
  }
  const role = b.kind === 'chef' ? 'cook' : b.kind;
  const pose = {
    facing: -1, walk: time * (windup ? 6 : 2),
    moving: b.dead || b.shift > 0.6 ? 0 : windup ? 0.65 : 0.45,
    t: time, stunned: b.dead || b.shift > 0.6, alert: windup, raise,
    sprite: images.get(`character:${role}`),
    walkSprite: images.get(`character:${role}-walk`),
    spriteFacing: SPRITE_FACING[role] ?? (-1 as const),
  };
  if (b.kind === 'clerk') drawFolk(c, 'clerk', b.x, GROUND, pose, sc);
  else drawPerson(c, role === 'cook' ? 'cook' : 'sergeant', b.x, GROUND, pose, sc);
  c.restore();
  if (windup) {
    c.save();
    c.font = '900 28px Vazirmatn'; c.textAlign = 'center'; c.strokeStyle = INK; c.lineWidth = 4;
    const ey = GROUND - 220 * sc - Math.sin(time * 22) * 5;
    c.strokeText('!', b.x, ey); c.fillStyle = '#ffdf4a'; c.fillText('!', b.x, ey);
    c.restore();
  }
  if (b.dead && b.kind === 'sergeant') {
    c.fillStyle = '#fff'; c.font = '900 26px Vazirmatn'; c.textAlign = 'center'; c.strokeStyle = INK; c.lineWidth = 4;
    for (let i = 0; i < 3; i++) {
      c.strokeText('Z', b.x - 20 + i * 22, GROUND - 270 - i * 22 - Math.sin(time * 3 + i) * 6);
      c.fillText('Z', b.x - 20 + i * 22, GROUND - 270 - i * 22 - Math.sin(time * 3 + i) * 6);
    }
  }
}

export function drawOverlayPopups(c: CanvasRenderingContext2D, camera: number, popups: Popup[]) {
  c.textAlign = 'center'; c.lineJoin = 'round';
  for (const pp of popups) {
    const rise = 1 - pp.life / pp.max;
    const sc = 1 + Math.max(0, 0.35 - rise * 1.2) * pp.size / 18;
    c.save();
    c.globalAlpha = Math.min(1, pp.life / (pp.max * 0.45));
    c.translate(pp.x - camera, pp.y - rise * 46);
    c.scale(sc, sc);
    c.font = `900 ${pp.size}px Vazirmatn, sans-serif`;
    c.lineWidth = 4;
    c.strokeStyle = 'rgba(45,42,36,.92)';
    c.strokeText(pp.text, 0, 0);
    c.fillStyle = pp.color;
    c.fillText(pp.text, 0, 0);
    c.restore();
  }
}
