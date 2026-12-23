import { GROUND, type DecorKind, type Hazard } from './levels';
import { CAMO, INK, SPRITE_FACING, TAU, boot, drawPaintedCharacter, ell, grad, hash, hgrad, ik, limb, line, paint, pieEye, poly, rrect, skin, skinHand, star, tunic } from './art';
import { HERO_HEAD_H, HERO_HEAD_W, HERO_MANIFEST, HERO_SHEET_HEIGHT, type PropSprites } from './characterManifest';

type C = CanvasRenderingContext2D;

/* =====================================================================
   The hero pairs a customizable photographic portrait with hand-inked
   illustrated 8-frame sprite sheets (civil hoodie/backpack + army camo/scarf)
   featuring a true alternating Richard Williams walk cycle (contact A,
   passing, contact B, jump rise, fall, attack, hurt). Vector body stays fallback.
   ===================================================================== */
export interface HeroPose {
  facing: number; walk: number; moving: number; crouch: boolean; air: boolean; vy: number; stretch: number; hurt: boolean; t: number;
  outfit: 'army' | 'civil'; dashing: boolean; attacking?: number; up?: boolean; bounce?: number; ghost?: boolean;
  bodySheet?: HTMLImageElement | null;
}

const OUTLINED_HEAD_CACHE = new WeakMap<HTMLImageElement, { key: string; canvas: HTMLCanvasElement }>();
const HEAD_DRAW_W = 60;
const HEAD_DRAW_H = 78.3;
const HEAD_PAD = 6;

/**
 * Pre-bakes the dark ink outline + contrast treatment for the hero portrait into a
 * tiny cached offscreen canvas so Canvas2D never executes four stacked CSS filters
 * on every gameplay frame (or on every dash afterimage ghost).
 */
function getOutlinedHead(head: HTMLImageElement): HTMLCanvasElement | HTMLImageElement {
  if (typeof document === 'undefined') return head;
  const key = head.currentSrc || head.src;
  const cached = OUTLINED_HEAD_CACHE.get(head);
  if (cached && cached.key === key) return cached.canvas;
  try {
    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = Math.ceil((HEAD_DRAW_W + HEAD_PAD * 2) * scale);
    canvas.height = Math.ceil((HEAD_DRAW_H + HEAD_PAD * 2) * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) return head;
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.filter = 'drop-shadow(0 2px 0 #2d2a24) drop-shadow(1px 0 0 #2d2a24) drop-shadow(-1px 0 0 #2d2a24) contrast(1.1) saturate(.94) sepia(.06)';
    ctx.drawImage(head, HEAD_PAD, HEAD_PAD, HEAD_DRAW_W, HEAD_DRAW_H);
    ctx.filter = 'none';
    OUTLINED_HEAD_CACHE.set(head, { key, canvas });
    return canvas;
  } catch {
    return head;
  }
}

function sneaker(c: C, x: number, y: number) {
  ell(c, x + 3, y - 6.5, 12.5, 7.6); paint(c, grad(c, y - 14, y + 1, '#ffffff', '#e8e2d4'), 2.3);
  line(c, [[x - 8, y - 0.6], [x + 14, y - 0.6]], 3.4, '#d6453c');
  line(c, [[x + 1, y - 9], [x + 8, y - 9]], 1.2, '#9a9a9a'); line(c, [[x + 1, y - 6.5], [x + 8, y - 6.5]], 1.2, '#9a9a9a');
}

