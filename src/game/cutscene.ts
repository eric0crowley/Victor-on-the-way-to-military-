import { GROUND } from './levels';
import { SCENES, type Actor, type Scene, type Shot } from './story';
import { drawFolk, drawHero, drawRooftops, type FolkKind } from './art2';
import { drawPerson } from './art';
import { drawPop, drawProp, drawStageFloor } from './art3';

export interface CutSnap { id: string; shot: number; total: number; card: string[] | null; who: string; text: string; heart: boolean }

export interface CutHost {
  heads: { before: HTMLImageElement; after: HTMLImageElement };
  images: Map<string, HTMLImageElement>;
  sfx: (name: string) => void;
  music: (key: string) => void;
  stopMusic: () => void;
  kick: (n: number) => void;
  flash: () => void;
  reduceMotion?: () => boolean;
  onSnap: (snap: CutSnap | null) => void;
  onEnd: (id: string) => void;
}

interface Bit { x: number; y: number; vx: number; vy: number; rot: number; vr: number; life: number; kind: 'hair' | 'confetti' | 'poof'; col: string; size: number }
const FOLK_KINDS = new Set(['mother', 'friend', 'friend2', 'friend3', 'shop', 'elder', 'barber', 'clerk']);
const CONFETTI = ['#ff6b6b', '#ffd56b', '#6bd6ff', '#9dff8a', '#ff9de6', '#ffffff'];

export class CutscenePlayer {
  active = false; id = ''; shot = 0; t = 0;
  private scene: Scene | null = null; private bits: Bit[] = []; private w = 1280; private swapped = false; private spawnAcc = 0; private replay = false;
  constructor(private host: CutHost) {}

  start(id: string, replay = false) {
    const scene = SCENES[id]; if (!scene) return;
    this.scene = scene; this.id = id; this.active = true; this.replay = replay;
    this.host.music(scene.theme); this.go(0);
  }
  get isReplay() { return this.replay; }
  private go(i: number) {
    if (!this.scene) return;
    if (i >= this.scene.shots.length) { this.finish(); return; }
    this.shot = i; this.t = 0; this.bits = []; this.swapped = false; this.spawnAcc = 0;
    const sh = this.scene.shots[i];
    if (sh.music) this.host.music(sh.music);
    if (sh.sfx) this.host.sfx(sh.sfx);
    if (sh.shake) this.host.kick(sh.shake);
    if (sh.flash) this.host.flash();
    this.emit();
  }
  advance() { if (this.active) this.go(this.shot + 1); }
  skip() { if (this.active) this.finish(); }
  private finish() {
    const id = this.id; this.active = false; this.scene = null; this.bits = [];
    this.host.stopMusic(); this.host.onSnap(null); this.host.onEnd(id);
  }
  private emit() {
    const sh = this.scene!.shots[this.shot];
    this.host.onSnap({ id: this.id, shot: this.shot, total: this.scene!.shots.length, card: sh.card ?? null, who: sh.sub?.who ?? '', text: sh.sub?.text ?? '', heart: !!sh.sub?.heart });
  }

  private hero(sh: Shot): { a: Actor; i: number } | null {
    const i = sh.actors?.findIndex((a) => a.k === 'hero') ?? -1;
    return i >= 0 ? { a: sh.actors![i], i } : null;
  }