export function drawHero(c: C, head: HTMLImageElement | null, x: number, feet: number, p: HeroPose, scale = 1) {
  const civil = p.outfit === 'civil';
  const sheet = p.bodySheet;
  const f = p.facing < 0 ? -1 : 1; const m = p.moving; const ph = p.walk; const attack = Math.max(0, Math.min(1, p.attacking ?? 0));
  if (sheet?.complete && sheet.naturalWidth > 0 && sheet.naturalHeight > 0) {
    const meta = civil ? HERO_MANIFEST.civil : HERO_MANIFEST.army;
    // 8-state animation selection with alternating Contact A → Passing → Contact B → Passing cycle.
    const strideBeat = ((Math.floor(ph / (Math.PI * 0.5)) % 4) + 4) % 4;
    const walkFrame: 1 | 2 | 3 = strideBeat === 0 ? 1 : strideBeat === 2 ? 3 : 2;
    const frameIdx: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 = p.hurt
      ? 7
      : attack > 0
        ? 6
        : p.dashing
          ? 4
          : p.air
            ? (p.vy > 85 ? 5 : 4)
            : m > 0.12
              ? walkFrame
              : 0;
    const frameW = sheet.naturalWidth / meta.frameCount;
    const drawH = HERO_SHEET_HEIGHT;
    const drawW = drawH * frameW / sheet.naturalHeight;
    const unit = drawH / meta.cellH;
    const anchor = meta.frames[frameIdx];
    const bob = p.air || p.hurt ? 0 : m > 0.12 ? (frameIdx === 2 ? -2.2 : 0.4) : Math.sin(p.t * 2.6) * 0.7 + (p.bounce ?? 0);
    c.save();
    c.translate(x, feet + bob * scale);
    const sx = scale * (1 - p.stretch * 0.45) * (p.crouch ? 1.07 : 1);
    const sy = scale * (1 + p.stretch) * (p.crouch ? 0.79 : 1);
    c.scale(sx, sy);
    if (p.dashing) { c.translate(0, -48); c.rotate(f * 0.25); c.translate(0, 48); }
    else if (p.hurt) { c.translate(-f * 3, -2); c.rotate(-f * 0.04); }
    else if (attack > 0) { c.translate(f * attack * 3.5, 0); }
    else if (p.air) { c.rotate(f * Math.max(-0.06, Math.min(0.08, p.vy * 0.00014))); }
    c.save();
    c.scale(f, 1);
    // Draw the hand-inked illustrated body frame baseline-locked to the ground plane.
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(sheet, frameIdx * frameW, 0, frameW, sheet.naturalHeight, -drawW / 2, -drawH, drawW, drawH);
    // Seat the player portrait cleanly on top of the painted neck stump with matching comic ink outline.
    const hx = anchor.neckX * unit;
    const hy = anchor.neckY * unit + meta.headSink;
    const headTilt = p.hurt ? Math.sin(p.t * 34) * 0.12 - 0.08 : p.air ? (p.vy > 85 ? 0.05 : -0.04) : m * 0.04 + Math.sin(ph * 2) * 0.015 * m;
    c.save();
    c.translate(hx, hy);
    c.rotate(headTilt);
    // Un-mirror horizontal orientation when facing left only for subtle natural asymmetry? Keep consistent facing with body.
    if (head && head.complete && head.naturalWidth) {
      if (p.ghost) {
        c.drawImage(head, -HERO_HEAD_W / 2, -HERO_HEAD_H, HERO_HEAD_W, HERO_HEAD_H);
      } else {
        const prepared = getOutlinedHead(head);
        const padX = HEAD_PAD * (HERO_HEAD_W / HEAD_DRAW_W);
        const padY = HEAD_PAD * (HERO_HEAD_H / HEAD_DRAW_H);
        if (prepared !== head) {
          c.drawImage(prepared, -HERO_HEAD_W / 2 - padX, -HERO_HEAD_H - padY, HERO_HEAD_W + padX * 2, HERO_HEAD_H + padY * 2);
        } else {
          c.drawImage(head, -HERO_HEAD_W / 2, -HERO_HEAD_H, HERO_HEAD_W, HERO_HEAD_H);
        }
      }
    } else {
      ell(c, 0, -HERO_HEAD_H * 0.45, 11, 14); paint(c, '#d3a17d', 2);
    }
    c.restore();
    // Crisp swoosh / pillow throw arc when attacking
    if (attack > 0) {
      const arcX = hx + 26 + attack * 18;
      const arcY = hy + 34 - attack * 6;
      c.save(); c.translate(arcX, arcY); c.rotate(-0.3 + attack * 0.5);
      ell(c, 0, 0, 12, 8); paint(c, grad(c, -8, 8, '#fffdf4', '#d9e7e4'), 2);
      line(c, [[-5, -1], [5, -1]], 1.2, 'rgba(90,115,115,.55)');
      for (let i = 0; i < 3; i++) line(c, [[-17 - i * 5, -6 + i * 5], [-10 - i * 5, -6 + i * 5]], 1.8, '#fff3cd');
      c.restore();
    }
    if (p.hurt) for (let i = 0; i < 3; i++) { const a = p.t * 7 + (i * TAU) / 3; star(c, hx + Math.cos(a) * 18, hy - HERO_HEAD_H - 4 + Math.sin(a) * 5, 5.5, a); }
    c.restore();
    c.restore();
    return;
  }
  c.save(); c.translate(x, feet); c.scale(scale, scale);
  c.scale(1 - p.stretch * 0.5, 1 + p.stretch);
  if (attack > 0 && !p.dashing) { c.translate(f * attack * 2.5, 0); c.rotate(-f * attack * 0.045); }
  if (p.hurt && !p.dashing) { c.translate(-f * 3, -1); c.rotate(-f * 0.055); }
  if (p.dashing) { c.translate(0, -40); c.rotate(f * 0.3); c.translate(0, 40); }
  const bob = p.air ? 0 : Math.abs(Math.sin(ph)) * 2.8 * m + (m < 0.1 ? Math.sin(p.t * 3) * 0.8 : 0) + (p.bounce ?? 0);
  const hipY = (p.crouch ? -21 : -33) - bob;
  const footAt = (side: number): [number, number] => {
    if (p.dashing) return side > 0 ? [16, -7] : [-14, -3];
    if (p.air) return side > 0 ? [10, p.vy > 0 ? -5 : -14] : [-6, p.vy > 0 ? -2 : -9];
    if (p.crouch) return [side * 10, 0];
    const q = ph + (side > 0 ? 0 : Math.PI);
    return [side * 7 + Math.sin(q) * 14 * m, -Math.max(0, Math.cos(q)) * 9 * m];
  };
  const pants = civil ? '#3f5f8e' : '#66763f', pantsFar = civil ? '#34507a' : '#566334';
  const sleeve = civil ? '#37a0ab' : '#738148', sleeveFar = civil ? '#2c8089' : '#66763f';
  c.save(); c.scale(f, 1);
  if (civil) { rrect(c, -32, hipY - 42, 19, 36, 8); paint(c, grad(c, hipY - 42, hipY - 6, '#e0793f', '#c05d2b'), 2.2); rrect(c, -30, hipY - 26, 13, 11, 3); paint(c, '#b4522a', 1.6); line(c, [[-23, hipY - 40], [-8, hipY - 52]], 2.4, '#8a3f1d'); }
  const leg = (side: number) => {
    const [fx, fy] = footAt(side); const k = ik(side * 7, hipY, fx, fy, 16.5, 16.5, -1);
    limb(c, [[side * 7, hipY], [k.kx + Math.sin(p.t * 2 + side) * 0.8, k.ky], [k.fx, k.fy]], 12, side > 0 ? pants : pantsFar);
    if (civil) sneaker(c, k.fx, k.fy); else boot(c, k.fx, k.fy, side > 0 ? '#3a362f' : '#2f2c27');
  };
  const arm = (side: number, near: boolean) => {
    const sx = side * 17, sy = hipY - 37; let hx: number, hy: number;
    if (near) {
      hx = attack > 0 ? 24 + attack * 16 : 24 + Math.sin(ph) * 2 * m;
      hy = attack > 0 ? sy - 1 + attack * 9 : hipY - 9;
    }
    else { const sw = Math.sin(ph + Math.PI) * 9 * m; hx = sx - 2 + sw * 0.4; hy = sy + 25 - Math.abs(sw) * 0.3; if (p.air) { hx = sx - 9; hy = sy + 8; } }
    if (p.dashing) { hx = side * 17 - 20; hy = sy + 4; }
    if (p.up) { hx = side * 26 + (near ? 4 : -4); hy = sy - 34 - Math.sin(p.t * 10 + side * 2) * 7; }
    const e = ik(sx, sy, hx, hy, 14, 14, 1);
    limb(c, [[sx, sy], [e.kx, e.ky], [e.fx, e.fy]], 11, near ? sleeve : sleeveFar);
    skinHand(c, e.fx, e.fy, '#d3a17d');
    if (near && p.attacking) {
      c.save(); c.translate(e.fx + 8, e.fy - 2); c.rotate(-0.35);
      ell(c, 0, 0, 10, 7); paint(c, grad(c, -7, 7, '#fffdf4', '#d9e7e4'), 2);
      line(c, [[-4, -1], [4, -1]], 1.1, 'rgba(100,125,125,.55)');
      for (let i = 0; i < 2; i++) line(c, [[-15 - i * 5, -5 + i * 5], [-10 - i * 5, -5 + i * 5]], 1.5, '#fff3cd');
      c.restore();
    }
  };
  leg(-1); arm(-1, false);
  const tx = -17, ty = hipY - 42, tw = 34, th = 46;
  tunic(c, tx + tw / 2, ty, tw, th, civil ? '#3aa8b3' : '#8a9757', civil ? '#2a7f89' : '#6b7a43', !civil);
  c.save(); c.clip();
  if (civil) {
    c.fillStyle = grad(c, ty, ty + th, '#3aa8b3', '#2a7f89'); c.fillRect(tx, ty, tw, th);
    c.fillStyle = 'rgba(255,255,255,.14)'; c.fillRect(tx, ty, 5, th);
    c.fillStyle = 'rgba(255,255,255,.7)'; c.fillRect(tx, ty + 14, tw, 3);
  } else {
    c.fillStyle = grad(c, ty, ty + th, '#8a9757', '#6b7a43'); c.fillRect(tx, ty, tw, th);
    for (const [bx, by, rx, ry, rot, col] of CAMO) { ell(c, bx, hipY + by + 3, rx, ry, rot); c.fillStyle = col; c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(tx, ty, 5, th);
  }
  c.restore();
  // Reapply tailored cloth folds over the camouflage/hoodie fills so they remain visible.
  line(c, [[-10, ty + 10], [-6, ty + 16], [-8, ty + 23]], 1.2, 'rgba(255,248,222,.36)');
  line(c, [[11, ty + 16], [7, ty + 22], [9, ty + 29]], 1.1, 'rgba(35,34,28,.3)');
  line(c, [[-7, ty + 35], [0, ty + 32], [7, ty + 35]], 1.2, 'rgba(35,34,28,.28)');

  if (civil) {
    rrect(c, -12, hipY - 21, 24, 13, 5); paint(c, '#2f8c96', 1.8);
    line(c, [[-4, ty + 6], [-5, ty + 22]], 1.8, '#f4efe0'); line(c, [[5, ty + 6], [6, ty + 22]], 1.8, '#f4efe0');
    line(c, [[-1, hipY - 22], [-1, hipY - 9]], 1.4, 'rgba(20,50,55,.6)');
  } else {
    rrect(c, tx - 1, hipY - 3, tw + 2, 7, 2.5); paint(c, '#4a3a28', 2); rrect(c, -4.5, hipY - 3, 9, 7, 1.5); paint(c, '#e0b24a', 1.6);
    line(c, [[0, ty + 10], [0, hipY - 4]], 1.6, 'rgba(30,30,20,.55)');
    for (const px of [-13, 3]) { rrect(c, px, hipY - 26, 11, 10, 2); paint(c, 'rgba(60,72,36,.5)', 1.6); line(c, [[px + 1.5, hipY - 24], [px + 9.5, hipY - 24]], 1.4, 'rgba(0,0,0,.35)'); }
    rrect(c, 4, hipY - 21, 10, 3.2, 1.2); c.fillStyle = '#1f1e19'; c.fill();
    for (const s of [-1, 1]) { rrect(c, s * 12 - 5, ty - 1, 10, 5, 2); paint(c, '#59693a', 1.6); }
  }
  leg(1);
  if (!civil && !p.up) {
    const sway = Math.sin(ph) * 5 * m; const bx = 40 + sway;
    line(c, [[24, hipY - 9], [bx - 3, -22]], 4.4, INK); line(c, [[24, hipY - 9], [bx - 3, -22]], 2.6, '#a9784a');
    poly(c, [[bx - 7, -22], [bx + 3, -22], [bx + 12, 0], [bx - 14, 0]]); paint(c, hgrad(c, bx - 14, bx + 12, '#d8bd72', '#b8964f'), 2);
    for (let i = -2; i <= 2; i++) line(c, [[bx - 1 + i * 2, -20], [bx - 1 + i * 5, -2]], 1, 'rgba(110,80,30,.55)');
    rrect(c, bx - 8, -26, 12, 6, 2); paint(c, '#7b7f86', 1.6);
  }
  arm(1, true);
  c.restore();
  const neckY = hipY - 40; const tilt = f * m * 0.06 + Math.sin(ph * 2) * 0.025 * m + (p.hurt ? Math.sin(p.t * 34) * 0.14 : 0) + (p.air ? -f * 0.05 : 0);
  c.save(); c.translate(f * 2.5, neckY + (p.crouch ? 3 : 0)); c.rotate(tilt);
  c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
  if (head && head.complete && head.naturalWidth) {
    if (p.ghost) {
      c.drawImage(head, -30, -74, HEAD_DRAW_W, HEAD_DRAW_H);
    } else {
      const prepared = getOutlinedHead(head);
      if (prepared !== head) {
        c.drawImage(prepared, -30 - HEAD_PAD, -74 - HEAD_PAD, HEAD_DRAW_W + HEAD_PAD * 2, HEAD_DRAW_H + HEAD_PAD * 2);
      } else {
        c.drawImage(head, -30, -74, HEAD_DRAW_W, HEAD_DRAW_H);
      }
    }
  } else { ell(c, 0, -30, 20, 26); paint(c, '#d3a17d', 2.4); }
  if (!civil) {
    // A compact field cap gives the army silhouette a clear chapter-two identity
    // while leaving the player's uploaded portrait readable.
    c.save(); c.scale(f, 1);
    c.beginPath(); c.moveTo(-21, -61); c.quadraticCurveTo(-19, -79, 0, -79); c.quadraticCurveTo(18, -78, 21, -61); c.quadraticCurveTo(2, -56, -21, -61); c.closePath(); paint(c, grad(c, -79, -58, '#899657', '#586537'), 2.2);
    ell(c, 0, -61, 25, 4.5); paint(c, '#4b5730', 2);
    star(c, 0, -68, 5.5, 0, '#e4bd59');
    c.restore();
  }
  c.restore();
  c.save(); c.scale(f, 1);
  if (civil) {
    ell(c, 0, neckY + 7, 17, 8); paint(c, '#2a7f89', 2);
    ell(c, 0, neckY + 8, 11, 4.4); c.fillStyle = '#1f5f68'; c.fill();
  } else {
    poly(c, [[-9, neckY - 1], [0, neckY + 11], [9, neckY - 1]]); paint(c, '#9aa764', 1.8);
    poly(c, [[-14, neckY + 1], [-4, neckY + 10], [-9, neckY + 14]]); paint(c, '#a8b574', 1.6);
    poly(c, [[14, neckY + 1], [4, neckY + 10], [9, neckY + 14]]); paint(c, '#a8b574', 1.6);
  }
  // Victor's signature red scarf (flows with movement)
  const scarfWave = Math.sin(p.t * 6) * 2 + m * 3;
  ell(c, 0, neckY + 3, 15, 6.5); paint(c, grad(c, neckY - 3, neckY + 9, '#e0453a', '#b02a20'), 2);
  line(c, [[-11, neckY + 1], [11, neckY + 1]], 1.6, 'rgba(255,255,255,.35)');
  c.beginPath(); c.moveTo(9, neckY + 6); c.quadraticCurveTo(20 + scarfWave, neckY + 16, 15 + scarfWave, neckY + 30); c.quadraticCurveTo(9 + scarfWave, neckY + 24, 5, neckY + 12); c.closePath();
  paint(c, grad(c, neckY + 6, neckY + 30, '#d63a2e', '#a02318'), 1.8);
  line(c, [[13 + scarfWave, neckY + 28], [16 + scarfWave, neckY + 33]], 1.4, '#7c1a12');
  c.restore();
  if (p.hurt) for (let i = 0; i < 3; i++) { const a = p.t * 7 + (i * TAU) / 3; star(c, Math.cos(a) * 23, neckY - 68 + Math.sin(a) * 6, 6.5, a); }
  c.restore();
}

/* =====================================================================
   Civilians, friends, the barber and the clerk
   ===================================================================== */
export type FolkKind = 'clerk' | 'mother' | 'friend' | 'friend2' | 'friend3' | 'shop' | 'elder' | 'barber';
export interface FolkPose { facing: number; walk: number; moving: number; t: number; stunned: boolean; alert: boolean; raise?: number; talk?: boolean; laugh?: boolean; reach?: number; sprite?: HTMLImageElement | null; walkSprite?: HTMLImageElement | null; spriteFacing?: 1 | -1 }
const FOLK: Record<FolkKind, { skin: string; top: string; top2: string; pants: string; scale: number }> = {
  clerk: { skin: '#e0ad88', top: '#f1ecd9', top2: '#d6cfb6', pants: '#555a66', scale: 1.06 },
  mother: { skin: '#e2ae86', top: '#c8587f', top2: '#a8456a', pants: '#a8456a', scale: 1.0 },
  friend: { skin: '#d3a17d', top: '#e5883f', top2: '#c8702e', pants: '#3f5f8e', scale: 1.04 },
  friend2: { skin: '#d9a882', top: '#58a06b', top2: '#418456', pants: '#6a5a49', scale: 1.03 },
  friend3: { skin: '#dfb08b', top: '#4f7cc4', top2: '#3d63a3', pants: '#3f4350', scale: 1.05 },
  shop: { skin: '#d9a37b', top: '#6e8bb0', top2: '#587599', pants: '#5d5a52', scale: 1.05 },
  elder: { skin: '#d8a98a', top: '#8d7a5a', top2: '#74634a', pants: '#4f4a42', scale: 0.98 },
  barber: { skin: '#dcaa84', top: '#f7f4ea', top2: '#dcd6c4', pants: '#3a3f4a', scale: 1.06 },
};
const FOLK_PROPORTIONS: Record<FolkKind, { torso: number; headX: number; headY: number }> = {
  clerk: { torso: 39, headX: 20, headY: 21 }, mother: { torso: 43, headX: 19, headY: 22 },
  friend: { torso: 39, headX: 18.5, headY: 21 }, friend2: { torso: 42, headX: 20, headY: 20.5 },
  friend3: { torso: 38, headX: 19, headY: 20 }, shop: { torso: 43, headX: 21, headY: 22 },
  elder: { torso: 37, headX: 18.5, headY: 21 }, barber: { torso: 40, headX: 19, headY: 21 },
};

export function drawFolk(c: C, kind: FolkKind, x: number, feet: number, p: FolkPose, extra = 1) {
  const st = FOLK[kind]; const proportions = FOLK_PROPORTIONS[kind]; const isF = kind === 'friend' || kind === 'friend2' || kind === 'friend3';
  const walking = p.moving > 0.15; const painted = walking && p.walkSprite ? p.walkSprite : p.sprite;
  const frame = ((Math.floor(p.walk / Math.PI) % 2) + 2) % 2 as 0 | 1;
  const sf = p.spriteFacing ?? SPRITE_FACING[kind] ?? 1;
  if (!p.stunned && drawPaintedCharacter(c, painted, x, feet, 148 * st.scale * extra, p.facing, sf, p.t, painted === p.walkSprite ? frame : undefined)) return;
  c.save(); c.translate(x, feet); c.scale(st.scale * extra, st.scale * extra);
  const f = p.facing < 0 ? -1 : 1; const m = p.stunned ? 0 : p.moving; const ph = p.walk;
  const hipY = p.stunned ? -22 : -33 - Math.abs(Math.sin(ph)) * 2 * m;
  const shoe = kind === 'mother' ? '#7a5a46' : kind === 'elder' ? '#4a3d32' : isF ? '#f1ece0' : '#2b2823';
  c.save(); c.scale(f, 1);
  const foot = (side: number): [number, number] => {
    if (p.stunned) return [side * 11, 0];
    const q = ph + (side > 0 ? 0 : Math.PI);
    return [side * 7 + Math.sin(q) * 11 * m, -Math.max(0, Math.cos(q)) * 7 * m];
  };
  const leg = (side: number) => {
    const [fx, fy] = foot(side); const k = ik(side * 7, hipY, fx, fy, 16.5, 16.5, -1);
    limb(c, [[side * 7, hipY], [k.kx, k.ky], [k.fx, k.fy]], 12.5, kind === 'mother' ? '#e2ae86' : side > 0 ? st.pants : st.top2);
    boot(c, k.fx, k.fy, shoe);
  };
  const arm = (side: number, near: boolean) => {
    const sx = side * 19, sy = hipY - 37; let hx = sx + side * 2 + Math.sin(ph + (near ? 0 : Math.PI)) * 7 * m, hy = sy + 25;
    if (near) {
      if (isF) { hx = 20; hy = hipY - 30; }
      if (kind === 'clerk') { hx = 22; hy = hipY - 28; }
      if (kind === 'shop') { hx = 20; hy = hipY - 24; }
      if (kind === 'elder') { hx = 14; hy = hipY - 14; }
      if (kind === 'mother') { hx = 18; hy = hipY - 26; }
      if (kind === 'barber') { hx = 20 + (p.reach ? p.reach * 0.5 : 0); hy = hipY - 34 - (p.reach ? 40 + Math.sin(p.t * 22) * 3 : 0); }
      if (p.talk || p.laugh) hy -= Math.abs(Math.sin(p.t * (p.laugh ? 12 : 6))) * 8;
      if (p.raise) { hx = 6 + (1 - p.raise) * 16; hy = hipY - 44 - p.raise * 70; }
    } else if (p.raise && p.raise > 0.5 && isF) { hx = -14; hy = hipY - 100 - Math.sin(p.t * 9) * 8; }
    if (p.stunned) { hx = sx + side * 4; hy = sy + 26; }
    const e = ik(sx, sy, hx, hy, 14, 14, 1);
    limb(c, [[sx, sy], [e.kx, e.ky], [e.fx, e.fy]], 11, near ? st.top : st.top2);
    skinHand(c, e.fx, e.fy, st.skin, 5);
    return e;
  };
  leg(-1); arm(-1, false);
  const tw = proportions.torso, ty = hipY - 43;
  tunic(c, 0, ty, tw, 47, st.top, st.top2);
  if (kind === 'clerk') {
    poly(c, [[-9, ty + 1], [0, ty + 12], [9, ty + 1]]); paint(c, '#fffdf4', 1.6);
    poly(c, [[-2.5, ty + 10], [2.5, ty + 10], [4, ty + 34], [0, ty + 40], [-4, ty + 34]]); paint(c, '#b3392f', 1.6);
    rrect(c, 7, ty + 14, 11, 11, 2); paint(c, 'rgba(0,0,0,.10)', 1.4);
    for (const px of [10, 14]) line(c, [[px, ty + 14], [px, ty + 8]], 2, px === 10 ? '#2e4fa3' : '#c33');
    rrect(c, -16, ty + 20, 12, 8, 1.6); paint(c, '#fff', 1.4); line(c, [[-14, ty + 24], [-7, ty + 24]], 1.1, '#99a');
    rrect(c, -tw / 2 - 1, hipY - 3, tw + 2, 6, 2); paint(c, '#2c2b2a', 1.8);
  } else if (kind === 'friend') {
    rrect(c, -13, hipY - 24, 26, 14, 5); paint(c, '#c8702e', 1.8);
    line(c, [[-4, ty + 6], [-5, ty + 22]], 1.8, '#f4efe0'); line(c, [[5, ty + 6], [6, ty + 22]], 1.8, '#f4efe0');
  } else if (kind === 'friend2') {
    line(c, [[0, ty + 4], [0, ty + 46]], 2, '#e8f0e0'); for (const sx of [-14, 4]) { rrect(c, sx, hipY - 26, 11, 11, 2); paint(c, 'rgba(0,0,0,.14)', 1.6); }
    poly(c, [[-9, ty + 1], [0, ty + 10], [9, ty + 1]]); paint(c, '#f0f4e8', 1.5);
  } else if (kind === 'friend3') {
    rrect(c, -tw / 2, ty + 14, tw, 8, 2); c.fillStyle = '#f4f0e4'; c.fill(); rrect(c, -tw / 2, ty + 28, tw, 5, 2); c.fillStyle = '#e8c55a'; c.fill();
    ell(c, 0, ty + 7, 8, 3.4); paint(c, '#3d63a3', 1.5);
  } else if (kind === 'barber') {
    for (let i = 0; i < 3; i++) { ell(c, 0, ty + 12 + i * 11, 1.9, 1.9); c.fillStyle = '#a9a38c'; c.fill(); }
    poly(c, [[-9, ty + 1], [0, ty + 9], [9, ty + 1]]); paint(c, '#fffdf4', 1.5); poly(c, [[-5, ty + 7], [5, ty + 7], [0, ty + 14]]); paint(c, '#b3392f', 1.4);
    rrect(c, -16, ty + 24, 11, 8, 1.6); paint(c, '#fff', 1.4); line(c, [[-13, ty + 21], [-13, ty + 28]], 1.6, '#3a3f4a');
  } else if (kind === 'shop') {
    rrect(c, -15, ty + 12, 30, 37, 8); paint(c, '#fdfaf0', 2); rrect(c, -8, ty + 28, 16, 10, 2); paint(c, '#ebe5d2', 1.5);
    line(c, [[-15, ty + 14], [-22, ty + 6]], 2, INK); line(c, [[15, ty + 14], [22, ty + 6]], 2, INK);
  } else if (kind === 'elder') {
    for (let i = 0; i < 4; i++) { ell(c, 0, ty + 8 + i * 10, 1.9, 1.9); c.fillStyle = '#3d3326'; c.fill(); }
    poly(c, [[-10, ty + 1], [0, ty + 9], [10, ty + 1]]); paint(c, '#f1ead2', 1.6);
  } else {
    rrect(c, -14, ty + 20, 28, 28, 8); paint(c, '#fff3d6', 2); rrect(c, -8, ty + 30, 16, 9, 3); paint(c, '#f0e0b8', 1.5);
    for (const [fx, fy] of [[-26, 10], [-22, 24], [24, 14], [26, 30], [-30, 34]] as const) { ell(c, fx * 0.62, ty + fy, 2.4, 2.4); c.fillStyle = '#fff3d6'; c.fill(); }
  }
  leg(1);
  if (kind === 'mother') {
    poly(c, [[-22, hipY - 4], [22, hipY - 4], [28, -13], [-28, -13]]); paint(c, grad(c, hipY, -13, '#c8587f', '#a8456a'), 2.4);
    for (const [fx, fy] of [[-14, -22], [4, -18], [16, -26], [-2, -32], [-20, -34]] as const) { ell(c, fx, fy, 2.6, 2.6); c.fillStyle = '#ffd9a0'; c.fill(); }
  }
  const near = arm(1, true);
  if (kind === 'clerk') {
    const r = p.raise ?? 0;
    c.save(); c.translate(near.fx, near.fy);
    rrect(c, -4, -26 - r * 4, 8, 26, 3); paint(c, '#7a5232', 1.8); rrect(c, -12, -4, 24, 11, 3); paint(c, '#2e2b2a', 2); rrect(c, -10, 5, 20, 3, 1); c.fillStyle = r > 0 ? '#2f9a5b' : '#c43a30'; c.fill();
    c.restore();
  }
  if (kind === 'mother') {
    c.save(); c.translate(near.fx + 3, near.fy - 4); c.rotate(p.raise ? -1.35 : -0.3);
    ell(c, 0, 0, 19, 7.4); paint(c, '#3d93d8', 2); ell(c, 7, -2, 10, 5.4); paint(c, '#2a6fa8', 1.8); ell(c, -8, 0, 4, 2.2); c.fillStyle = '#cfe8f9'; c.fill();
    c.restore();
  }
  if (isF && !(p.raise && p.raise > 0.5)) {
    c.save(); c.translate(near.fx + 3, near.fy);
    ell(c, 0, 4, 9, 2.6); paint(c, '#f6e7c6', 1.4); rrect(c, -5, -13, 10, 17, 3); paint(c, 'rgba(255,255,255,.65)', 1.8);
    rrect(c, -4, -7, 8, 10, 2); c.fillStyle = '#b3541f'; c.fill();
    for (const s of [-2, 2]) { c.beginPath(); c.moveTo(s, -16); c.quadraticCurveTo(s + 3 * Math.sin(p.t * 3), -22, s, -27); c.lineWidth = 2; c.strokeStyle = 'rgba(255,255,255,.75)'; c.stroke(); }
    c.restore();
  }
  if (kind === 'shop') {
    c.save(); c.translate(near.fx + 8, near.fy - 6); c.rotate(-0.35);
    ell(c, 0, 0, 21, 6.6); paint(c, hgrad(c, -21, 21, '#c28d4e', '#a8763b'), 2); for (let i = -2; i <= 2; i++) line(c, [[i * 7, -3], [i * 7 + 3, 3]], 1.2, 'rgba(110,70,30,.5)');
    c.restore();
  }
  if (kind === 'elder') {
    line(c, [[near.fx, near.fy + 2], [near.fx + 5, 0]], 4.6, INK); line(c, [[near.fx, near.fy + 2], [near.fx + 5, 0]], 2.6, '#9a6b3a');
    c.beginPath(); c.arc(near.fx - 3, near.fy + 2, 5, Math.PI, Math.PI * 2); c.lineWidth = 4.6; c.strokeStyle = INK; c.stroke(); c.lineWidth = 2.6; c.strokeStyle = '#9a6b3a'; c.stroke();
  }
  const hy = hipY - 62 + (p.stunned ? 2 : 0) + ((p.talk || p.laugh) ? Math.sin(p.t * (p.laugh ? 16 : 10)) * 1.4 : 0); const tilt = p.stunned ? 0.35 * Math.sin(p.t * 4) : Math.sin(ph * 2) * 0.03 * m + (p.laugh ? Math.sin(p.t * 9) * 0.07 : 0);
  c.save(); c.translate(2, hy); c.rotate(tilt);
  if (kind === 'mother') { ell(c, -5, 2, 25, 27); paint(c, '#3f7fa8', 2.2); for (const [dx, dy] of [[-16, 6], [-20, -6], [-12, 16], [-8, -18]] as const) { ell(c, dx, dy, 2, 2); c.fillStyle = '#f3e9c6'; c.fill(); } }
  else ell(c, -17, 2, 4.2, 6), paint(c, st.skin, 2);
  skin(c, 0, 0, proportions.headX, proportions.headY, st.skin);
  ell(c, 12, 7, 5.4, 3.6); c.fillStyle = 'rgba(224,80,70,.28)'; c.fill();
  const look = p.alert ? 1.8 : 1;
  for (const ex of [3, 15]) {
    if (p.stunned) { c.beginPath(); for (let a = 0; a < 15; a += 0.4) c.lineTo(ex + Math.cos(a + p.t * 8) * (a * 0.32), -2 + Math.sin(a + p.t * 8) * (a * 0.32)); c.lineWidth = 1.5; c.strokeStyle = INK; c.stroke(); }
    else if (p.laugh) { c.beginPath(); c.arc(ex, -1, 4.2, Math.PI * 1.1, Math.PI * 1.9); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke(); }
    else { pieEye(c, ex, -2, 4.8, 5.6, look); }
  }
  const brow = p.alert && !p.stunned ? 3.6 : 0.6;
  line(c, [[-1, -9 - brow * 0.4], [7, -7.5 + brow * 0.4]], 3.2, INK); line(c, [[11, -7.5 + brow * 0.4], [20, -9.5 - brow * 0.4]], 3.2, INK);
  ell(c, 22, 5, 3.9, 3.6); paint(c, '#cc8765', 1.8);
  if (p.stunned) { ell(c, 12, 14, 3.2, 3.8); c.fillStyle = '#6a2c28'; c.fill(); }
  else if (p.laugh) { ell(c, 13, 13, 6.4, 4.6 + Math.abs(Math.sin(p.t * 14)) * 2); c.fillStyle = '#6a2c28'; c.fill(); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke(); ell(c, 13, 15.4, 3.4, 1.8); c.fillStyle = '#e8778a'; c.fill(); }
  else if (p.talk) { ell(c, 13, 12, 4.6, 1.6 + Math.abs(Math.sin(p.t * 11)) * 3.4); c.fillStyle = '#6a2c28'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke(); }
  else if (kind === 'mother' || isF) { c.beginPath(); c.arc(13, 11, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.lineWidth = 2; c.strokeStyle = '#6a2c28'; c.stroke(); }
  if (kind === 'clerk') {
    c.beginPath(); c.moveTo(-16, -13); c.quadraticCurveTo(0, -26, 17, -14); c.lineWidth = 3.4; c.strokeStyle = '#3b3328'; c.lineCap = 'round'; c.stroke();
    ell(c, -17, -2, 4.4, 8); c.fillStyle = '#3b3328'; c.fill();
    for (const gx of [3, 15]) { ell(c, gx, -2, 7.6, 7.8); c.lineWidth = 2; c.strokeStyle = '#2b2a26'; c.stroke(); } line(c, [[9, -2], [9.5, -2]], 2, '#2b2a26');
    c.beginPath(); c.moveTo(9, 10); c.bezierCurveTo(12, 8, 20, 8, 23, 10); c.bezierCurveTo(20, 13, 12, 13, 9, 11); c.closePath(); paint(c, '#3b3328', 1.5);
  } else if (kind === 'mother') {
    c.beginPath(); c.moveTo(-20, -4); c.bezierCurveTo(-20, -31, 20, -31, 21, -6); c.bezierCurveTo(14, -15, -4, -15, -20, -4); c.closePath(); paint(c, '#3f7fa8', 2.2);
    for (const [dx, dy] of [[-8, -20], [2, -23], [11, -19], [-14, -12]] as const) { ell(c, dx, dy, 2, 2); c.fillStyle = '#f3e9c6'; c.fill(); }
  } else if (kind === 'friend') {
    c.beginPath(); c.moveTo(-21, -3); c.bezierCurveTo(-26, -30, 8, -40, 24, -17); c.bezierCurveTo(14, -20, 3, -17, -3, -11); c.bezierCurveTo(-8, -8, -14, -7, -21, -3); c.closePath(); paint(c, '#1e1b1a', 2.2);
    c.beginPath(); c.arc(8, 12, 15, 0.2, 2.9); c.lineWidth = 3; c.strokeStyle = 'rgba(30,25,22,.5)'; c.stroke();
  } else if (kind === 'friend2') {
    for (let i = 0; i < 6; i++) { ell(c, -15 + i * 7.4, -17 - (i % 2) * 3.2, 7.6, 7.6); paint(c, '#4a2f1c', 2); }
    for (const gx of [3, 15]) { ell(c, gx, -2, 7.6, 7.8); c.lineWidth = 2.2; c.strokeStyle = '#2b2a26'; c.stroke(); } line(c, [[9, -2], [9.5, -2]], 2, '#2b2a26');
  } else if (kind === 'friend3') {
    c.beginPath(); c.arc(1, -13, 21, Math.PI * 1.04, Math.PI * 1.96); c.lineTo(21, -12); c.closePath(); paint(c, '#d8b93a', 2.2);
    rrect(c, -36, -16, 20, 6, 3); paint(c, '#b89a22', 2); ell(c, 2, -22, 3.6, 3.6); paint(c, '#fff3b0', 1.5);
    for (let i = 0; i < 10; i++) { ell(c, 2 + i * 1.9, 15 + (i % 3) * 1.4, 0.9, 0.9); c.fillStyle = 'rgba(40,30,24,.7)'; c.fill(); }
  } else if (kind === 'barber') {
    c.beginPath(); c.moveTo(-20, -6); c.bezierCurveTo(-22, -32, 18, -34, 22, -10); c.bezierCurveTo(10, -18, -6, -14, -20, -6); c.closePath(); paint(c, '#1b1816', 2.2);
    c.beginPath(); c.moveTo(6, 9); c.bezierCurveTo(8, 6, 20, 6, 24, 9); c.bezierCurveTo(30, 6, 33, 12, 28, 15); c.bezierCurveTo(22, 11, 14, 14, 6, 12); c.closePath(); paint(c, '#1b1816', 1.8);
  } else if (kind === 'shop') {
    c.beginPath(); c.moveTo(6, 9); c.bezierCurveTo(8, 4, 24, 4, 26, 9); c.bezierCurveTo(28, 6, 33, 11, 28, 14); c.bezierCurveTo(22, 11, 14, 14, 6, 12); c.closePath(); paint(c, '#3a2c22', 1.8);
    ell(c, 0, -15, 22, 9, -0.05); paint(c, '#8a6a45', 2.2); rrect(c, 8, -13, 24, 6, 3); paint(c, '#6f5435', 2);
  } else {
    ell(c, -16, -2, 6, 10); paint(c, '#f5f2ea', 1.8); ell(c, 8, 17, 13, 11); paint(c, '#f5f2ea', 1.8);
    for (const gx of [3, 15]) { ell(c, gx, -2, 7.6, 7.8); c.lineWidth = 2; c.strokeStyle = '#2b2a26'; c.stroke(); } line(c, [[9, -2], [9.5, -2]], 2, '#2b2a26');
    ell(c, 2, -19, 21, 6); paint(c, '#6d5a40', 2);
  }
  c.restore();
  c.restore();
  if (p.stunned) for (let i = 0; i < 3; i++) { const a = p.t * 6 + (i * TAU) / 3; star(c, Math.cos(a) * 24, hipY - 96 + Math.sin(a) * 6, 6, a); }
  else if (p.alert) { const bob = Math.sin(p.t * 9) * 2; rrect(c, -3.5, -176 + bob, 7, 17, 3.4); paint(c, '#e0453a', 2); ell(c, 0, -150 + bob, 3.8, 3.8); paint(c, '#e0453a', 2); }
  c.restore();
}

/* =====================================================================
   Projectiles (pink ones can be parried), telegraphs, vision cones, hazards, chasers
   ===================================================================== */
const PINK = '#ff8fc4';
export function drawProj(c: C, kind: string, x: number, y: number, t: number, pink = false) {
  c.save(); c.translate(x, y);
  if (pink) {
    const k = 0.5 + 0.5 * Math.sin(t * 12);
    const aura = c.createRadialGradient(0, 0, 4, 0, 0, 38 + k * 6); aura.addColorStop(0, 'rgba(255,140,200,.7)'); aura.addColorStop(1, 'rgba(255,140,200,0)');
    c.fillStyle = aura; c.beginPath(); c.arc(0, 0, 44, 0, TAU); c.fill();
  }
  if (kind === 'plane') {
    c.rotate(Math.sin(t * 8) * 0.06); poly(c, [[-24, 0], [14, -12], [6, 0], [14, 12]]); paint(c, pink ? '#ffc2dc' : '#fffdf2', 2); line(c, [[-24, 0], [6, 0]], 1.4, pink ? '#d96a9e' : '#b9b49e'); line(c, [[6, 0], [14, 12]], 1.2, pink ? '#d96a9e' : '#b9b49e');
    for (let i = 0; i < 3; i++) line(c, [[18 + i * 9, -3 + i * 3], [28 + i * 9, -3 + i * 3]], 1.6, 'rgba(255,255,255,.55)');
  } else if (kind === 'boot') {
    c.rotate(t * 7); c.scale(1.8, 1.8); boot(c, 0, 6, pink ? '#e0609e' : '#3a362f');
  } else if (kind === 'pot') {
    c.rotate(t * 5); rrect(c, -15, -9, 30, 21, 6); paint(c, pink ? '#ff9ac8' : grad(c, -9, 12, '#c9ccd2', '#7d818a'), 2.2);
    rrect(c, -17, -13, 34, 7, 3); paint(c, pink ? '#ffb7d8' : '#aeb2ba', 2); ell(c, 0, -16, 3.6, 3.6); paint(c, '#4a4d55', 1.6);
    for (const sx of [-19, 19]) { ell(c, sx, 0, 4, 6); paint(c, '#4a4d55', 1.6); }
  } else if (kind === 'folder') {
    c.rotate(Math.sin(t * 6) * 0.3 + t * 2); rrect(c, -17, -12, 34, 25, 3); paint(c, pink ? '#ffb2d6' : '#d9b36a', 2); rrect(c, -17, -15, 16, 6, 2); paint(c, pink ? '#ff8fc4' : '#c79a4c', 1.8);
    for (let i = 0; i < 3; i++) { rrect(c, -13 + i * 3, -9 - i * 2, 26, 16, 1); paint(c, '#fffdf4', 1.2); }
  } else if (kind === 'ladle') {
    c.rotate(t * 9); line(c, [[-28, 0], [18, 0]], 5.6, INK); line(c, [[-28, 0], [18, 0]], 3.2, '#b9bcc4'); ell(c, 24, 0, 11, 8); paint(c, grad(c, -8, 8, '#d7dae0', '#8e929b'), 2.2);
  } else if (kind === 'soup') {
    c.beginPath(); c.moveTo(-34, 0); c.bezierCurveTo(-28, -22, -8, -30, 8, -14); c.bezierCurveTo(16, -28, 30, -18, 34, 0); c.closePath(); paint(c, grad(c, -28, 0, '#e8a43c', '#b76a1e'), 2);
    for (let i = 0; i < 4; i++) { const by = -8 - ((t * 20 + i * 7) % 12); ell(c, -22 + i * 15, by, 3.4, 3.4); c.fillStyle = 'rgba(255,230,160,.8)'; c.fill(); c.lineWidth = 1.2; c.strokeStyle = INK; c.stroke(); }
  } else if (kind === 'ring') {
    const k = 0.5 + 0.5 * Math.sin(t * 14);
    for (const [rx, ry, col, lw] of [[20, 34, 'rgba(255,225,120,.95)', 6], [13, 24, 'rgba(255,255,255,.95)', 4]] as const) { ell(c, 0, 0, rx + k * 3, ry); c.lineWidth = lw; c.strokeStyle = col; c.stroke(); }
    ell(c, 0, 0, 20, 34); c.lineWidth = 1.8; c.strokeStyle = INK; c.stroke();
  } else if (kind === 'wave') {
    c.beginPath(); c.moveTo(-34, 0); c.bezierCurveTo(-28, -20, -10, -30, 6, -14); c.bezierCurveTo(14, -26, 30, -18, 34, 0); c.closePath(); paint(c, grad(c, -28, 0, '#3d5a9a', '#26385f'), 2);
    ell(c, -8, -12, 5, 3); c.fillStyle = 'rgba(255,255,255,.35)'; c.fill();
  } else if (kind === 'seal') {
    c.rotate(t * 8); ell(c, 0, 0, 14, 14); paint(c, '#4fb06b', 2); ell(c, 0, 0, 10, 10); c.lineWidth = 1.6; c.strokeStyle = 'rgba(255,255,255,.8)'; c.stroke(); line(c, [[-5, 0], [-1, 5], [6, -5]], 3, '#fff');
  } else if (kind === 'pillow') {
    c.rotate(t * 9); rrect(c, -15, -10, 30, 20, 8); paint(c, grad(c, -10, 10, '#ffffff', '#e8e4f0'), 2); line(c, [[-11, 0], [11, 0]], 1.4, '#b8b2cc'); for (const sx of [-15, 15]) line(c, [[sx, -6], [sx, 6]], 2.4, '#d6d0e6');
  } else if (kind === 'ex') {
    c.rotate(t * 5); const k = 1 + 0.12 * Math.sin(t * 20); c.scale(k, k);
    const g = c.createRadialGradient(0, 0, 4, 0, 0, 64); g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.4, 'rgba(255,214,90,.6)'); g.addColorStop(1, 'rgba(255,214,90,0)');
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, 64, 0, TAU); c.fill(); star(c, 0, 0, 32, 0, '#ffe27a'); star(c, 0, 0, 17, Math.PI / 5, '#fff7d0');
  }
  if (pink) { star(c, 0, -26 - Math.sin(t * 8) * 3, 7, t * 3, PINK); }
  c.restore();
}

export function drawWarn(c: C, w: { x: number; t: number; dur: number; kind: 'stamp' | 'boot' | 'tomato' }, g: number, time: number) {
  const wide = w.kind === 'stamp' ? 52 : 34; const k = Math.min(1, w.t / w.dur);
  c.save();
  if (w.t < w.dur) {
    const blink = 0.55 + 0.45 * Math.sin(time * 22);
    ell(c, w.x, g + 3, wide, 9); c.fillStyle = `rgba(224,69,58,${0.25 + k * 0.3})`; c.fill(); c.lineWidth = 3; c.strokeStyle = `rgba(224,69,58,${blink})`; c.setLineDash([8, 6]); c.stroke(); c.setLineDash([]);
    const fall = Math.max(0, (w.t - (w.dur - 0.4)) / 0.4);
    if (w.kind === 'stamp') {
      const y = -120 + fall * (g - 40 + 120);
      rrect(c, w.x - 7, y - 70, 14, 70, 5); paint(c, '#7a5232', 2); rrect(c, w.x - 38, y - 8, 76, 32, 7); paint(c, '#2e2b2a', 2.4); rrect(c, w.x - 33, y + 16, 66, 7, 3); c.fillStyle = '#c43a30'; c.fill();
    } else if (w.kind === 'tomato') {
      const y = -40 + fall * (g - 22 + 40); c.save(); c.translate(w.x, y); ell(c, 0, 0, 16, 15); paint(c, grad(c, -15, 15, '#ff6a4a', '#c8321f'), 2.2); poly(c, [[-9, -12], [0, -7], [9, -12], [3, -17], [-3, -17]]); paint(c, '#4fa04a', 1.8); ell(c, -5, -4, 4, 2.4, -0.5); c.fillStyle = 'rgba(255,255,255,.5)'; c.fill(); c.restore();
    } else { c.save(); c.translate(w.x, -40 + fall * (g - 14 + 40)); c.rotate(fall * 5 + 1); c.scale(1.8, 1.8); boot(c, 0, 6, '#3a362f'); c.restore(); }
  } else {
    const a = Math.max(0, 1 - (w.t - w.dur) / 0.3);
    c.globalAlpha = a; ell(c, w.x, g + 2, wide + 18 * (1 - a), 10); c.fillStyle = w.kind === 'stamp' ? '#c43a30' : w.kind === 'tomato' ? '#d6392a' : '#8a7a5a'; c.fill();
    for (let i = 0; i < 4; i++) star(c, w.x + (i - 1.5) * 26, g - 20 - (1 - a) * 30, 6, time * 5 + i);
  }
  c.restore();
}