  update(dt: number) {
    if (!this.active || !this.scene) return;
    this.t += dt;
    const sh = this.scene.shots[this.shot];
    const h = this.hero(sh);
    const frac = this.t / sh.dur;
    const calm = Boolean(this.host.reduceMotion?.());
    if (!calm && sh.fx?.includes('hair') && h && frac < (sh.swapAt ?? 1)) {
      this.spawnAcc += dt * 46;
      while (this.spawnAcc >= 1) {
        this.spawnAcc -= 1;
        const hx = this.w / 2 + h.a.x + 6; const hy = GROUND + (h.a.y ?? 0) - 118;
        this.bits.push({ x: hx + (Math.random() - 0.5) * 50, y: hy + (Math.random() - 0.5) * 16, vx: (Math.random() - 0.5) * 70, vy: -20 - Math.random() * 40, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 9, life: 1.8, kind: 'hair', col: '#2b211a', size: 5 + Math.random() * 4 });
      }
    }
    if (!calm && sh.fx?.includes('confetti')) {
      this.spawnAcc += dt * 55;
      while (this.spawnAcc >= 1) { this.spawnAcc -= 1; this.bits.push({ x: Math.random() * this.w, y: -10, vx: (Math.random() - 0.5) * 50, vy: 70 + Math.random() * 90, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 10, life: 5, kind: 'confetti', col: CONFETTI[Math.floor(Math.random() * CONFETTI.length)], size: 5 + Math.random() * 4 }); }
    }
    if (sh.swapAt !== undefined && h && !this.swapped && frac >= sh.swapAt) {
      this.swapped = true; this.host.sfx('poof'); this.host.kick(4); this.host.flash();
      const hx = this.w / 2 + h.a.x; const hy = GROUND + (h.a.y ?? 0) - 100;
      const count = calm ? 8 : 26;
      for (let i = 0; i < count; i++) { const a = Math.random() * 6.28; this.bits.push({ x: hx, y: hy, vx: Math.cos(a) * (60 + Math.random() * 120), vy: Math.sin(a) * (60 + Math.random() * 120) - 30, rot: 0, vr: 0, life: 0.9, kind: 'poof', col: '#f2ead8', size: 7 + Math.random() * 9 }); }
    }
    let write = 0;
    for (let i = 0; i < this.bits.length; i++) {
      const b = this.bits[i];
      b.x += b.vx * dt; b.y += b.vy * dt; b.vy += (b.kind === 'hair' ? 170 : b.kind === 'poof' ? 0 : 40) * dt; b.rot += b.vr * dt; b.life -= dt;
      if (b.kind === 'confetti') b.vx += Math.sin(this.t * 4 + b.rot) * 30 * dt;
      if (b.life > 0 && b.y < 520) this.bits[write++] = b;
    }
    this.bits.length = write;
    if (this.t >= sh.dur) this.go(this.shot + 1);
  }

  /* ---------------- drawing ---------------- */
  private bg(c: CanvasRenderingContext2D, w: number, sh: Shot) {
    const key = sh.bg ?? 'street';
    const img = this.host.images.get(key);
    if (img?.complete && img.naturalWidth) {
      c.fillStyle = '#d9c9a2'; c.fillRect(-40, -40, w + 80, 560);
      const bw = (img.naturalWidth / img.naturalHeight) * 480;
      if (key === 'barber' || key === 'kitchen' || bw >= w) {
        const sc = Math.max(1, w / bw); c.drawImage(img, (w - bw * sc) / 2, 480 - 480 * sc, bw * sc, 480 * sc); return;
      }
      const scroll = this.t * (sh.pan ?? 0) + 260; const first = Math.floor(scroll / bw);
      for (let k = first; k * bw - scroll < w + 40; k++) { c.save(); c.translate(k * bw - scroll + (k % 2 ? bw : 0), 0); c.scale(k % 2 ? -1 : 1, 1); c.drawImage(img, 0, 0, bw + 1, 480); c.restore(); }
      return;
    }
    if (key === 'rooftops') { drawRooftops(c, w, this.t * (sh.pan ?? 0), this.t); return; }
    c.fillStyle = '#d9c9a2'; c.fillRect(-40, -40, w + 80, 560);
  }

  private actor(c: CanvasRenderingContext2D, w: number, a: Actor, i: number, sh: Shot) {
    const t = this.t; const stopped = a.stopAt !== undefined && t >= a.stopAt;
    const px = w / 2 + a.x + (a.vx ?? 0) * Math.min(t, a.stopAt ?? 1e9);
    let anim = a.anim ?? 'idle'; if (stopped) anim = a.then ?? (anim === 'walk' ? 'idle' : anim);
    const s = a.s ?? 1; const face = a.face ?? 1; const speaking = sh.sub?.by === i;
    let y = GROUND + (a.y ?? 0);
    if (anim === 'laugh') y -= Math.abs(Math.sin(t * 13 + i * 1.7)) * 6;
    const walkPh = t * 11 + i * 1.3; const moving = anim === 'walk' ? 1 : 0;
    if (a.k === 'hero') {
      const f = this.host.heads;
      const head = a.head === 'after' ? f.after : a.head === 'swap' ? (t / sh.dur >= (sh.swapAt ?? 0.5) ? f.after : f.before) : f.before;
      const shock = anim === 'shock' ? Math.sin(t * 24) * 0.09 * Math.max(0, 1 - t / 1.4) + 0.05 : 0;
      const outfit = a.outfit ?? 'civil';
      drawHero(c, head, px, y, { facing: face, walk: walkPh, moving, crouch: anim === 'sit', air: false, vy: 0, stretch: shock, hurt: false, t, outfit, dashing: false, up: anim === 'cheer', bounce: anim === 'talk' ? Math.abs(Math.sin(t * 9)) * 1.4 : 0, bodySheet: this.host.images.get(outfit === 'civil' ? 'character:hero-civil' : 'character:hero-army') }, s);
      if (anim === 'shock' && t < 1.8) drawPop(c, 'shock', px, y - 170 * s, t);
    } else if (FOLK_KINDS.has(a.k)) {
      drawFolk(c, a.k as FolkKind, px, y, { facing: face, walk: walkPh, moving, t: t + i, stunned: false, alert: false, talk: anim === 'talk' || speaking, laugh: anim === 'laugh', raise: anim === 'cheer' ? 1 : 0, reach: a.reach, sprite: this.host.images.get(`character:${a.k}`), walkSprite: this.host.images.get(`character:${a.k}-walk`) }, s);
      if (anim === 'laugh' && (Math.floor(t * 1.5) + i) % 3 === 0) drawPop(c, 'laugh', px + 14, y - 150 * s - ((t * 22) % 12), t + i);
    } else {
      const personKey = a.k;
      drawPerson(c, personKey as 'sergeant' | 'officer' | 'cook', px, y, { facing: face, walk: walkPh, moving, t, stunned: false, alert: false, sprite: this.host.images.get(`character:${personKey}`), walkSprite: this.host.images.get(`character:${personKey}-walk`) }, s);
    }
  }