export function drawCone(c: C, x: number, y: number, facing: number, range: number, level: number) {
  const f = facing < 0 ? -1 : 1; const ax = x + f * 14; const bx = x + f * range;
  const r = 255, gch = Math.round(214 - level * 140), b = Math.round(70 - level * 40);
  const gr = c.createLinearGradient(ax, 0, bx, 0); gr.addColorStop(0, `rgba(${r},${gch},${b},${0.55 + level * 0.25})`); gr.addColorStop(1, `rgba(${r},${gch},${b},0.10)`);
  c.fillStyle = gr; c.beginPath(); c.moveTo(ax, y); c.lineTo(bx, GROUND - 130); c.lineTo(bx, GROUND + 2); c.closePath(); c.fill();
  c.lineWidth = 2.2; c.strokeStyle = `rgba(${r},${Math.max(40, gch - 40)},${b},.85)`; c.beginPath(); c.moveTo(ax, y); c.lineTo(bx, GROUND - 130); c.moveTo(ax, y); c.lineTo(bx, GROUND + 2); c.stroke();
  c.fillStyle = `rgba(${r},${gch},${b},.38)`; c.beginPath(); c.ellipse(ax + f * (range * 0.5), GROUND + 4, range * 0.5, 7, 0, 0, TAU); c.fill();
}

export function drawHazard(c: C, h: Hazard, x: number, g: number, t: number, props?: PropSprites) {
  c.save();
  if (h.kind === 'spikes') {
    const spImg = props?.spikes;
    if (spImg?.complete && spImg.naturalWidth > 0) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      const sh = 30;
      const naturalTileW = sh * spImg.naturalWidth / spImg.naturalHeight;
      const tiles = Math.max(1, Math.round(h.w / Math.max(52, naturalTileW)));
      const tw = h.w / tiles;
      for (let i = 0; i < tiles; i++) c.drawImage(spImg, x + i * tw - 1, g - sh + 4, tw + 2, sh);
    } else {
      rrect(c, x, g - 5, h.w, 9, 2); paint(c, '#7d8088', 2);
      for (let i = 0; i < Math.floor(h.w / 16); i++) { const sx = x + i * 16 + 1; poly(c, [[sx, g - 5], [sx + 7, g - 26], [sx + 14, g - 5]]); paint(c, grad(c, g - 26, g - 5, '#e6e9ee', '#9ca0aa'), 1.8); }
    }
  } else if (h.kind === 'glass') {
    const glImg = props?.glass;
    if (glImg?.complete && glImg.naturalWidth > 0) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      const gh = 34;
      c.drawImage(glImg, x - 3, g - gh + 5, h.w + 6, gh);
    } else {
      rrect(c, x, g - 8, h.w, 11, 2); paint(c, '#bba98a', 2);
      for (let i = 0; i < Math.floor(h.w / 13); i++) { const sx = x + 3 + i * 13; const hh = 16 + hash(x + i) * 12; poly(c, [[sx, g - 8], [sx + 3 + hash(i + x) * 5, g - 8 - hh], [sx + 11, g - 8]]); paint(c, i % 2 ? '#4aa56c' : '#79cf98', 1.6); line(c, [[sx + 4, g - 11], [sx + 6, g - 8 - hh + 5]], 1, 'rgba(255,255,255,.7)'); }
    }
  } else {
    const wrImg = props?.wire;
    if (wrImg?.complete && wrImg.naturalWidth > 0) {
      c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      const wh = 34;
      c.drawImage(wrImg, x - 3, g - wh + 5, h.w + 6, wh);
    } else {
      const n = Math.max(3, Math.floor(h.w / 22));
      for (let i = 0; i < n; i++) { const cx = x + 11 + i * ((h.w - 22) / Math.max(1, n - 1)); ell(c, cx, g - 13, 12, 12); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); ell(c, cx, g - 13, 12, 12); c.lineWidth = 1.2; c.strokeStyle = '#a9adb6'; c.stroke(); line(c, [[cx - 7, g - 19], [cx + 6, g - 7]], 1.4, '#7d8088'); for (const [bx, by] of [[cx - 10, g - 17], [cx + 10, g - 9], [cx, g - 25]] as const) { line(c, [[bx - 3, by - 3], [bx + 3, by + 3]], 1.6, '#4a4d55'); line(c, [[bx + 3, by - 3], [bx - 3, by + 3]], 1.6, '#4a4d55'); } }
    }
  }
  void t; c.restore();
}