  draw(c: CanvasRenderingContext2D, w: number) {
    if (!this.active || !this.scene) return;
    this.w = w;
    const sh = this.scene.shots[this.shot];
    c.fillStyle = '#0a0a09'; c.fillRect(-40, -40, w + 80, 560);
    if (sh.card) {
      const g = c.createRadialGradient(w / 2, 240, 30, w / 2, 240, Math.max(w, 600) * 0.62); g.addColorStop(0, 'rgba(92,72,40,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-40, -40, w + 80, 560);
      return;
    }
    this.bg(c, w, sh);
    if (sh.tint) { c.fillStyle = sh.tint; c.fillRect(-40, -40, w + 80, 560); }
    if (sh.floor) drawStageFloor(c, w, sh.floor);
    const heads = this.host.heads;
    const zoom = Math.max(0.9, Math.min(1.3, w / 760));
    c.save(); c.translate(w / 2, GROUND); c.scale(zoom, zoom); c.translate(-w / 2, -GROUND);
    const prop = (p: NonNullable<Shot['props']>[number]) => drawProp(c, p.k, w / 2 + p.x + (p.vx ?? 0) * this.t, GROUND + (p.y ?? 0), this.t, { s: p.s, text: p.text, open: p.open, head: p.head ? heads[p.head] : null });
    if (sh.props) for (let i = 0; i < sh.props.length; i++) if (!sh.props[i].front) prop(sh.props[i]);
    sh.actors?.forEach((a, i) => {
      const px = w / 2 + a.x + (a.vx ?? 0) * Math.min(this.t, a.stopAt ?? 1e9);
      c.fillStyle = 'rgba(30,25,15,.28)'; c.beginPath(); c.ellipse(px, GROUND + (a.k === 'hero' && a.anim === 'sit' ? 0 : (a.y ?? 0)) + 1, 34 * (a.s ?? 1), 6, 0, 0, Math.PI * 2); c.fill();
      this.actor(c, w, a, i, sh);
    });
    if (sh.props) for (let i = 0; i < sh.props.length; i++) if (sh.props[i].front) prop(sh.props[i]);
    c.restore();
    this.bits.forEach((b) => {
      c.save(); c.translate(b.x, b.y); c.rotate(b.rot); c.globalAlpha = Math.min(1, b.life * 1.6);
      if (b.kind === 'hair') { c.strokeStyle = b.col; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-b.size, 0); c.quadraticCurveTo(0, -b.size * 0.8, b.size, 0); c.stroke(); }
      else if (b.kind === 'confetti') { c.fillStyle = b.col; c.fillRect(-b.size / 2, -b.size / 4, b.size, b.size / 2); }
      else { c.fillStyle = b.col; c.beginPath(); c.arc(0, 0, b.size * (1 + (1 - b.life) * 1.5), 0, Math.PI * 2); c.fill(); }
      c.restore();
    });
    c.fillStyle = '#050504'; c.fillRect(-40, -40, w + 80, 40 + 44); c.fillRect(-40, 480 - 44, w + 80, 90);
  }
}