export function drawCrumble(c: C, x: number, y: number, w: number, h: number, touch: number, fall: number, t: number) {
  c.save();
  let dy = 0; let alpha = 1; let dx = 0;
  if (fall > 0) { const k = 2.6 - fall; dy = k * k * 260; alpha = Math.max(0, 1 - k * 1.6); }
  else if (touch > 0) dx = Math.sin(t * 70) * 2.2;
  c.globalAlpha = alpha; c.translate(dx, dy);
  rrect(c, x, y, w, h + 8, 6); paint(c, grad(c, y, y + h + 8, '#c9b58c', '#8f7a55'), 2.4);
  line(c, [[x + w * 0.3, y + 2], [x + w * 0.4, y + 9], [x + w * 0.34, y + h + 4]], 1.6, 'rgba(60,45,25,.7)'); line(c, [[x + w * 0.7, y + 3], [x + w * 0.62, y + 10]], 1.4, 'rgba(60,45,25,.6)');
  rrect(c, x + 2, y + 1, w - 4, 4, 2); c.fillStyle = 'rgba(255,248,225,.5)'; c.fill();
  c.restore();
}

export function drawStorm(c: C, edgeX: number, t: number) {
  const g = c.createLinearGradient(edgeX - 340, 0, edgeX + 40, 0);
  g.addColorStop(0, 'rgba(160,104,44,.97)'); g.addColorStop(0.55, 'rgba(194,138,70,.88)'); g.addColorStop(1, 'rgba(226,178,104,0)');
  c.fillStyle = g; c.fillRect(edgeX - 1200, 0, 1240, 480);
  c.lineCap = 'round';
  for (let i = 0; i < 26; i++) {
    const y = ((i * 53 + t * 40) % 520) - 20; const x = edgeX - 20 - ((i * 37 + t * 420) % 360); const len = 40 + (i % 5) * 18;
    c.strokeStyle = `rgba(255,236,190,${0.14 + (i % 4) * 0.06})`; c.lineWidth = 2 + (i % 3);
    c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + len * 0.4, y - 10, x + len * 0.7, y + 10, x + len, y); c.stroke();
  }
  for (let i = 0; i < 9; i++) {
    const x = edgeX - 30 - ((i * 71 + t * 300) % 300); const y = 60 + ((i * 83 + Math.sin(t * 2 + i) * 40) % 340); c.save(); c.translate(x, y); c.rotate(t * 5 + i);
    if (i % 3 === 0) { ell(c, 0, 0, 10, 6); paint(c, '#707f48', 1.6); } else if (i % 3 === 1) { rrect(c, -7, -9, 14, 18, 2); paint(c, '#fff3d0', 1.6); } else { ell(c, 0, 0, 6, 6); paint(c, '#c9a56a', 1.6); }
    c.restore();
  }
  c.fillStyle = 'rgba(120,76,30,.35)'; c.fillRect(0, GROUND - 6, edgeX, 8);
}

export function drawNpcPrompt(c: C, x: number, y: number, t: number, done: boolean, step = 0, total = 0) {
  const bob = Math.sin(t * 5) * 3;
  c.save(); c.translate(x, y + bob);
  rrect(c, -15, -15, 30, 28, 8); paint(c, done ? '#d8efd2' : '#fff6d6', 2.2);
  poly(c, [[-5, 12], [0, 20], [5, 12]]); paint(c, done ? '#d8efd2' : '#fff6d6', 2);
  c.fillStyle = done ? '#d8efd2' : '#fff6d6'; c.fillRect(-5, 11, 10, 3);
  if (done) line(c, [[-7, 0], [-2, 6], [8, -7]], 3.2, '#3d9a58'); else { c.fillStyle = '#4b4332'; c.font = '900 16px monospace'; c.textAlign = 'center'; c.fillText('E', 0, 6); }
  if (!done && total > 1) {
    const gap = 8;
    const x0 = -((total - 1) * gap) / 2;
    for (let i = 0; i < total; i++) {
      const filled = i < step;
      c.beginPath(); c.arc(x0 + i * gap, 28, 2.8, 0, Math.PI * 2);
      c.fillStyle = filled ? (i === total - 1 ? '#ff7ba0' : '#ffcf5c') : 'rgba(255,248,224,.55)';
      c.fill(); c.lineWidth = 1.1; c.strokeStyle = INK; c.stroke();
    }
  }
  c.restore();
}

export function drawHideRing(c: C, x: number, g: number, active: boolean, t: number) {
  c.save(); c.globalAlpha = active ? 0.9 : 0.45 + 0.2 * Math.sin(t * 4);
  ell(c, x, g + 4, 40, 8); c.lineWidth = 3; c.strokeStyle = active ? '#7be29c' : '#ffe9a0'; c.setLineDash(active ? [] : [7, 6]); c.stroke(); c.setLineDash([]);
  c.restore();
}

/* =====================================================================
   Collectibles: stamp, gift and the two ability pickups
   ===================================================================== */
export const NEW_ITEMS = new Set(['stamp', 'gift', 'double', 'dash']);
export function drawItem2(c: C, kind: string, x: number, y: number, t: number, i: number) {
  c.save(); c.translate(x, y);
  const big = kind === 'double' || kind === 'dash';
  const halo = c.createRadialGradient(0, 0, 2, 0, 0, big ? 48 : 34); halo.addColorStop(0, big ? 'rgba(160,230,255,.8)' : 'rgba(255,244,176,.65)'); halo.addColorStop(1, 'rgba(255,244,176,0)');
  c.fillStyle = halo; c.beginPath(); c.arc(0, 0, big ? 48 : 34, 0, TAU); c.fill();
  c.rotate(Math.sin(t * 2.2 + i) * 0.1);
  if (kind === 'stamp') {
    rrect(c, -4, -20, 8, 22, 3); paint(c, '#8a5a34', 1.8); rrect(c, -13, 0, 26, 12, 3); paint(c, '#2e2b2a', 2); rrect(c, -11, 10, 22, 5, 2); paint(c, '#c43a30', 1.6);
    ell(c, 14, 17, 7, 3); c.fillStyle = 'rgba(196,58,48,.55)'; c.fill();
  } else if (kind === 'gift') {
    rrect(c, -15, -6, 30, 22, 4); paint(c, grad(c, -6, 16, '#ef6f6a', '#c94b4a'), 2.2); rrect(c, -17, -12, 34, 9, 3); paint(c, '#f58a84', 2);
    line(c, [[0, -12], [0, 16]], 5, INK); line(c, [[0, -12], [0, 16]], 3, '#ffe89a'); ell(c, -5, -16, 6, 4.4, -0.5); paint(c, '#ffe89a', 1.8); ell(c, 5, -16, 6, 4.4, 0.5); paint(c, '#ffe89a', 1.8);
  } else if (kind === 'double') {
    rrect(c, -13, -4, 28, 14, 6); paint(c, grad(c, -4, 10, '#ffffff', '#dbe6f2'), 2.2); rrect(c, -14, 5, 30, 5, 2.4); paint(c, '#4a91cf', 1.6);
    for (const [wx, wy, a] of [[-15, -4, -0.9], [-17, 2, -0.4]] as const) { c.save(); c.translate(wx, wy); c.rotate(a + Math.sin(t * 9) * 0.12); ell(c, -10, 0, 12, 4.6); paint(c, '#ffffff', 1.8); c.restore(); }
    for (let k = 0; k < 2; k++) { ell(c, 0, 14 + k * 5 + ((t * 20) % 5), 10 - k * 3, 2); c.fillStyle = `rgba(160,230,255,${0.6 - k * 0.25})`; c.fill(); }
  } else {
    rrect(c, -9, -16, 18, 32, 7); paint(c, grad(c, -16, 16, '#43d1b9', '#1d8f86'), 2.2); rrect(c, -9, -16, 18, 7, 4); paint(c, '#c9d0d6', 1.8);
    poly(c, [[2, -8], [-5, 3], [0, 3], [-3, 12], [6, 0], [1, 0]]); paint(c, '#fff3a0', 1.6);
    for (let k = 0; k < 3; k++) line(c, [[-20 - k * 6, -8 + k * 8], [-12 - k * 6, -8 + k * 8]], 2.2, 'rgba(160,230,255,.8)');
  }
  c.restore();
}

/* =====================================================================
   Extra scenery props
   ===================================================================== */
export const NEW_DECOR = new Set<DecorKind>(['tree', 'bench', 'car', 'plant', 'cabinet', 'locker', 'desk', 'tank', 'antenna', 'kiosk', 'stall']);
export function drawDecor2(c: C, d: { kind: DecorKind; s?: number }, x: number, g: number, t: number) {
  const s = d.s ?? 1; c.save(); c.translate(x, g); c.scale(s, s);
  switch (d.kind) {
    case 'tree': {
      line(c, [[0, 0], [-4, -60], [3, -110]], 20, INK); line(c, [[0, 0], [-4, -60], [3, -110]], 15, '#9a7b52'); line(c, [[2, -78], [30, -108]], 10, INK); line(c, [[2, -78], [30, -108]], 6.4, '#9a7b52');
      for (const [bx, by, r, col] of [[-26, -128, 34, '#6c9a4a'], [20, -140, 38, '#7bab55'], [-2, -158, 36, '#8abb62'], [38, -116, 26, '#6c9a4a']] as const) { ell(c, bx + Math.sin(t * 1.4 + bx) * 1.5, by, r, r * 0.88); paint(c, col, 2.2); }
      for (const [bx, by] of [[-30, -138], [12, -156], [34, -124]] as const) { ell(c, bx, by, 5, 3.4); c.fillStyle = 'rgba(255,255,255,.2)'; c.fill(); }
      break;
    }
    case 'bench': { for (const lx of [-34, 28]) { rrect(c, lx, -22, 6, 22, 2); paint(c, '#4a4d55', 1.8); } rrect(c, -42, -30, 84, 9, 3); paint(c, grad(c, -30, -21, '#d8a964', '#b5853f'), 2.2); rrect(c, -42, -52, 84, 9, 3); paint(c, grad(c, -52, -43, '#d8a964', '#b5853f'), 2.2); line(c, [[-36, -43], [-36, -30]], 3, INK); line(c, [[36, -43], [36, -30]], 3, INK); break; }
    case 'car': {
      for (const wx of [-48, 46]) { ell(c, wx, -14, 15, 15); paint(c, '#2c2c30', 2.4); ell(c, wx, -14, 7, 7); paint(c, '#c9ccd3', 1.6); }
      c.beginPath(); c.moveTo(-82, -22); c.bezierCurveTo(-84, -44, -70, -48, -58, -48); c.lineTo(-38, -76); c.bezierCurveTo(-34, -82, -26, -82, -18, -82); c.lineTo(28, -82); c.bezierCurveTo(40, -82, 44, -76, 52, -60); c.lineTo(74, -52); c.bezierCurveTo(86, -48, 90, -38, 88, -22); c.closePath(); paint(c, grad(c, -82, -20, '#f6f2e6', '#d4cfbf'), 2.6);
      poly(c, [[-34, -50], [-22, -72], [-4, -72], [-4, -50]]); paint(c, '#a9d4e8', 2); poly(c, [[4, -50], [4, -72], [26, -72], [40, -50]]); paint(c, '#a9d4e8', 2);
      ell(c, 80, -34, 5, 4); paint(c, '#ffe9a0', 1.6); ell(c, -80, -34, 4, 3.4); paint(c, '#e0453a', 1.6); line(c, [[-16, -44], [-16, -26]], 1.6, 'rgba(60,50,40,.6)'); break;
    }
    case 'plant': { rrect(c, -15, -26, 30, 26, 5); paint(c, grad(c, -26, 0, '#c9744a', '#a85a35'), 2.4); rrect(c, -17, -30, 34, 8, 3); paint(c, '#d98660', 2); for (const [a, h] of [[-0.9, 54], [-0.4, 66], [0.05, 74], [0.5, 62], [0.95, 50]] as const) { c.save(); c.translate(0, -28); c.rotate(a + Math.sin(t * 1.5 + a) * 0.04); ell(c, 0, -h / 2, 8, h / 2); paint(c, '#4f9a55', 2); line(c, [[0, 0], [0, -h + 6]], 1.4, 'rgba(255,255,255,.35)'); c.restore(); } break; }
    case 'cabinet': { rrect(c, -26, -104, 52, 104, 4); paint(c, hgrad(c, -26, 26, '#8d9a8e', '#aebbaf'), 2.6); for (let i = 0; i < 4; i++) { rrect(c, -22, -100 + i * 25, 44, 21, 3); paint(c, 'rgba(255,255,255,.12)', 1.8); rrect(c, -8, -92 + i * 25, 16, 4, 1.6); c.fillStyle = '#4a5148'; c.fill(); rrect(c, -9, -96 + i * 25, 18, 6, 1); c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1; c.stroke(); } rrect(c, -16, -112, 32, 10, 2); paint(c, '#fffaf0', 1.6); rrect(c, 4, -122, 12, 14, 1); c.fillStyle = '#e8d2a0'; c.fill(); break; }
    case 'locker': { rrect(c, -28, -110, 56, 110, 4); paint(c, hgrad(c, -28, 28, '#7d8a96', '#a8b4bf'), 2.6); line(c, [[0, -110], [0, 0]], 2.2, INK); for (const sx of [-14, 14]) { for (let k = 0; k < 4; k++) line(c, [[sx - 8, -96 + k * 5], [sx + 8, -96 + k * 5]], 2, 'rgba(30,40,50,.55)'); rrect(c, sx + (sx < 0 ? 6 : -9), -52, 3.4, 16, 1.5); c.fillStyle = '#323a40'; c.fill(); } break; }
    case 'desk': { for (const lx of [-46, 40]) { rrect(c, lx, -50, 7, 50, 2); paint(c, '#6b4a2d', 1.8); } rrect(c, -54, -60, 108, 12, 4); paint(c, grad(c, -60, -48, '#b88550', '#8f6236'), 2.4); rrect(c, -34, -46, 48, 38, 3); paint(c, '#8f6236', 1.8);
      for (let i = 0; i < 4; i++) rrect(c, -30 + i * 6, -68 - i * 7, 38 - i * 4, 8, 1.4), paint(c, i % 2 ? '#fff6dc' : '#f1e8c4', 1.4);
      rrect(c, 22, -74, 10, 14, 2); paint(c, '#2e2b2a', 1.6); rrect(c, 20, -62, 14, 4, 1.6); c.fillStyle = '#c43a30'; c.fill(); break; }
    case 'tank': { for (const lx of [-34, 30]) line(c, [[lx, 0], [lx * 0.7, -48]], 6, INK); for (const lx of [-34, 30]) line(c, [[lx, 0], [lx * 0.7, -48]], 3.4, '#7c808a'); rrect(c, -44, -108, 88, 62, 14); paint(c, hgrad(c, -44, 44, '#a9b6c0', '#dce4ea'), 2.6); for (const ry of [-92, -66]) line(c, [[-44, ry], [44, ry]], 2, 'rgba(60,70,80,.6)'); rrect(c, -10, -118, 20, 12, 3); paint(c, '#7c808a', 2); break; }
    case 'antenna': { line(c, [[0, 0], [0, -118]], 4.4, INK); line(c, [[0, 0], [0, -118]], 2.4, '#8a8f98'); for (let i = 0; i < 4; i++) { const yy = -54 - i * 16; const w = 38 - i * 6; line(c, [[-w, yy], [w, yy]], 4.4, INK); line(c, [[-w, yy], [w, yy]], 2.2, '#b5bac2'); } ell(c, 20, -20, 15, 15); paint(c, '#e8e4d8', 2); ell(c, 20, -20, 5, 5); paint(c, '#7c808a', 1.6); break; }
    case 'kiosk': { rrect(c, -48, -88, 96, 88, 6); paint(c, grad(c, -88, 0, '#e8d6a8', '#c7b07a'), 2.6); rrect(c, -54, -108, 108, 24, 5); paint(c, '#d6453c', 2.4); for (let i = 0; i < 6; i++) { rrect(c, -54 + i * 18, -108, 9, 24, 1); c.fillStyle = '#fff5e0'; c.fill(); } rrect(c, -36, -70, 72, 34, 4); paint(c, '#2b2f36', 2); for (let i = 0; i < 5; i++) { rrect(c, -32 + i * 14, -66, 11, 26, 1.6); paint(c, ['#e8d085', '#e3705f', '#79b0d6', '#9cc78a', '#e8a85a'][i], 1.2); } break; }
    case 'stall': { for (const lx of [-50, 44]) { rrect(c, lx, -92, 6, 92, 2); paint(c, '#7a5232', 1.8); } poly(c, [[-62, -88], [62, -88], [70, -66], [-70, -66]]); paint(c, '#d6453c', 2.4); for (let i = 0; i < 5; i++) poly(c, [[-62 + i * 25, -88], [-62 + (i + 0.5) * 25, -88], [-70 + (i + 0.5) * 28, -66], [-70 + i * 28, -66]]), c.fillStyle = '#fff1d0', c.fill();
      rrect(c, -54, -30, 108, 30, 4); paint(c, '#a9744a', 2.2); for (let i = 0; i < 7; i++) { ell(c, -44 + i * 15, -36 + (i % 2) * 2, 9, 7); paint(c, ['#e8a23c', '#c8503a', '#7ea34a', '#e8c15a'][i % 4], 1.6); } break; }
    default: break;
  }
  c.restore();
}

/* =====================================================================
   Procedural night rooftops (no bitmap needed): sky, mountains, towers, lights
   ===================================================================== */
export function drawRooftops(c: C, w: number, cam: number, t: number) {
  const g = c.createLinearGradient(0, 0, 0, 480); g.addColorStop(0, '#1f1752'); g.addColorStop(0.5, '#6e2a74'); g.addColorStop(0.82, '#e8785a'); g.addColorStop(1, '#f6b36a');
  c.fillStyle = g; c.fillRect(-40, -40, w + 80, 560);
  for (let i = 0; i < 70; i++) { const sx = (hash(i * 3.1) * (w + 200) - cam * 0.02) % (w + 40); const sy = hash(i * 7.7) * 260; const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 1.6 + i)); c.fillStyle = `rgba(255,248,220,${a * (1 - sy / 300)})`; c.fillRect(sx, sy, i % 3 ? 1.6 : 2.6, i % 3 ? 1.6 : 2.6); }
  c.fillStyle = '#fff1c4'; c.beginPath(); c.arc(w * 0.78, 86, 26, 0, TAU); c.fill(); c.fillStyle = '#6e2a74'; c.beginPath(); c.arc(w * 0.78 + 11, 80, 24, 0, TAU); c.fill();
  const layer = (par: number, period: number, draw: (px: number, k: number) => void) => { const off = -((cam * par) % period); for (let k = -1; off + k * period < w + period; k++) draw(off + k * period, k); };
  layer(0.06, 900, (px) => { c.fillStyle = '#4a2b6e'; c.beginPath(); c.moveTo(px, 330); for (const [dx, dy] of [[90, 250], [170, 292], [260, 214], [340, 280], [450, 236], [560, 300], [660, 226], [780, 290], [900, 330]] as const) c.lineTo(px + dx, dy); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,230,230,.55)'; for (const [dx, dy] of [[260, 214], [450, 236], [660, 226]] as const) { c.beginPath(); c.moveTo(px + dx, dy); c.lineTo(px + dx - 20, dy + 26); c.lineTo(px + dx + 20, dy + 26); c.closePath(); c.fill(); } });
  layer(0.1, 1500, (px) => { c.fillStyle = '#3a2362'; rrect(c, px + 700, 120, 10, 210, 4); c.fill(); ell(c, px + 705, 126, 24, 12); c.fill(); ell(c, px + 705, 70, 7, 7); c.fill(); line(c, [[px + 705, 64], [px + 705, 40]], 2.4, '#3a2362'); });
  layer(0.16, 520, (px, k) => { for (let i = 0; i < 5; i++) { const bw = 60 + hash(k * 5 + i) * 50; const bh = 90 + hash(k * 9 + i * 3) * 130; const bx = px + i * 104; c.fillStyle = '#2d1c58'; c.fillRect(bx, 350 - bh, bw, bh + 70); for (let wy = 350 - bh + 10; wy < 340; wy += 16) for (let wx = bx + 8; wx < bx + bw - 8; wx += 14) if (hash(wx * 0.37 + wy) > 0.55) { c.fillStyle = 'rgba(255,214,120,.75)'; c.fillRect(wx, wy, 6, 8); } } });
  layer(0.32, 640, (px, k) => { for (let i = 0; i < 3; i++) { const bw = 140 + hash(k * 3 + i) * 80; const bx = px + i * 220; c.fillStyle = '#241747'; c.fillRect(bx, 330, bw, 160); ell(c, bx + bw * 0.3, 322, 22, 10); c.fillStyle = '#2f2058'; c.fill(); rrect(c, bx + bw * 0.62, 296, 30, 34, 5); c.fillStyle = '#2f2058'; c.fill(); for (let wx = bx + 12; wx < bx + bw - 14; wx += 30) { c.fillStyle = hash(wx + k) > 0.4 ? 'rgba(255,200,110,.85)' : 'rgba(255,200,110,.25)'; c.fillRect(wx, 360, 12, 18); } } });
  const lw = 260; const off = -((cam * 0.55) % lw);
  for (let x0 = off - lw; x0 < w + lw; x0 += lw) { c.beginPath(); c.moveTo(x0, 40); c.quadraticCurveTo(x0 + lw / 2, 96, x0 + lw, 40); c.lineWidth = 2; c.strokeStyle = 'rgba(25,15,50,.8)'; c.stroke(); for (let i = 1; i < 7; i++) { const q = i / 7; const bx = x0 + q * lw; const by = 40 + 4 * q * (1 - q) * 28; const a = 0.55 + 0.45 * Math.sin(t * 3 + i + x0); c.fillStyle = ['#ff6b6b', '#ffd56b', '#6bd6ff', '#9dff8a', '#ff9de6'][i % 5]; c.globalAlpha = a; c.beginPath(); c.arc(bx, by + 5, 4, 0, TAU); c.fill(); c.globalAlpha = 1; } }
}
