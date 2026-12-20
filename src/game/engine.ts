import { ENEMY_BOX, ENEMY_HP, GROUND, IMG, LEVELS, PATROL_SPEED, SIGHT, patrolX, persian, type Backdrop, type BossKind, type GroundStyle, type Level, type Platform } from './levels';
import { drawCat, drawCheckpoint, drawDecor, drawGoat, drawItem, drawPerson, drawPlatform, drawRat, drawSpring, drawZone, hash, INK } from './art';
import {
  NEW_DECOR, NEW_ITEMS, drawCone, drawCrumble, drawDecor2, drawFolk, drawHazard, drawHero, drawHideRing, drawItem2, drawNpcPrompt, drawProj, drawRooftops, drawStorm, drawWarn,
  type FolkKind,
} from './art2';
import { AudioEngine } from './audio';
import { BACKDROP_SURFACE, SPRITE_FACING } from './characterManifest';
import { addCameraShake, addCameraZoom, createCameraState, snapCamera, stepCamera, stepCameraJuice } from './camera';
import { overlapsGroundHazard } from './collision';
import { defaultComfort, triggerHaptic, type ComfortPrefs } from './comfort';
import { CutscenePlayer, type CutSnap } from './cutscene';
import { GhostRecorder, isGhostMode, sampleGhostAt, type GhostStore } from './ghost';
import { evaluateResults, nextRouteForLevel } from './progress';
import {
  PHYSICS,
  canLandOnSurface,
  damp,
  gravityForVerticalStep,
  isDropThroughPlatform,
  movementSubSteps,
  recoveryChaserX,
  shouldTriggerCheckpoint,
  stepHorizontalVelocity,
} from './traversal';

export type Phase = 'menu' | 'playing' | 'paused' | 'complete' | 'gameover' | 'cutscene';
export interface GameSnapshot {
  phase: Phase; level: number; lives: number; score: number; collected: number; total: number; sugar: number; sugarTotal: number; elapsed: number; message: string; progress: number;
  deaths: number; detect: number; boss: number; gap: number; double: boolean; dash: boolean; stars: number; hits: number;
  super: number; parries: number; banner: string; cut: CutSnap | null; grade: string; bossName: string;
  jumpReady: boolean; dashReady: boolean; throwReady: boolean; exReady: boolean; parryCue: boolean; dashCooldown: number; throwCooldown: number;
}

interface Particle { x: number; y: number; vx: number; vy: number; life: number; max: number; color: string; size: number; g?: number; grow?: number; a?: number }
interface Popup { x: number; y: number; text: string; life: number; max: number; color: string; size: number }
interface Light { x: number; y: number; r: number; warm: number }
type ProjKind = 'plane' | 'boot' | 'ring' | 'wave' | 'pot' | 'folder' | 'ladle' | 'soup';
interface Proj { kind: ProjKind; x: number; y: number; vx: number; vy: number; g: number; pink?: boolean }
interface Shot { x: number; y: number; vx: number; x0: number; big?: boolean; hit?: boolean }
interface Warn { x: number; t: number; dur: number; kind: 'stamp' | 'boot' | 'tomato'; fired: boolean }
interface Boss {
  kind: BossKind; hp: number; max: number; x: number; atk: string | null; atkT: number; atkEnd: number; cool: number; flash: number; dead: boolean; deadT: number;
  script: { t: number; fn: () => void }[]; last: string; raise: number; phase: number; shift: number;
}

const BASE: Record<Backdrop, string> = {
  street: '#f1d9a8', office: '#d7dcc3', bazaar: '#cfae7e', rooftops: '#2a2352', day: '#bfe0e8', barracks: '#e6dcc0', mountain: '#c3dde6', warehouse: '#cfc6a8', dusk: '#f0a77d', night: '#1d2b4a',
  kitchen: '#dbe7cd', barber: '#e8d8bd', training: '#ddb68f',
};
const GP: Record<GroundStyle, { a: string; b: string; lip: string; dark: string; spec: string }> = {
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
const FOLK_NPC: Record<string, FolkKind> = { mother: 'mother', friend: 'friend', friend2: 'friend2', friend3: 'friend3', shop: 'shop', elder: 'elder' };
const JUMP_KEYS = [' ', 'arrowup', 'w'];
const SHOOT_MODES = new Set(['boss', 'gun', 'run']);
const BOSS_SCALE: Record<BossKind, number> = { clerk: 1.9, chef: 1.85, sergeant: 1.8 };
const PROJ_BOX: Record<ProjKind, [number, number]> = { plane: [24, 11], boot: [16, 16], ring: [18, 34], wave: [32, 14], pot: [18, 14], folder: [18, 14], ladle: [30, 9], soup: [32, 14] };

function compactInPlace<T>(items: T[], keep: (item: T) => boolean): void {
  let write = 0;
  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (keep(item)) items[write++] = item;
  }
  items.length = write;
}

export class GameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private light: HTMLCanvasElement;
  private lightCtx: CanvasRenderingContext2D | null;
  private fireflySprite: HTMLCanvasElement | null = null;
  private vignetteCache: { key: string; width: number; gradient: CanvasGradient } | null = null;
  private minimapCache: { levelIndex: number; canvas: HTMLCanvasElement } | null = null;
  private comfort: ComfortPrefs = defaultComfort(false);
  private ghostRecorder = new GhostRecorder();
  private ghosts: GhostStore = {};
  private onGhostSave?: (levelIndex: number, elapsed: number, frames: readonly (readonly [number, number, 1 | -1])[]) => void;
  private observer: ResizeObserver;
  private width = 1280;
  private scale = 1;
  private frame = 0;
  private previousTime = 0;
  private accumulator = 0;
  private pauseDrawn = false;
  private time = 0;
  private lastEmit = 0;
  private seen = new Set<string>();
  private pressed = new Set<string>();
  private jumpBuffer = 0; private coyote = 0; private dashBuffer = 0; private dashTime = 0; private dashCd = 0; private dashUsed = false; private dashDir = 1; private airJumps = 0; private shotCd = 0; private attackPose = 0; private attackDuration = 0.16; private jumpCut = false;
  private dropThroughTimer = 0; private standingPlatform = -1; private standingPlatformY = 0;
  private pendingMessage: { text: string; delay: number; secs: number } | null = null;
  private cam = createCameraState(0);
  private get camera() { return this.cam.x; }
  private set camera(value: number) { this.cam.x = value; }
  private get shake() { return this.cam.shake; }
  private set shake(value: number) { this.cam.shake = value; }
  private get zoom() { return this.cam.zoom; }
  private set zoom(value: number) { this.cam.zoom = value; }
  private messageTime = 0; private invulnerable = 0; private hurtTimer = 0; private landSquash = 0; private walkPhase = 0; private checkpointX = 120; private stepAcc = 0; private hitsTaken = 0;
  private freeze = 0; private slow = 0; private flash = 0; private flashColor = '255,255,255'; private bannerT = 0;
  private reduceMotion = false;
  private motionQuery: MediaQueryList | null = null;
  private motionChange = (event: MediaQueryListEvent) => { this.reduceMotion = event.matches; if (this.reduceMotion) stepCameraJuice(this.cam, 1, true); this.pauseDrawn = false; };
  private collected = new Set<number>(); private sugarGot = new Set<number>(); private reached = new Set<number>(); private abilityGot = new Set<number>();
  private stunned = new Map<number, number>(); private springPulse = new Map<number, number>(); private ehp = new Map<number, number>(); private eflash = new Map<number, number>(); private dead = new Set<number>();
  private npcState = new Map<number, { line: number; done: boolean }>();
  private crumble = new Map<number, { touch: number; fall: number }>();
  private abilities = { double: false, dash: false };
  private detect = 0; private hidden = false; private deaths = 0;
  private chaserX = 0; private chaseT = 0;
  private boss: Boss | null = null; private bossRng = 1; private bossPattern = 0; private projs: Proj[] = []; private shots: Shot[] = []; private warns: Warn[] = [];
  private trail: { x: number; y: number; life: number; facing: number }[] = [];
  private particles: Particle[] = []; private popups: Popup[] = [];
  private images = new Map<string, HTMLImageElement>();
  private heads = { before: new Image(), after: new Image() };
  private friendName = 'رفیق';
  private player = { x: 120, y: GROUND, vx: 0, vy: 0, facing: 1, crouch: false, grounded: true };
  private cut: CutscenePlayer;
  audio = new AudioEngine();
  private onChange: (snapshot: GameSnapshot) => void;
  private onComplete: (level: number, score: number, stars: number, grade: string) => void;
  private onCutEnd: (id: string, replay: boolean) => void;
  private onNext?: (levelIndex: number) => void;
  state: GameSnapshot = {
    phase: 'menu', level: 0, lives: 3, score: 0, collected: 0, total: 4, sugar: 0, sugarTotal: 0, elapsed: 0, message: '', progress: 0, deaths: 0, detect: 0, boss: -1, gap: -1, double: false, dash: false,
    stars: 0, hits: 0, super: 0, parries: 0, banner: '', cut: null, grade: '', bossName: '', jumpReady: true, dashReady: false, throwReady: false, exReady: false, parryCue: false, dashCooldown: 0, throwCooldown: 0,
  };

  constructor(
    canvas: HTMLCanvasElement,
    onChange: (snapshot: GameSnapshot) => void,
    onComplete: (level: number, score: number, stars: number, grade: string) => void,
    onCutEnd: (id: string, replay: boolean) => void,
    onNext?: (levelIndex: number) => void,
    onGhostSave?: (levelIndex: number, elapsed: number, frames: readonly (readonly [number, number, 1 | -1])[]) => void,
  ) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d')!; this.onChange = onChange; this.onComplete = onComplete; this.onCutEnd = onCutEnd; this.onNext = onNext; this.onGhostSave = onGhostSave;
    this.light = document.createElement('canvas'); this.lightCtx = this.light.getContext('2d');
    this.initFireflySprite();
    if (typeof matchMedia === 'function') {
      this.motionQuery = matchMedia('(prefers-reduced-motion: reduce)');
      this.reduceMotion = this.motionQuery.matches;
      this.motionQuery.addEventListener('change', this.motionChange);
    }
    (Object.entries(IMG) as [Backdrop, string][]).forEach(([key, source]) => { const image = new Image(); image.src = source; this.images.set(key, image); });
    this.heads.before.src = '/images/head-smile.png'; this.heads.after.src = '/images/head-buzz.png';
    const characterAssets = [
      ['character:mother', '/images/characters/mother-illustrated-sprite.webp'],
      ['character:friend2', '/images/characters/friend-two-illustrated-sprite.webp'],
      ['character:friend2-walk', '/images/characters/friend-two-walk-sheet.webp'],
      ['character:cook-walk', '/images/characters/cook-walk-sheet.webp'],
      ['character:officer-walk', '/images/characters/officer-walk-sheet.webp'],
      ['character:clerk-walk', '/images/characters/clerk-walk-sheet.webp'],
      ['character:shop', '/images/characters/shopkeeper-illustrated-sprite.webp'],
      ['character:elder', '/images/characters/elder-illustrated-sprite.webp'],
      ['character:barber', '/images/characters/barber-illustrated-sprite.webp'],
      ['character:clerk', '/images/characters/clerk-illustrated-sprite.webp'],
      ['character:cook', '/images/characters/cook-illustrated-sprite.webp'],
      ['character:officer', '/images/characters/officer-illustrated-sprite.webp'],
      ['character:mother-walk', '/images/characters/mother-walk-sheet.webp'],
      ['character:friend', '/images/characters/friend-one-illustrated-sprite.webp'],
      ['character:friend-walk', '/images/characters/friend-one-walk-sheet.webp'],
      ['character:friend3', '/images/characters/friend-three-illustrated-sprite.webp'],
      ['character:friend3-walk', '/images/characters/friend-three-walk-sheet.webp'],
      ['character:sergeant', '/images/characters/sergeant-illustrated-sprite.webp'],
      ['character:sergeant-walk', '/images/characters/sergeant-walk-sheet.webp'],
      ['character:hero-civil', '/images/characters/hero-civil-sheet.webp'],
      ['character:hero-army', '/images/characters/hero-army-sheet.webp'],
      ['character:cat', '/images/characters/cat-illustrated-sprite.webp'],
    ];
    characterAssets.forEach(([key, source]) => { const image = new Image(); image.src = source; this.images.set(key, image); });
    this.cut = new CutscenePlayer({
      heads: this.heads, images: this.images,
      sfx: (name) => this.audio.sfx(name), music: (key) => this.audio.playTheme(key), stopMusic: () => this.audio.stopMusic(),
      kick: (n) => this.kick(n), flash: () => { this.flash = 0.5; this.flashColor = '255,244,214'; },
      reduceMotion: () => this.reduceMotion || this.comfort.reduceFlash,
      onSnap: (snap) => { this.state.cut = snap; this.emit(); },
      onEnd: (id) => { const replay = this.cut.isReplay; this.state = { ...this.state, phase: 'menu', cut: null }; this.emit(); this.onCutEnd(id, replay); },
    });
    this.state.sugarTotal = LEVELS[0].bonuses.length; this.state.total = LEVELS[0].npcs.length + LEVELS[0].pickups.length;
    this.observer = new ResizeObserver(this.resize); this.observer.observe(canvas);
    window.addEventListener('keydown', this.keyDown); window.addEventListener('keyup', this.keyUp); window.addEventListener('blur', this.blur); window.addEventListener('pointerdown', this.pointer);
    if (['localhost', '127.0.0.1'].includes(location.hostname)) (window as unknown as { __game?: GameEngine }).__game = this;
    this.resize();
    this.frame = requestAnimationFrame(this.loop);
  }

  private initFireflySprite() {
    try {
      const sprite = document.createElement('canvas');
      sprite.width = 24; sprite.height = 24;
      const ctx = sprite.getContext('2d');
      if (!ctx) return;
      const gl = ctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      gl.addColorStop(0, 'rgba(255,243,150,1)');
      gl.addColorStop(1, 'rgba(255,243,150,0)');
      ctx.fillStyle = gl;
      ctx.beginPath(); ctx.arc(12, 12, 12, 0, Math.PI * 2); ctx.fill();
      this.fireflySprite = sprite;
    } catch {
      this.fireflySprite = null;
    }
  }

  private resize = () => {
    const bounds = this.canvas.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(bounds.width * dpr); this.canvas.height = Math.round(bounds.height * dpr);
    // Half-resolution lighting mask slashes night-stage fill-rate cost by ~4x while keeping soft lamp falloff.
    this.light.width = Math.max(1, Math.round(this.canvas.width * 0.5));
    this.light.height = Math.max(1, Math.round(this.canvas.height * 0.5));
    this.width = bounds.width / bounds.height * 480; this.scale = bounds.height / 480 * dpr;
    this.vignetteCache = null;
    this.pauseDrawn = false;
  };

  private pointer = () => {
    this.audio.unlock();
    if (this.state.phase === 'menu' && !this.audio.current) this.audio.playTheme('title');
  };

  private inputKey(event: KeyboardEvent) {
    const physical: Record<string, string> = { KeyA: 'a', KeyD: 'd', KeyW: 'w', KeyS: 's', KeyE: 'e', KeyP: 'p', KeyF: 'f', KeyJ: 'j', KeyZ: 'z', KeyK: 'k', KeyX: 'x', Space: ' ' };
    return physical[event.code] || event.key.toLowerCase();
  }

  private keyDown = (event: KeyboardEvent) => {
    if (document.querySelector('[role="dialog"]') || /INPUT|TEXTAREA|SELECT/.test((event.target as HTMLElement)?.tagName)) return;
    const key = this.inputKey(event);
    if (this.state.phase === 'cutscene') {
      if (['enter', ' ', 'arrowright', 'arrowleft'].includes(key) && !(event.target as HTMLElement)?.closest('button')) { event.preventDefault(); if (!event.repeat) this.cut.advance(); }
      else if (key === 'escape') { event.preventDefault(); this.cut.skip(); }
      return;
    }
    if ((key === 'enter' || key === ' ') && (event.target as HTMLElement)?.closest('button, a')) return;
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'enter', 'escape', 'shift'].includes(key)) event.preventDefault();
    if (event.repeat) return;
    if (key === 'escape' || key === 'p') {
      if (this.state.phase === 'playing') this.pause(); else if (this.state.phase === 'paused') this.resume();
      return;
    }
    if (key === 'enter' && this.state.phase === 'menu') { if (this.state.level === 0 && !this.seen.has('prologue')) this.startCutscene('prologue'); else this.start(this.state.level); return; }
    if (key === 'enter' && this.state.phase === 'complete') {
      if (this.onNext) { this.onNext(this.state.level); return; }
      const route = nextRouteForLevel(this.state.level);
      if (route.kind === 'cutscene') this.startCutscene(route.id);
      else this.start(route.index);
      return;
    }
    this.setKey(key, true);
  };
  private keyUp = (event: KeyboardEvent) => this.setKey(this.inputKey(event), false);
  private blur = () => { this.pressed.clear(); if (this.state.phase === 'playing') this.pause(); };

  setKey(key: string, down: boolean) {
    if (down) {
      this.audio.unlock(); this.pressed.add(key);
      if (JUMP_KEYS.includes(key)) {
        const crouching = this.pressed.has('s') || this.pressed.has('arrowdown') || this.pressed.has('س');
        if (crouching && this.standingPlatform >= 0 && this.state.phase === 'playing' && !this.hidden) {
          const standing = LEVELS[this.state.level].platforms[this.standingPlatform];
          if (standing && isDropThroughPlatform(standing, GROUND)) {
            this.dropThroughTimer = 0.24;
            this.player.grounded = false;
            this.player.y += 4;
            this.player.vy = 95;
            this.standingPlatform = -1;
            this.coyote = 0;
            this.jumpBuffer = 0;
            return;
          }
        }
        this.jumpBuffer = PHYSICS.jumpBufferTime;
      }
      if (['shift', 'k', 'x'].includes(key)) this.dashBuffer = PHYSICS.dashBufferTime;
      if (key === 'e' || key === 'ث') this.interact();
    } else {
      if (this.pressed.delete(key) && JUMP_KEYS.includes(key) && !JUMP_KEYS.some((k) => this.pressed.has(k))) {
        if (!this.player.grounded && this.player.vy < 0) this.jumpCut = true;
      }
    }
  }

  setFaces(before: string, after: string, name: string) { this.heads.before.src = before; this.heads.after.src = after; this.friendName = name || 'رفیق'; }
  setSound(enabled: boolean) { this.audio.setEnabled(enabled); }
  setSeen(ids: string[]) { this.seen = new Set(ids); }
  setComfort(prefs: ComfortPrefs) { this.comfort = prefs; this.pauseDrawn = false; }
  setGhosts(store: GhostStore) { this.ghosts = store; }

  /* ---------------- flow ---------------- */
  startCutscene(id: string, replay = false) {
    this.pressed.clear(); this.boss = null; this.particles.length = 0; this.popups.length = 0; this.projs.length = 0; this.shots.length = 0; this.warns.length = 0;
    this.pendingMessage = null; this.accumulator = 0; this.pauseDrawn = false;
    this.state = { ...this.state, phase: 'cutscene', message: '', banner: '' };
    this.audio.unlock(); this.audio.pause(false);
    this.cut.start(id, replay); this.emit();
  }
  skipCutscene() { this.cut.skip(); }
  advanceCutscene() { this.cut.advance(); }

  start(levelIndex = 0) {
    const index = Math.max(0, Math.min(LEVELS.length - 1, levelIndex));
    const level = LEVELS[index];
    const total = level.pickups.length + level.npcs.length;
    this.state = {
      phase: 'playing', level: index, lives: 3, score: 0, collected: 0, total, sugar: 0, sugarTotal: level.bonuses.length, elapsed: 0, message: level.intro, progress: 0, deaths: 0, detect: 0, boss: -1, gap: -1, double: false, dash: false,
      stars: 0, hits: 0, super: 0, parries: 0, banner: '', cut: null, grade: '', bossName: level.boss?.name ?? '', jumpReady: true, dashReady: level.grants.includes('dash'), throwReady: SHOOT_MODES.has(level.mode), exReady: false, parryCue: false, dashCooldown: 0, throwCooldown: 0,
    };
    this.player = { x: level.startX, y: GROUND, vx: 0, vy: 0, facing: 1, crouch: false, grounded: true };
    snapCamera(this.cam, level.mode === 'boss' ? 0 : Math.max(0, Math.min(level.width - this.width, level.startX - this.width * 0.35)));
    this.collected.clear(); this.sugarGot.clear(); this.reached.clear(); this.abilityGot.clear(); this.stunned.clear(); this.springPulse.clear(); this.npcState.clear(); this.crumble.clear();
    this.ehp.clear(); this.eflash.clear(); this.dead.clear();
    this.abilities = { double: level.grants.includes('double'), dash: level.grants.includes('dash') };
    this.airJumps = this.abilities.double ? 1 : 0; this.dashUsed = false; this.dashTime = 0; this.dashCd = 0; this.dashBuffer = 0; this.shotCd = 0; this.attackPose = 0; this.attackDuration = 0.16; this.jumpCut = false;
    this.dropThroughTimer = 0; this.standingPlatform = -1; this.standingPlatformY = 0; this.pendingMessage = null; this.accumulator = 0; this.pauseDrawn = false;
    this.detect = 0; this.hidden = false; this.audio.setMuffled(false); this.deaths = 0; this.hitsTaken = 0; this.trail.length = 0; this.pressed.clear(); this.particles.length = 0; this.popups.length = 0; this.projs.length = 0; this.shots.length = 0; this.warns.length = 0;
    this.freeze = 0; this.slow = 0; this.flash = 0; this.stepAcc = 0; this.bannerT = 0;
    this.bossRng = (0x9e3779b9 ^ ((index + 1) * 0x85ebca6b)) >>> 0; this.bossPattern = 0;
    this.checkpointX = level.startX; this.messageTime = 6; this.invulnerable = 1; this.hurtTimer = 0; this.landSquash = 0; this.coyote = 0; this.jumpBuffer = 0;
    this.chaserX = level.startX - 560; this.chaseT = 0;
    this.ghostRecorder.reset();
    this.minimapCache = null;
    this.boss = level.boss ? { kind: level.boss.kind, hp: level.boss.hp, max: level.boss.hp, x: this.width - 190, atk: null, atkT: 0, atkEnd: 0, cool: 2.6, flash: 0, dead: false, deadT: 0, script: [], last: '', raise: 0, phase: 1, shift: 0 } : null;
    this.audio.unlock(); this.audio.pause(false); this.audio.playTheme(level.id);
    if (level.boss) { this.banner('ready', 1.9); this.audio.sfx('ready'); }
    this.emit();
  }

  select(levelIndex: number) {
    const level = LEVELS[levelIndex];
    this.state.level = levelIndex; this.state.total = level.pickups.length + level.npcs.length; this.state.sugarTotal = level.bonuses.length; this.state.bossName = level.boss?.name ?? ''; snapCamera(this.cam, 0); this.pauseDrawn = false; this.emit();
  }
  pause() { if (this.state.phase !== 'playing') return; this.state.phase = 'paused'; this.pressed.clear(); this.pauseDrawn = false; this.audio.pause(true); this.emit(); }
  resume() { if (this.state.phase !== 'paused') return; this.state.phase = 'playing'; this.pauseDrawn = false; this.previousTime = 0; this.accumulator = 0; this.audio.unlock(); this.audio.pause(false); this.emit(); }
  menu() {
    this.state = { ...this.state, phase: 'menu', lives: 3, score: 0, collected: 0, sugar: 0, elapsed: 0, progress: 0, message: '', deaths: 0, detect: 0, boss: -1, gap: -1, stars: 0, hits: 0, super: 0, parries: 0, banner: '', cut: null, grade: '' };
    this.pressed.clear(); snapCamera(this.cam, 0); this.boss = null; this.pendingMessage = null; this.accumulator = 0; this.pauseDrawn = false; this.audio.stopMusic(); this.audio.pause(false);
    if (this.audio.enabled) this.audio.playTheme('title');
    this.emit();
  }

  private say(message: string, secs = 4) { this.state.message = message; this.messageTime = secs; }
  private emit() { this.onChange({ ...this.state }); }
  private banner(kind: string, secs: number) { this.state.banner = kind; this.bannerT = secs; this.emit(); }
  private pop(x: number, y: number, text: string, color = '#ffe27a', size = 18) { this.popups.push({ x, y, text, life: 1.05, max: 1.05, color, size }); if (this.popups.length > 40) this.popups.shift(); }
  private kick(shake: number, freeze = 0, dirX = 1, dirY = 0.55) { addCameraShake(this.cam, shake, this.reduceMotion, dirX, dirY); this.freeze = Math.max(this.freeze, freeze); }

  /* ---------------- interaction, quests, finishing ---------------- */
  interact() {
    if (this.state.phase !== 'playing') return;
    const level = LEVELS[this.state.level]; const p = this.player;
    if (level.mode === 'boss') { this.fireEx(); return; }
    if (level.npcs.length) {
      let best = -1, dist = 95;
      level.npcs.forEach((npc, i) => { const d = Math.abs(p.x - npc.x); if (d < dist) { dist = d; best = i; } });
      if (best >= 0) { this.talk(best); this.emit(); return; }
    }
    if (level.mode !== 'escape' && p.x > level.width - 245) {
      if (this.state.collected >= this.state.total) this.finish();
      else this.say(`هنوز ${this.state.total - this.state.collected} ${level.itemName} مونده، ${this.friendName}!`);
    } else {
      const lines = [`${this.friendName}: من برای تجربه اومدم. تجربهٔ خوابِ کم!`, 'هم‌خدمتی: چای رو بردار، روحیه خودش برمی‌گرده!', 'گروهبان: با پرش از روی موانع رد شو، نه از روی قوانین!'];
      if (level.mode !== 'npc') this.say(lines[Math.floor(this.time) % lines.length]);
      this.audio.sfx('click');
    }
    this.emit();
  }

  private talk(index: number) {
    const level = LEVELS[this.state.level]; const npc = level.npcs[index];
    const st = this.npcState.get(index) ?? { line: 0, done: false };
    const text = npc.lines[Math.min(st.line, npc.lines.length - 1)];
    this.say(text, 8);
    this.audio.sfx('talk', index + st.line);
    if (text.startsWith('♥')) { this.pop(npc.x, GROUND - 190, '♥', '#ff8fb0', 26); this.burst(npc.x, GROUND - 150, 6, '#ff9db4'); }
    if (!st.done) {
      if (st.line >= npc.lines.length - 1) {
        st.done = true; this.collected.add(index); this.state.collected = this.collected.size; this.state.score += 200;
        this.burst(npc.x, GROUND - 90, 16, '#ff8fa8'); this.audio.sfx('npcDone'); this.pop(npc.x, GROUND - 170, `♥ +${persian(200)}`, '#ff9db4', 20);
        if (this.state.collected >= this.state.total) {
          this.pendingMessage = { text: 'همه رو دیدی! برو سمت ایستگاه و E رو بزن.', delay: 3.2, secs: 5 };
        }
      } else st.line++;
    } else st.line = (st.line + 1) % npc.lines.length;
    this.npcState.set(index, st);
  }

  private finish() {
    const level = LEVELS[this.state.level];
    const evalResult = evaluateResults(level, {
      elapsed: this.state.elapsed,
      sugar: this.state.sugar,
      sugarTotal: this.state.sugarTotal,
      lives: this.state.lives,
      hits: this.hitsTaken,
      deaths: this.deaths,
      parries: this.state.parries,
    });
    this.state.score += evalResult.bonusScore;
    this.state.stars = evalResult.stars; this.state.hits = this.hitsTaken; this.state.grade = evalResult.grade;
    this.state.phase = 'complete'; this.state.message = level.ending; this.state.banner = '';
    this.pendingMessage = null;
    this.audio.stopMusic(); this.audio.sfx('win');
    triggerHaptic('complete', this.comfort, this.reduceMotion);
    if (isGhostMode(level.mode)) {
      this.ghostRecorder.sample(0.1, this.player.x, this.player.y, this.player.facing);
      this.onGhostSave?.(this.state.level, this.state.elapsed, this.ghostRecorder.frames);
    }
    this.onComplete(this.state.level, this.state.score, this.state.stars, this.state.grade);
    this.burst(this.player.x, this.player.y - 70, 40); this.flash = 0.7; this.flashColor = '255,244,200'; addCameraZoom(this.cam, 0.03, this.reduceMotion); this.kick(4, 0, 0, -1);
    this.emit();
  }

  private gameOver() { this.state.phase = 'gameover'; this.state.banner = ''; this.pressed.clear(); this.audio.stopMusic(); this.audio.sfx('lose'); }

  /* ---------------- damage ---------------- */
  private immune() { return this.dashTime > 0 && LEVELS[this.state.level].mode === 'boss'; }
  private hurt() { if (this.immune()) return; if (LEVELS[this.state.level].mode === 'precision') this.die(); else this.damage(); }

  private die() {
    if (this.invulnerable > 0 && this.player.y < 560) return;
    this.deaths++; this.invulnerable = 0.5; this.audio.sfx('hurt'); this.kick(4); this.flash = 0.35; this.flashColor = '224,60,50';
    this.burst(this.player.x, this.player.y - 40, 16, '#ed7654');
    const p = this.player; p.x = this.checkpointX; p.y = GROUND - 30; p.vx = 0; p.vy = 0; this.dashTime = 0; this.dashUsed = false; this.crumble.clear();
    if (this.deaths % 4 === 1) this.say(['دوباره! این دفعه حتماً.', 'نزدیک بود، رفیق!', 'هر مرگ یه تجربه‌ست (و یه کم خنده).'][this.deaths % 3]);
    this.emit();
  }

  private damage(fall = false) {
    const level = LEVELS[this.state.level];
    if (level.mode === 'precision') { this.die(); return; }
    if (this.invulnerable > 0 && !fall) return;
    this.state.lives--; this.hitsTaken++; this.invulnerable = 2.2; this.hurtTimer = 1.2;
    this.audio.sfx('hurt'); this.kick(7, 0.09); this.flash = 0.5; this.flashColor = '224,60,50'; this.pop(this.player.x, this.player.y - 110, 'آخ!', '#ff7a66', 22);
    triggerHaptic('damage', this.comfort, this.reduceMotion);
    this.burst(this.player.x, this.player.y - 40, 12, '#ed7654');
    if (level.mode !== 'boss') this.say(['گروهبان: سرباز! با چشم باز هم می‌شه راه رفت!', 'یه چایی بخور، دوباره امتحان کن!', 'این یکی رو ندیدیم. ادامه بده، رفیق!'][this.state.lives % 3]);
    if (fall) {
      this.player.x = this.checkpointX; this.player.y = GROUND - 30; this.player.vy = 0; this.player.vx = 0;
      this.standingPlatform = -1;
      if (level.chase) this.chaserX = recoveryChaserX(this.chaserX, this.checkpointX);
    }
    else { this.player.vy = -290; this.player.vx = -this.player.facing * 160; }
    if (this.state.lives <= 0) this.gameOver();
    this.emit();
  }

  private caughtByChaser() {
    const level = LEVELS[this.state.level]; const p = this.player;
    this.state.lives--; this.hitsTaken++; this.invulnerable = 1.8; this.hurtTimer = 1;
    this.audio.sfx('hurt'); this.kick(9, 0.1); this.flash = 0.6; this.flashColor = '224,60,50'; this.burst(p.x, p.y - 40, 14, '#ed7654');
    this.say(level.chase?.kind === 'mother' ? 'مامان: گرفتمت! حالا یه نصیحت دیگه...' : 'طوفان بلعیدت! برگرد به ایست بازرسی.');
    if (this.state.lives <= 0) this.gameOver();
    else { p.x = this.checkpointX; p.y = GROUND - 30; p.vx = 0; p.vy = 0; this.chaserX = this.checkpointX - 560; }
    this.emit();
  }

  private platformY(platform: Platform) { return platform.y + (platform.kind === 'moving' ? Math.sin(this.time * 1.7 + platform.x) * 19 : 0); }

  /* ---------------- per-frame simulation ---------------- */
  private update(dt: number) {
    const level = LEVELS[this.state.level]; const mode = level.mode; const p = this.player;
    const arenaW = mode === 'boss' ? this.width : level.width;
    this.state.elapsed += dt;
    const locked = mode === 'boss' && this.state.elapsed < 1.7;
    this.invulnerable = Math.max(0, this.invulnerable - dt); this.hurtTimer = Math.max(0, this.hurtTimer - dt); this.landSquash = Math.max(0, this.landSquash - dt * 0.9);
    this.jumpBuffer = Math.max(0, this.jumpBuffer - dt); this.dashBuffer = Math.max(0, this.dashBuffer - dt); this.dashCd = Math.max(0, this.dashCd - dt); this.shotCd = Math.max(0, this.shotCd - dt); this.attackPose = Math.max(0, this.attackPose - dt);
    this.dropThroughTimer = Math.max(0, this.dropThroughTimer - dt);
    if (locked) { this.jumpBuffer = 0; this.dashBuffer = 0; }
    if (this.pendingMessage) {
      this.pendingMessage.delay -= dt;
      if (this.pendingMessage.delay <= 0) {
        const next = this.pendingMessage;
        this.pendingMessage = null;
        this.say(next.text, next.secs);
      }
    }
    this.messageTime -= dt;
    this.springPulse.forEach((value, key) => this.springPulse.set(key, Math.max(0, value - dt)));
    if (this.messageTime <= 0) this.state.message = '';
    p.crouch = this.pressed.has('s') || this.pressed.has('arrowdown') || this.pressed.has('س');
    const left = !locked && (this.pressed.has('arrowleft') || this.pressed.has('a') || this.pressed.has('ش'));
    const right = !locked && (this.pressed.has('arrowright') || this.pressed.has('d') || this.pressed.has('ی'));
    const holdingJump = JUMP_KEYS.some((k) => this.pressed.has(k));
    const onGround = p.grounded && p.y >= GROUND - 4;
    const inZone = (kinds: string[]) => onGround && level.zones.some((z) => kinds.includes(z.kind) && p.x > z.x + 6 && p.x < z.x + z.w - 6);
    const mud = inZone(['mud']); const slick = inZone(['soap', 'oil']);
    let speed = p.crouch ? PHYSICS.crouchSpeed : PHYSICS.walkSpeed; if (mud) speed *= PHYSICS.mudMultiplier;
    const target = (Number(right) - Number(left)) * speed;

    if (this.abilities.dash && this.dashBuffer > 0 && this.dashCd <= 0 && !this.dashUsed && this.dashTime <= 0) {
      this.dashDir = right && !left ? 1 : left && !right ? -1 : p.facing || 1;
      this.dashTime = PHYSICS.dashDuration; this.dashUsed = true; this.dashBuffer = 0;
      this.audio.sfx('dash'); triggerHaptic('dash', this.comfort, this.reduceMotion); this.burst(p.x, p.y - 40, 8, '#bff2ff'); this.kick(1.2, 0, this.dashDir, 0.2);
    }
    if (this.dashTime > 0) {
      this.dashTime -= dt; p.vx = this.dashDir * PHYSICS.dashSpeed; p.vy = 0; p.facing = this.dashDir;
      this.trail.push({ x: p.x, y: p.y, life: 0.3, facing: p.facing });
      if (this.trail.length > 14) this.trail.shift();
      this.particles.push({ x: p.x - this.dashDir * 20, y: p.y - 20 - Math.random() * 46, vx: -this.dashDir * 80, vy: 0, life: 0.3, max: 0.3, color: '#e6fbff', size: 2, g: 0, grow: 0, a: 0.8 });
      if (this.dashTime <= 0) { p.vx = this.dashDir * PHYSICS.dashExitSpeed; this.dashCd = mode === 'boss' ? PHYSICS.bossDashCooldown : PHYSICS.dashCooldown; }
    } else {
      p.vx = stepHorizontalVelocity(p.vx, target, dt, { grounded: p.grounded, slick });
    }
    compactInPlace(this.trail, (t) => { t.life -= dt; return t.life > 0; });
    if (Math.abs(p.vx) > 10) p.facing = Math.sign(p.vx);
    this.walkPhase += Math.abs(p.vx) * dt / 22;
    if (p.grounded) { this.coyote = PHYSICS.coyoteTime; this.airJumps = this.abilities.double ? 1 : 0; if (this.dashTime <= 0) this.dashUsed = false; } else this.coyote -= dt;

    // Allow responsive jump cancel near the end of a ground dash so dash-jumps over wide gaps feel crisp.
    const canDashJump = this.dashTime > 0 && this.dashTime <= PHYSICS.dashDuration - PHYSICS.dashJumpCancelAfter && this.coyote > 0;
    if (this.jumpBuffer > 0 && !p.crouch && (this.dashTime <= 0 || canDashJump)) {
      if (this.coyote > 0) {
        if (canDashJump) { this.dashTime = 0; this.dashCd = mode === 'boss' ? PHYSICS.bossDashCooldown : PHYSICS.dashCooldown; p.vx = this.dashDir * Math.max(PHYSICS.walkSpeed, PHYSICS.dashExitSpeed); }
        p.vy = PHYSICS.jumpVy; p.grounded = false; this.standingPlatform = -1; this.coyote = 0; this.jumpBuffer = 0; this.audio.sfx('jump'); triggerHaptic('jump', this.comfort, this.reduceMotion); this.dust(p.x, p.y, 5, 90);
      } else if (this.airJumps > 0) {
        p.vy = PHYSICS.doubleJumpVy; this.airJumps--; this.jumpBuffer = 0; this.audio.sfx('double');
        for (let i = 0; i < 8; i++) this.particles.push({ x: p.x + (i - 3.5) * 5, y: p.y - 4, vx: (i - 3.5) * 24, vy: 40 + Math.random() * 40, life: 0.5, max: 0.5, color: '#d9f4ff', size: 3 });
      }
    }
    if (this.jumpCut) {
      if (p.vy < PHYSICS.jumpCutThreshold && this.dashTime <= 0) p.vy *= PHYSICS.jumpCutMultiplier;
      this.jumpCut = false;
    }

    // Carry the player vertically with moving platforms before gravity/collision runs.
    if (p.grounded && this.standingPlatform >= 0) {
      const carried = level.platforms[this.standingPlatform];
      if (carried && carried.kind === 'moving') {
        const nextPy = this.platformY(carried);
        p.y += nextPy - this.standingPlatformY;
        this.standingPlatformY = nextPy;
      }
    }

    const wasGrounded = p.grounded;
    const prevFrameY = p.y;
    const maxX = mode === 'boss' && this.boss ? this.boss.x - 80 : arenaW - 70;
    const subSteps = movementSubSteps(p.vx, p.vy, dt);
    const subDt = dt / subSteps;
    let impact = 0;
    let groundedNow = false;
    let nextStandingPlatform = -1;
    let nextStandingPlatformY = 0;
    for (let s = 0; s < subSteps; s++) {
      const oldY = p.y;
      p.x = Math.max(30, Math.min(maxX, p.x + p.vx * subDt));
      if (this.dashTime <= 0) {
        p.vy = Math.min(PHYSICS.maxFallVy, p.vy + gravityForVerticalStep(p.vy, holdingJump) * subDt);
      }
      impact = Math.max(impact, p.vy);
      p.y += p.vy * subDt;
      groundedNow = false;
      nextStandingPlatform = -1;
      const overGap = level.gaps.some((gap) => p.x > gap.x + 8 && p.x < gap.x + gap.w - 8);
      if (!overGap && canLandOnSurface(oldY, p.y, GROUND, p.vy, this.dashTime > 0)) {
        p.y = GROUND; p.vy = 0; groundedNow = true;
      }
      for (let pi = 0; pi < level.platforms.length; pi++) {
        const platform = level.platforms[pi]; const cr = platform.kind === 'crumble' ? this.crumble.get(pi) : undefined;
        if (cr && cr.fall > 0) continue;
        if (this.dropThroughTimer > 0 && isDropThroughPlatform(platform, GROUND)) continue;
        const py = this.platformY(platform);
        if (p.x + PHYSICS.playerHalfWidth > platform.x && p.x - PHYSICS.playerHalfWidth < platform.x + platform.w) {
          if (canLandOnSurface(oldY, p.y, py, p.vy, this.dashTime > 0)) {
            p.y = py; p.vy = 0; groundedNow = true; nextStandingPlatform = pi; nextStandingPlatformY = py;
            if (platform.kind === 'crumble' && !cr) this.crumble.set(pi, { touch: 0.001, fall: 0 });
          } else if (platform.kind !== 'moving' && platform.kind !== 'crumble' && p.y > py + 15 && p.y - 65 < py + platform.h && p.y <= GROUND + 8) {
            if (p.vx > 0 && p.x < platform.x + platform.w / 2) p.x = platform.x - PHYSICS.playerHalfWidth;
            else if (p.vx < 0 && p.x > platform.x + platform.w / 2) p.x = platform.x + platform.w + PHYSICS.playerHalfWidth;
            p.vx = 0;
          }
        }
      }
    }
    p.grounded = groundedNow;
    this.standingPlatform = nextStandingPlatform;
    this.standingPlatformY = nextStandingPlatformY;

    this.crumble.forEach((st, key) => {
      if (st.fall > 0) { st.fall -= dt; if (st.fall <= 0) this.crumble.delete(key); }
      else if (st.touch > 0) { st.touch += dt; if (st.touch > 0.5) { st.touch = 0; st.fall = 2.6; this.audio.sfx('land'); this.kick(1.5, 0, 0, 1); } }
    });
    if (p.grounded && !wasGrounded && impact > 260) {
      this.landSquash = Math.min(0.2, impact / 3600); this.audio.sfx('land'); this.dust(p.x, p.y, impact > 700 ? 10 : 6, impact > 700 ? 190 : 120);
      if (impact > 760) this.kick(2.2, 0, 0, 1);
    }
    if (p.grounded && Math.abs(p.vx) > 170 && !p.crouch) {
      this.stepAcc += Math.abs(p.vx) * dt;
      if (this.stepAcc > 36) { this.stepAcc = 0; this.dust(p.x - p.facing * 8, p.y, 2, 55); this.audio.sfx('step', Math.floor(this.time * 9), BACKDROP_SURFACE[level.backdrop] ?? 'dirt'); }
    }
    level.springs.forEach((sx, index) => {
      if (p.grounded && p.y >= GROUND - 1 && p.y <= GROUND + 2 && Math.abs(p.x - sx) < 26 && !p.crouch) {
        p.vy = PHYSICS.springVy; p.grounded = false; this.dashUsed = false; this.airJumps = this.abilities.double ? 1 : 0; this.standingPlatform = -1;
        this.springPulse.set(index, 0.35); this.audio.sfx('spring'); this.burst(sx, GROUND - 10, 8, '#f6c35a'); this.kick(2, 0, 0, -1);
      }
    });
    if (p.y > 560) { if (mode === 'precision') this.die(); else this.damage(true); }
    if (this.state.phase !== 'playing') return;

    level.hazards.forEach((hazard) => {
      // Match collisions to the visible top and width of the drawn hazard.
      if (overlapsGroundHazard(p.x, p.y, hazard, GROUND)) this.hurt();
    });

    /* throwing pillows / stamps */
    if (SHOOT_MODES.has(mode) && !locked && (this.pressed.has('f') || this.pressed.has('j') || this.pressed.has('z')) && this.shotCd <= 0 && !(this.boss?.dead)) {
      this.shotCd = mode === 'boss' ? 0.24 : 0.27; this.attackPose = this.attackDuration = 0.16;
      this.shots.push({ x: p.x + 24 * (p.facing || 1), y: p.y - (p.crouch ? 28 : 56), vx: 720 * (p.facing || 1), x0: p.x }); this.audio.sfx('throw');
    }
    this.updateShots(dt, level);

    /* collectibles */
    level.pickups.forEach((item, index) => {
      if (this.collected.has(1000 + index)) return;
      if (Math.abs(p.x - item.x) < 34 && Math.abs(p.y - 46 - item.y) < 55) {
        this.collected.add(1000 + index); this.state.collected++; this.state.score += 150; this.burst(item.x, item.y, 14); this.audio.sfx('pickup', index);
        this.pop(item.x, item.y - 26, `+${persian(150)}`, '#ffe27a', 20);
        if (this.state.collected >= this.state.total && mode !== 'escape') this.say('همه‌چی جمع شد! برو سمت دروازهٔ خروج و E رو بزن.');
      }
    });
    level.abilities.forEach((ab, index) => {
      if (this.abilityGot.has(index)) return;
      if (Math.abs(p.x - ab.x) < 36 && Math.abs(p.y - 46 - ab.y) < 58) {
        this.abilityGot.add(index); this.abilities[ab.kind] = true; this.burst(ab.x, ab.y, 22, '#bff2ff'); this.audio.sfx('ability'); this.flash = 0.4; this.flashColor = '150,230,255'; addCameraZoom(this.cam, 0.025, this.reduceMotion);
        this.pop(ab.x, ab.y - 40, ab.kind === 'double' ? 'پرش دوم!' : 'دَش!', '#9be8ff', 24);
        this.say(ab.kind === 'double' ? 'کفش پرنده! حالا توی هوا یه بار دیگه Space بزن.' : 'انرژی‌زا! حالا با Shift یا K دَش کن (هر بار پرش، یک دَش).', 6);
      }
    });
    level.bonuses.forEach((bonus, index) => {
      if (this.sugarGot.has(index)) return;
      if (Math.abs(p.x - bonus.x) < 30 && Math.abs(p.y - 46 - bonus.y) < 50) {
        this.sugarGot.add(index); this.state.sugar = this.sugarGot.size; this.state.score += 50; this.burst(bonus.x, bonus.y, 7, '#fff6bb'); this.audio.sfx('sugar', index);
        this.pop(bonus.x, bonus.y - 20, `+${persian(50)}`, '#fff2a8', 13);
      }
    });
    level.checkpoints.forEach((cx) => {
      if (!this.reached.has(cx) && shouldTriggerCheckpoint(level.startX, p.x, p.y, GROUND, cx)) {
        this.reached.add(cx); this.checkpointX = cx; if (mode !== 'escape') this.say('ایست بازرسی ثبت شد!', 2.4); this.audio.sfx('checkpoint'); this.pop(cx, GROUND - 120, 'ایست بازرسی ✓', '#9cf0b4', 16);
      }
    });

    /* enemies */
    level.patrols.forEach((enemy, index) => {
      if (this.dead.has(index) || (this.stunned.get(index) || 0) > this.time) return;
      const box = ENEMY_BOX[enemy.kind]; if (mode === 'stealth' && box.sees) return;
      const ex = patrolX(enemy, index, this.time);
      if (Math.abs(p.x - ex) < box.w && p.y > GROUND - box.h + 8 && p.y < GROUND + 20) {
        if (p.vy > 60 && prevFrameY <= GROUND - box.h + 28) {
          this.stunned.set(index, this.time + 4); p.vy = -390; this.dashUsed = false; this.airJumps = this.abilities.double ? 1 : 0; this.state.score += 75;
          this.say(enemy.kind === 'cat' ? 'پیشی: میو! مسیر منو بستی!' : enemy.kind === 'goat' ? 'بز: بع‌ع‌ع! کی گفت اینجا جاده‌ست؟' : enemy.kind === 'rat' ? 'موش: جیک! من فقط دنبال نون بودم!' : 'گروهبان: کی چراغ رو خاموش کرد؟!');
          this.audio.sfx('stomp'); this.burst(ex, GROUND - box.h, 8, '#ffd84d'); this.kick(3, 0.05); this.pop(ex, GROUND - box.h - 14, `+${persian(75)}`, '#ffd06a', 17);
        } else this.hurt();
      }
    });

    /* stealth: sight cones, cover and the detection meter */
    if (mode === 'stealth') {
      const wasHidden = this.hidden;
      this.hidden = p.crouch && p.grounded && level.hides.some((h) => Math.abs(p.x - h.x) < 46);
      if (this.hidden !== wasHidden) this.audio.setMuffled(this.hidden);
      if (this.hidden && !wasHidden) this.burst(p.x, p.y - 50, 6, '#cde8c0');
      let seen = false;
      level.patrols.forEach((enemy, index) => {
        const box = ENEMY_BOX[enemy.kind]; if (!box.sees || (this.stunned.get(index) || 0) > this.time) return;
        const ex = patrolX(enemy, index, this.time); const facing = Math.cos(this.time * PATROL_SPEED[enemy.kind] + index) >= 0 ? 1 : -1;
        const dx = (p.x - ex) * facing; const range = SIGHT[enemy.kind];
        if (dx > 8 && dx < range && p.y > GROUND - 125 && !this.hidden && !(p.crouch && dx > range * 0.6)) seen = true;
      });
      const before = this.detect;
      this.detect = Math.max(0, Math.min(1, this.detect + (seen ? dt / 0.8 : -dt / 1.5)));
      if (before < 0.15 && this.detect >= 0.15) this.audio.sfx('alert');
      if (this.detect >= 1 && this.invulnerable <= 0) { this.detect = 0; this.say('دیده شدی! «سرباز، بیا اینجا ببینم!»'); this.damage(); }
    } else { this.detect = 0; this.hidden = false; }

    /* escape: something huge is behind you */
    if (level.chase) {
      this.chaseT += dt; const ch = level.chase; const sp = ch.from + (ch.to - ch.from) * Math.min(1, this.chaseT / ch.ramp);
      this.chaserX += sp * dt; this.state.gap = Math.max(0, p.x - this.chaserX);
      if (this.state.gap < 260 && !this.reduceMotion) this.shake = Math.max(this.shake, (260 - this.state.gap) / 130);
      if (p.x - this.chaserX < 70 && this.invulnerable <= 0) this.caughtByChaser();
      if (this.state.phase === 'playing' && p.x > level.width - 200) this.finish();
    } else this.state.gap = -1;

    if (mode === 'boss') this.bossUpdate(dt);

    let nearNpcX: number | null = null;
    if (mode === 'npc' && level.npcs.length) {
      let bestDist = 135;
      for (const npc of level.npcs) {
        const d = Math.abs(p.x - npc.x);
        if (d < bestDist) { bestDist = d; nearNpcX = npc.x; }
      }
    }
    stepCamera(this.cam, {
      mode,
      levelWidth: level.width,
      viewWidth: this.width,
      groundY: GROUND,
      playerX: p.x,
      playerY: p.y,
      playerVx: p.vx,
      playerFacing: p.facing,
      dashing: this.dashTime > 0,
      escapeActive: Boolean(level.chase),
      bossX: this.boss ? this.boss.x : null,
      nearNpcX,
      reduceMotion: this.reduceMotion,
    }, dt);
    this.state.progress = mode === 'boss' ? 0 : Math.min(1, p.x / (level.width - 140));
    if (isGhostMode(mode)) {
      this.ghostRecorder.sample(dt, p.x, p.y, p.facing);
    }
    if (!['boss', 'escape'].includes(mode) && p.x > level.width - 245 && !this.state.message) this.say(this.state.collected >= this.state.total ? 'رسیدی! برای پایان مأموریت E رو بزن.' : 'هنوز همه‌چیز رو جمع نکردی!');
    Object.assign(this.state, {
      detect: this.detect, deaths: this.deaths, double: this.abilities.double, dash: this.abilities.dash,
      boss: this.boss ? this.boss.hp / this.boss.max : -1, hits: this.hitsTaken,
      jumpReady: p.grounded || this.airJumps > 0,
      dashReady: this.abilities.dash && this.dashCd <= 0 && !this.dashUsed,
      throwReady: SHOOT_MODES.has(mode) && this.shotCd <= 0 && !(this.boss?.dead),
      exReady: mode === 'boss' && this.state.super >= 1 && !!this.boss && !this.boss.dead && !locked,
      parryCue: mode === 'boss' && this.projs.some((proj) => proj.pink && Math.abs(proj.x - p.x) < 190 && proj.y > p.y - 170 && proj.y < p.y + 35),
      dashCooldown: Math.max(0, this.dashCd), throwCooldown: Math.max(0, this.shotCd),
    });
    this.audio.intensity = mode === 'stealth' ? this.detect : level.chase ? Math.max(0, Math.min(1, 1 - this.state.gap / 520)) : mode === 'boss' && this.boss ? (this.boss.phase - 1) / 2 : 0;
  }

  /* ---------------- thrown pillows: hit enemies and bosses ---------------- */
  private updateShots(dt: number, level: Level) {
    const b = this.boss;
    const maxDist = level.mode === 'boss' ? 1600 : 640;
    const maxWorld = level.mode === 'boss' ? this.width + 80 : level.width + 80;
    compactInPlace(this.shots, (s) => {
      s.x += s.vx * dt;
      if (b && !b.dead && Math.abs(s.x - b.x) < (s.big ? 96 : 62) && s.y > GROUND - 215 && s.y < GROUND + 6) {
        if (s.big) { if (!s.hit) { s.hit = true; this.damageBoss(8); } return true; }
        this.damageBoss(1); return false;
      }
      if (level.mode !== 'boss') {
        for (let i = 0; i < level.patrols.length; i++) {
          if (this.dead.has(i)) continue;
          const en = level.patrols[i]; const box = ENEMY_BOX[en.kind]; const ex = patrolX(en, i, this.time);
          if (Math.abs(s.x - ex) < box.w + 6 && s.y > GROUND - box.h && s.y < GROUND + 10) {
            const hp = (this.ehp.get(i) ?? ENEMY_HP[en.kind]) - 1; this.ehp.set(i, hp); this.eflash.set(i, this.time + 0.12); this.audio.sfx('hit'); this.burst(s.x, s.y, 4, '#fff');
            if (hp <= 0) { this.dead.add(i); this.state.score += 100; this.burst(ex, GROUND - box.h / 2, 14, '#ffe9a8'); this.audio.sfx('stomp'); this.kick(3.2, 0.042); this.pop(ex, GROUND - box.h - 10, `+${persian(100)}`, '#ffd06a', 18); }
            return false;
          }
        }
      }
      return Math.abs(s.x - s.x0) < maxDist && s.x > -80 && s.x < maxWorld;
    });
  }

  /* ---------------- boss fights ---------------- */
  private fireEx() {
    const b = this.boss; const p = this.player; if (!b || b.dead || this.state.elapsed < 1.7) return;
    if (this.state.super < 1) { this.audio.sfx('click'); this.pop(p.x, p.y - 120, 'نوار ویژه کمه', '#ffd6a0', 13); return; }
    this.state.super -= 1; this.attackPose = this.attackDuration = 0.24; const f = p.facing || 1;
    this.shots.push({ x: p.x + 30 * f, y: p.y - 60, vx: 560 * f, x0: p.x, big: true });
    this.audio.sfx('ex'); this.kick(5); this.flash = 0.3; this.flashColor = '255,238,170'; this.emit();
  }

  private damageBoss(n: number) {
    const b = this.boss; if (!b || b.dead) return;
    b.hp = Math.max(0, b.hp - n); b.flash = 0.12; this.state.score += 10 * n; this.burst(b.x - 10, GROUND - 110, n > 1 ? 14 : 5, b.kind === 'clerk' ? '#79d98f' : '#ffffff');
    this.audio.sfx('bossHit'); this.kick(n > 1 ? 6 : 1.8, n > 1 ? 0.055 : 0.022);
    if (n === 1) this.state.super = Math.min(5, this.state.super + 0.045);
    if (b.hp <= 0) { this.bossDefeat(); return; }
    const np = this.bossPhase();
    if (np > b.phase) {
      b.phase = np; b.shift = 1.3; b.atk = null; b.script = []; b.cool = 1.6;
      this.banner(`p${np}`, 1.5); this.audio.sfx('ex'); this.kick(9, 0.12); this.flash = 0.5; this.flashColor = '255,230,200'; this.pop(b.x, GROUND - 250, `فاز ${persian(np)}!`, '#ff9a6a', 26);
    }
  }

  private bossUpdate(dt: number) {
    const b = this.boss; const p = this.player; if (!b) return;
    b.x = this.width - 190; b.flash = Math.max(0, b.flash - dt); b.shift = Math.max(0, b.shift - dt);
    b.raise = damp(b.raise, b.atk && !b.dead ? 1 : 0, 9, dt);
    if (b.dead) { b.deadT += dt; if (b.deadT > 2.0 && this.state.phase === 'playing') this.finish(); }
    else if (b.shift > 0) { /* transforming: no attacks */ }
    else if (this.state.elapsed >= 1.7 && !b.atk) { b.cool -= dt; if (b.cool <= 0) this.bossAttack(b.phase); }
    else if (b.atk) {
      b.atkT += dt;
      while (b.script.length && b.script[0].t <= b.atkT) b.script.shift()!.fn();
      if (!b.script.length && b.atkT > b.atkEnd) { b.atk = null; b.cool = [0, 1.7, 1.35, 1.0][b.phase]; }
    }
    const hb = { x0: p.x - 16, x1: p.x + 16, y0: p.y - (p.crouch ? 46 : 84), y1: p.y };
    compactInPlace(this.projs, (pr) => {
      pr.x += pr.vx * dt; pr.y += pr.vy * dt; pr.vy += pr.g * dt;
      const [rw, rh] = PROJ_BOX[pr.kind];
      if (pr.pink && !p.grounded && this.jumpBuffer > 0 && pr.x + rw + 22 > hb.x0 && pr.x - rw - 22 < hb.x1 && pr.y + rh + 22 > hb.y0 && pr.y - rh - 22 < hb.y1) {
        this.jumpBuffer = 0; p.vy = PHYSICS.parryVy; this.dashUsed = false; this.airJumps = this.abilities.double ? 1 : 0;
        this.state.super = Math.min(5, this.state.super + 1); this.state.parries++; this.invulnerable = Math.max(this.invulnerable, 0.35);
        this.audio.sfx('parry'); triggerHaptic('parry', this.comfort, this.reduceMotion); this.kick(2, 0.09, 0, -1); this.flash = 0.35; this.flashColor = '255,170,220'; this.burst(pr.x, pr.y, 16, '#ff9ccb'); this.pop(pr.x, pr.y - 30, 'پری!', '#ff9ccb', 22);
        return false;
      }
      if (!b.dead && pr.x + rw > hb.x0 && pr.x - rw < hb.x1 && pr.y + rh > hb.y0 && pr.y - rh < hb.y1) { this.hurt(); if (pr.kind !== 'ring' && pr.kind !== 'wave' && pr.kind !== 'soup') return false; }
      return pr.x > -80 && pr.y < GROUND + 24;
    });
    compactInPlace(this.warns, (w) => {
      w.t += dt;
      if (!w.fired && w.t >= w.dur) {
        w.fired = true; this.audio.sfx(w.kind === 'stamp' ? 'stamp' : 'stomp'); this.kick(w.kind === 'stamp' ? 6 : 3, 0, 0, 1); this.burst(w.x, GROUND - 10, 8, w.kind === 'tomato' ? '#e0452f' : '#c9b38a');
        if (!b.dead && Math.abs(p.x - w.x) < (w.kind === 'stamp' ? 52 : 34) && p.y > GROUND - (w.kind === 'stamp' ? 70 : 110)) this.hurt();
      }
      return w.t < w.dur + 0.35;
    });
    if (!b.dead && Math.abs(p.x - b.x) < 72 && p.y > GROUND - 150) this.hurt();
  }

  private bossPhase() { const b = this.boss!; return b.hp > b.max * 0.66 ? 1 : b.hp > b.max * 0.33 ? 2 : 3; }

  private nextBossRandom() {
    let x = this.bossRng >>> 0;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    this.bossRng = x >>> 0;
    return this.bossRng / 4294967296;
  }

  private bossAttack(phase: number) {
    const b = this.boss!; const p = this.player;
    const pools: Record<BossKind, string[][]> = {
      clerk: [['planes', 'stamp'], ['planes', 'stamp', 'wave', 'paper'], ['planes', 'stamp', 'wave', 'paper', 'combo', 'slam']],
      chef: [['pots', 'soup'], ['pots', 'soup', 'ladles', 'tomatoes'], ['pots', 'soup', 'ladles', 'tomatoes', 'combo', 'slam']],
      sergeant: [['boots', 'whistle'], ['boots', 'whistle', 'rain'], ['boots', 'whistle', 'rain', 'combo', 'slam']],
    };
    const pool = pools[b.kind][phase - 1];
    let pick = pool[Math.floor(this.nextBossRandom() * pool.length)]; if (pick === b.last && pool.length > 1) pick = pool[(pool.indexOf(pick) + 1) % pool.length];
    this.bossPattern++;
    b.last = pick; b.atk = pick; b.atkT = 0; b.script = [];
    const add = (t: number, fn: () => void) => b.script.push({ t, fn });
    const pinky = () => phase >= 2 && this.nextBossRandom() < 0.38;
    const plane = () => { const y = [GROUND - 30, GROUND - 78, GROUND - 128][Math.floor(this.nextBossRandom() * 3)]; this.projs.push({ kind: 'plane', x: b.x - 70, y, vx: -(320 + phase * 45), vy: 0, g: 0, pink: y < GROUND - 100 ? pinky() : false }); this.audio.sfx('plane'); };
    const stamp = () => this.warns.push({ x: Math.max(110, Math.min(b.x - 120, p.x)), t: 0, dur: 1.0, kind: 'stamp', fired: false });
    const wave = (speed = 270 + phase * 35, kind: ProjKind = 'wave') => { this.projs.push({ kind, x: b.x - 80, y: GROUND - 14, vx: -speed, vy: 0, g: 0 }); this.audio.sfx('wave'); };
    const ring = () => { this.projs.push({ kind: 'ring', x: b.x - 80, y: GROUND - 30, vx: -(300 + phase * 30), vy: 0, g: 0 }); this.audio.sfx('whistle'); };
    const arc = (kind: ProjKind) => { const tx = Math.max(90, Math.min(b.x - 130, p.x + p.vx * 0.35)); const T = 1.15; const y0 = GROUND - 190; const g = 900; this.projs.push({ kind, x: b.x - 40, y: y0, vx: (tx - (b.x - 40)) / T, vy: (GROUND - 16 - y0 - 0.5 * g * T * T) / T, g, pink: pinky() }); this.audio.sfx('throw'); };
    const ladle = (high: boolean) => { this.projs.push({ kind: 'ladle', x: b.x - 70, y: high ? GROUND - 66 : GROUND - 30, vx: -(330 + phase * 40), vy: 0, g: 0 }); this.audio.sfx('plane'); };
    const rain = (kind: 'boot' | 'tomato') => this.warns.push({ x: 120 + this.nextBossRandom() * Math.max(100, b.x - 280), t: 0, dur: 0.8, kind, fired: false });
    const slam = () => { this.kick(7, 0.05); this.audio.sfx('stamp'); [0.45, 1.0, 1.55].forEach((t, i) => add(t, () => wave(250 + phase * 30 + i * 70))); };
    if (b.kind === 'clerk') {
      if (pick === 'planes') for (let i = 0; i < 2 + phase; i++) add(0.35 + i * 0.55, plane);
      else if (pick === 'stamp') for (let i = 0; i < phase; i++) add(i * 0.9, stamp);
      else if (pick === 'wave') for (let i = 0; i < (phase > 2 ? 2 : 1); i++) add(0.4 + i * 0.9, () => wave());
      else if (pick === 'paper') for (let i = 0; i < 1 + phase; i++) add(0.4 + i * 0.75, () => arc('folder'));
      else if (pick === 'slam') add(0, slam);
      else { add(0, plane); add(0.7, stamp); add(1.4, () => wave()); add(2.0, plane); }
    } else if (b.kind === 'chef') {
      if (pick === 'pots') for (let i = 0; i < 1 + phase; i++) add(0.4 + i * 0.75, () => arc('pot'));
      else if (pick === 'soup') for (let i = 0; i < (phase > 2 ? 2 : 1); i++) add(0.4 + i * 0.95, () => wave(260 + phase * 32, 'soup'));
      else if (pick === 'ladles') { add(0.3, () => ladle(false)); add(0.85, () => ladle(true)); if (phase > 2) add(1.4, () => ladle(false)); }
      else if (pick === 'tomatoes') for (let i = 0; i < 3 + phase; i++) add(i * 0.45, () => rain('tomato'));
      else if (pick === 'slam') add(0, slam);
      else { add(0, () => arc('pot')); add(0.8, () => wave(300, 'soup')); add(1.4, () => rain('tomato')); add(1.9, () => rain('tomato')); }
    } else {
      if (pick === 'boots') for (let i = 0; i < 1 + phase; i++) add(0.4 + i * 0.7, () => arc('boot'));
      else if (pick === 'whistle') for (let i = 0; i < (phase > 1 ? 2 : 1) + (phase > 2 ? 1 : 0); i++) add(0.4 + i * 0.8, ring);
      else if (pick === 'rain') for (let i = 0; i < 3 + phase; i++) add(i * 0.45, () => rain('boot'));
      else if (pick === 'slam') add(0, slam);
      else { add(0, () => arc('boot')); add(0.8, ring); add(1.4, () => rain('boot')); add(1.9, () => rain('boot')); }
    }
    b.script.sort((x, y) => x.t - y.t);
    b.atkEnd = (b.script[b.script.length - 1]?.t ?? 0) + (['stamp', 'rain', 'combo', 'tomatoes', 'slam'].includes(pick) ? 1.4 : 0.9);
  }

  private bossDefeat() {
    const b = this.boss!; const level = LEVELS[this.state.level];
    b.dead = true; b.atk = null; this.projs.length = 0; this.warns.length = 0; this.invulnerable = 99; this.audio.stopMusic();
    this.burst(b.x, GROUND - 120, 60, '#ffe27a'); this.audio.sfx('bossDie'); this.audio.sfx('ko'); this.kick(14, 0.35, 1, 0.7); this.slow = 1.4; addCameraZoom(this.cam, 0.05, this.reduceMotion); this.flash = 0.8; this.flashColor = '255,244,200';
    this.banner('ko', 2.6); this.say(level.ending, 6);
  }

  private burst(x: number, y: number, count: number, color?: string) {
    for (let i = 0; i < count; i++) this.particles.push({ x, y, vx: (Math.random() - 0.5) * 190, vy: -Math.random() * 170 - 30, life: 0.7 + Math.random() * 0.4, max: 1.1, color: color || ['#ffd776', '#f2a263', '#fff2c6'][i % 3], size: 2.4 + Math.random() * 2.6 });
    if (this.particles.length > 520) this.particles.splice(0, this.particles.length - 520);
  }

  /** Soft ground-coloured dust puffs (footsteps, jumps, landings). */
  private dust(x: number, y: number, count: number, spread: number) {
    const gp = GP[LEVELS[this.state.level].ground];
    for (let i = 0; i < count; i++) {
      const dir = i % 2 ? 1 : -1;
      this.particles.push({ x: x + dir * Math.random() * 8, y: y - 2, vx: dir * (20 + Math.random() * spread), vy: -4 - Math.random() * 26, life: 0.45 + Math.random() * 0.25, max: 0.7, color: gp.spec, size: 3 + Math.random() * 3, g: 0.05, grow: 9, a: 0.55 });
    }
    if (this.particles.length > 520) this.particles.splice(0, this.particles.length - 520);
  }

  private loop = (timestamp: number) => {
    const real = Math.min(Math.max(0, (timestamp - (this.previousTime || timestamp)) / 1000), PHYSICS.maxFrameDt);
    this.previousTime = timestamp;
    let simReal = real;
    if (this.slow > 0) { this.slow -= real; simReal = real * 0.35; }
    let frozen = false;
    if (this.freeze > 0) { this.freeze -= real; simReal = 0; frozen = true; }
    const ph = this.state.phase;
    if (ph === 'playing') {
      if (!frozen) {
        this.accumulator = Math.min(this.accumulator + simReal, PHYSICS.maxFrameDt);
        while (this.accumulator >= PHYSICS.fixedDt) {
          this.time += PHYSICS.fixedDt;
          this.update(PHYSICS.fixedDt);
          this.accumulator -= PHYSICS.fixedDt;
          if (this.state.phase !== 'playing') { this.accumulator = 0; break; }
        }
      }
    } else if (simReal > 0 && (ph === 'menu' || ph === 'cutscene')) {
      this.time += simReal;
    }
    if (ph === 'cutscene') this.cut.update(real);
    if (this.state.phase !== 'paused') {
      const pd = frozen ? real * 0.2 : simReal;
      compactInPlace(this.particles, (particle) => {
        particle.x += particle.vx * pd;
        particle.y += particle.vy * pd;
        particle.vy += 260 * (particle.g ?? 1) * pd;
        particle.life -= pd;
        return particle.life > 0;
      });
      compactInPlace(this.popups, (pp) => {
        pp.life -= real;
        return pp.life > 0;
      });
    }
    if (this.bannerT > 0) { this.bannerT -= real; if (this.bannerT <= 0) { this.state.banner = ''; this.emit(); } }
    stepCameraJuice(this.cam, real, this.reduceMotion);
    if (ph !== 'playing') this.zoom *= Math.exp(-real * 5);
    this.flash = Math.max(0, this.flash - real * 1.8);
    // Avoid redundant 60/120fps canvas redraws while paused (redraw once on pause entry or resize).
    if (this.state.phase === 'paused') {
      if (!this.pauseDrawn) { this.draw(); this.pauseDrawn = true; }
    } else {
      this.pauseDrawn = false;
      this.draw();
    }
    if (timestamp - this.lastEmit > 130 && this.state.phase === 'playing') { this.lastEmit = timestamp; this.emit(); }
    this.frame = requestAnimationFrame(this.loop);
  };

  /* ---------------- rendering ---------------- */
  private drawBackground(level: Level) {
    const c = this.ctx;
    c.fillStyle = BASE[level.backdrop]; c.fillRect(-40, -40, this.width + 80, 560);
    if (level.backdrop === 'rooftops') drawRooftops(c, this.width, this.camera, this.time);
    else {
      const background = this.images.get(level.backdrop);
      if (background?.complete && background.naturalWidth) {
        const bgWidth = background.naturalWidth / background.naturalHeight * 480;
        if (level.mode === 'boss' && bgWidth < this.width + 8) {
          const sc = Math.max(1, this.width / bgWidth); c.drawImage(background, (this.width - bgWidth * sc) / 2, 480 - 480 * sc, bgWidth * sc, 480 * sc);
        } else {
          const scroll = this.camera * 0.22; const first = Math.floor(scroll / bgWidth);
          for (let k = first; k * bgWidth - scroll < this.width + 40; k++) { c.save(); c.translate(k * bgWidth - scroll + (k % 2 ? bgWidth : 0), 0); c.scale(k % 2 ? -1 : 1, 1); c.drawImage(background, 0, 0, bgWidth + 1, 480); c.restore(); }
        }
      }
    }
    if (level.tint) { c.fillStyle = level.tint; c.fillRect(-40, -40, this.width + 80, 560); }
  }

  private drawGround(level: Level, menu: boolean) {
    const c = this.ctx; const gp = GP[level.ground]; const cam = this.camera; const W = this.width + 60;
    if (level.ground === 'painted') {
      c.fillStyle = 'rgba(45,42,36,.55)'; c.fillRect(-30, GROUND - 1, W, 2.4); return;
    }
    const g = c.createLinearGradient(0, GROUND, 0, 520); g.addColorStop(0, gp.a); g.addColorStop(1, gp.b);
    c.fillStyle = g; c.fillRect(-30, GROUND, W, 110);
    if (level.ground === 'wood') {
      for (let row = 0; row < 3; row++) {
        const y = GROUND + 7 + row * 20; c.fillStyle = row % 2 ? 'rgba(80,50,25,.10)' : 'rgba(255,230,180,.10)'; c.fillRect(-30, y, W, 20);
        c.fillStyle = gp.dark; c.globalAlpha = 0.55; c.fillRect(-30, y + 19, W, 1.6); c.globalAlpha = 1;
        for (let i = Math.floor(cam / 130) - 1; i < (cam + this.width) / 130 + 1; i++) { const x = i * 130 + hash(i + row * 7) * 60 - cam; c.fillStyle = 'rgba(60,38,18,.55)'; c.fillRect(x, y, 1.8, 20); }
      }
    } else if (level.ground === 'concrete') {
      c.fillStyle = '#f0c52f'; c.fillRect(-30, GROUND + 9, W, 6);
      for (let i = Math.floor(cam / 36) - 1; i < (cam + this.width) / 36 + 1; i++) { const x = i * 36 - cam; c.fillStyle = 'rgba(40,35,20,.65)'; c.beginPath(); c.moveTo(x, GROUND + 15); c.lineTo(x + 10, GROUND + 9); c.lineTo(x + 20, GROUND + 9); c.lineTo(x + 10, GROUND + 15); c.fill(); }
      c.fillStyle = gp.dark; c.globalAlpha = 0.45; for (let i = Math.floor(cam / 170) - 1; i < (cam + this.width) / 170 + 1; i++) c.fillRect(i * 170 - cam, GROUND + 17, 1.8, 50); c.globalAlpha = 1;
    } else if (['pavement', 'lino', 'stone'].includes(level.ground)) {
      const step = level.ground === 'lino' ? 120 : level.ground === 'stone' ? 70 : 96;
      c.strokeStyle = gp.dark; c.globalAlpha = 0.4; c.lineWidth = 1.6;
      for (let i = Math.floor(cam / step) - 1; i < (cam + this.width) / step + 1; i++) { const x = i * step - cam; c.beginPath(); c.moveTo(x, GROUND + 8); c.lineTo(x, 520); c.stroke(); }
      if (level.ground === 'stone') { c.beginPath(); c.moveTo(-30, GROUND + 34); c.lineTo(W, GROUND + 34); c.stroke(); }
      c.globalAlpha = 1;
      for (let i = Math.floor(cam / 53) - 1; i < (cam + this.width) / 53 + 1; i++) { const h1 = hash(i * 1.7), h2 = hash(i * 3.3); c.fillStyle = gp.spec; c.globalAlpha = 0.45; c.beginPath(); c.ellipse(i * 53 + h1 * 30 - cam, GROUND + 16 + h2 * 40, 3 + h1 * 5, 1.6, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1; }
    } else {
      for (let i = Math.floor(cam / 31) - 1; i < (cam + this.width) / 31 + 1; i++) {
        const h1 = hash(i * 1.7), h2 = hash(i * 3.3), h3 = hash(i * 5.1);
        const x = i * 31 + h1 * 20 - cam, y = GROUND + 14 + h2 * 42;
        c.fillStyle = h3 > 0.5 ? gp.spec : gp.dark; c.globalAlpha = h3 > 0.5 ? 0.55 : 0.3; c.beginPath(); c.ellipse(x, y, 2.4 + h3 * 6, 1.4 + h3 * 2.2, 0, 0, Math.PI * 2); c.fill(); c.globalAlpha = 1;
        if (level.ground === 'rock' && h1 > 0.82) { c.beginPath(); c.ellipse(x, y, 9, 5, 0, 0, Math.PI * 2); c.fillStyle = gp.spec; c.fill(); c.lineWidth = 1.8; c.strokeStyle = 'rgba(45,42,36,.7)'; c.stroke(); }
      }
      if (level.ground === 'road') { c.fillStyle = 'rgba(255,240,205,.75)'; for (let i = Math.floor(cam / 120) - 1; i < (cam + this.width) / 120 + 1; i++) c.fillRect(i * 120 - cam, GROUND + 36, 64, 4); }
    }
    c.fillStyle = gp.lip; c.fillRect(-30, GROUND, W, 7);
    c.fillStyle = 'rgba(45,42,36,.6)'; c.fillRect(-30, GROUND - 1, W, 2.4);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-30, GROUND + 7, W, 3);
    if (!menu) for (const gap of level.gaps) {
      const x = gap.x - cam; if (x > this.width + 20 || x + gap.w < -20) continue;
      const pit = c.createLinearGradient(0, GROUND, 0, 520); pit.addColorStop(0, '#3c2e22'); pit.addColorStop(1, '#0d0907');
      c.fillStyle = pit; c.fillRect(x, GROUND - 1, gap.w, 110);
      c.fillStyle = gp.lip; c.beginPath(); c.moveTo(x - 6, GROUND); c.quadraticCurveTo(x + 3, GROUND + 14, x + 1, GROUND + 22); c.lineTo(x - 8, GROUND + 22); c.fill();
      c.beginPath(); c.moveTo(x + gap.w + 6, GROUND); c.quadraticCurveTo(x + gap.w - 3, GROUND + 14, x + gap.w - 1, GROUND + 22); c.lineTo(x + gap.w + 8, GROUND + 22); c.fill();
      c.lineWidth = 2.4; c.strokeStyle = INK; c.beginPath(); c.moveTo(x, GROUND); c.lineTo(x + 1, GROUND + 22); c.moveTo(x + gap.w, GROUND); c.lineTo(x + gap.w - 1, GROUND + 22); c.stroke();
    }
  }

  private drawAmbient(level: Level, front: boolean) {
    const c = this.ctx; const t = this.time; const w = this.width + 60;
    const n = level.ambient === 'sand' ? (front ? 80 : 0) : front ? 0 : level.ambient === 'fireflies' ? 22 : level.ambient === 'leaves' ? 14 : level.ambient === 'petals' ? 16 : level.ambient === 'stars' ? 0 : 24;
    for (let i = 0; i < n; i++) {
      const sp = 0.4 + hash(i * 7.7);
      if (level.ambient === 'sand') {
        const gust = 0.5 + 0.5 * Math.sin(t * 0.8); const x = ((hash(i * 3.1) * w - t * (180 + sp * 240) * (0.6 + gust)) % w + w) % w - 30; const y = 40 + hash(i * 5.3) * 400;
        c.strokeStyle = `rgba(250,225,170,${0.18 + gust * 0.3})`; c.lineWidth = 1.2 + sp; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 26 + sp * 30, y + 2); c.stroke();
      } else if (level.ambient === 'fireflies') {
        const x = (hash(i * 3.1) * w + Math.sin(t * 0.6 + i) * 30) % w - 30, y = 190 + hash(i * 5.3) * 210 + Math.cos(t * 0.8 + i * 2) * 14; const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * 2 + i * 1.7));
        if (this.fireflySprite) {
          c.globalAlpha = a;
          c.drawImage(this.fireflySprite, x - 9, y - 9, 18, 18);
          c.globalAlpha = 1;
        } else {
          c.fillStyle = `rgba(255,243,150,${a})`; c.beginPath(); c.arc(x, y, 4.5, 0, Math.PI * 2); c.fill();
        }
      } else if (level.ambient === 'leaves' || level.ambient === 'petals') {
        const x = ((hash(i * 3.1) * w - t * (30 + sp * 30)) % w + w) % w - 30, y = (hash(i * 5.3) * 380 + t * (14 + sp * 16)) % 420;
        c.save(); c.translate(x, y); c.rotate(t * sp + i); c.fillStyle = level.ambient === 'petals' ? (i % 2 ? '#f6b4c4' : '#ffe0a8') : i % 2 ? '#b97d3f' : '#8aa04e'; c.beginPath(); c.ellipse(0, 0, 5, 2.4, 0, 0, Math.PI * 2); c.fill(); c.restore();
      } else {
        const x = ((hash(i * 3.1) * w + t * 8 * sp) % w) - 30, y = 70 + hash(i * 5.3) * 340 + Math.sin(t * sp + i) * 10;
        c.fillStyle = level.ambient === 'steam' ? 'rgba(255,255,255,.35)' : 'rgba(255,250,225,.4)'; c.beginPath(); c.arc(x, y, 1.2 + sp * 1.6, 0, Math.PI * 2); c.fill();
      }
    }
    if (front && level.ambient === 'sand') { const gust = 0.5 + 0.5 * Math.sin(t * 0.8); c.fillStyle = `rgba(226,170,90,${0.10 + gust * 0.14})`; c.fillRect(-40, -40, this.width + 80, 560); }
  }

  /** Soft diagonal light shafts that drift slowly across the scene. */
  private drawRays(level: Level) {
    if (level.backdrop === 'night' || level.backdrop === 'rooftops') return;
    const c = this.ctx; const indoor = ['office', 'bazaar', 'barracks', 'warehouse', 'kitchen'].includes(level.backdrop);
    c.save(); c.globalCompositeOperation = 'lighter';
    for (let k = 0; k < 3; k++) {
      const x0 = ((k * 470 + this.time * 7 - this.camera * 0.12) % (this.width + 500)) - 220;
      const g = c.createLinearGradient(0, 0, 0, GROUND); g.addColorStop(0, `rgba(255,234,180,${indoor ? 0.13 : 0.09})`); g.addColorStop(1, 'rgba(255,234,180,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(x0, -20); c.lineTo(x0 + 80, -20); c.lineTo(x0 + 360, GROUND); c.lineTo(x0 + 190, GROUND); c.closePath(); c.fill();
    }
    c.restore();
  }

  private drawFog(level: Level) {
    if (!['mountain', 'dusk', 'night', 'street', 'day'].includes(level.backdrop)) return;
    const c = this.ctx; const night = level.backdrop === 'night';
    for (let k = 0; k < 2; k++) {
      const y = 318 + k * 40; const a = (0.07 + 0.04 * Math.sin(this.time * 0.25 + k * 2)) * (night ? 1.4 : 1);
      const g = c.createLinearGradient(0, y, 0, y + 90); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(0.5, night ? `rgba(130,150,210,${a})` : `rgba(255,242,222,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g; c.fillRect(-40, y, this.width + 80, 90);
    }
  }

  /** Parallax foreground (moves faster than the world) to give the scene depth. */
  private drawForeground(level: Level) {
    const style = level.ground; if (!['sand', 'rock', 'road', 'pavement', 'night'].includes(style)) return;
    const c = this.ctx; const par = 1.38; const cam = this.camera * par; const step = 54;
    const col = style === 'night' ? '#18202e' : style === 'pavement' ? '#4a6838' : style === 'rock' ? '#65522f' : '#52602e';
    c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = 3.2;
    for (let i = Math.floor(cam / step) - 1; i < (cam + this.width) / step + 1; i++) {
      const h1 = hash(i * 2.1), h2 = hash(i * 4.7); const x = i * step + h1 * 30 - cam; const hh = 15 + h2 * 22;
      for (let b = -1; b <= 1; b++) {
        const sway = Math.sin(this.time * 1.8 + i + b) * 2.4;
        c.beginPath(); c.moveTo(x + b * 5, 484); c.quadraticCurveTo(x + b * 5 + sway * 0.5, 484 - hh * 0.6, x + b * 9 + sway, 484 - hh * (0.8 + b * 0.1)); c.stroke();
      }
    }
  }

  private drawLighting(level: Level, lights: Light[]) {
    const lc = this.lightCtx; if (!lc || level.backdrop !== 'night') return;
    const lx = this.light.width / Math.max(1, this.canvas.width);
    const ly = this.light.height / Math.max(1, this.canvas.height);
    lc.setTransform(1, 0, 0, 1, 0, 0); lc.globalCompositeOperation = 'source-over'; lc.clearRect(0, 0, this.light.width, this.light.height);
    lc.fillStyle = 'rgba(6,10,34,0.56)'; lc.fillRect(0, 0, this.light.width, this.light.height);
    lc.setTransform(this.scale * lx, 0, 0, this.scale * ly, this.cam.shakeX * this.scale * lx, (this.cam.shakeY - this.cam.y) * this.scale * ly); lc.globalCompositeOperation = 'destination-out';
    for (const l of lights) {
      const g = lc.createRadialGradient(l.x, l.y, 6, l.x, l.y, l.r); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.55, 'rgba(0,0,0,.62)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      lc.fillStyle = g; lc.beginPath(); lc.arc(l.x, l.y, l.r, 0, Math.PI * 2); lc.fill();
    }
    const c = this.ctx; c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.light, 0, 0, this.canvas.width, this.canvas.height); c.restore();
    c.save(); c.globalCompositeOperation = 'lighter';
    for (const l of lights) { const g = c.createRadialGradient(l.x, l.y, 4, l.x, l.y, l.r * 0.8); g.addColorStop(0, `rgba(255,196,120,${0.2 * l.warm})`); g.addColorStop(1, 'rgba(255,196,120,0)'); c.fillStyle = g; c.beginPath(); c.arc(l.x, l.y, l.r * 0.8, 0, Math.PI * 2); c.fill(); }
    c.restore();
  }

  private drawVignette(level: Level) {
    const c = this.ctx; const dark = level.backdrop === 'night' || level.backdrop === 'rooftops';
    const key = dark ? 'dark' : 'warm';
    if (!this.vignetteCache || this.vignetteCache.key !== key || this.vignetteCache.width !== this.width) {
      const gradient = c.createRadialGradient(this.width / 2, 250, 160, this.width / 2, 250, this.width * 0.68);
      gradient.addColorStop(0, 'rgba(0,0,0,0)');
      gradient.addColorStop(1, dark ? 'rgba(5,10,30,.30)' : 'rgba(50,30,10,.12)');
      this.vignetteCache = { key, width: this.width, gradient };
    }
    c.fillStyle = this.vignetteCache.gradient; c.fillRect(0, 0, this.width, 480);
  }

  private surfaceBelow(x: number, y: number) {
    const level = LEVELS[this.state.level]; let top = GROUND;
    if (level.gaps.some((gap) => x > gap.x + 8 && x < gap.x + gap.w - 8)) return null;
    level.platforms.forEach((platform, pi) => { if ((this.crumble.get(pi)?.fall ?? 0) > 0) return; const py = this.platformY(platform); if (x + 10 > platform.x && x - 10 < platform.x + platform.w && py >= y - 4 && py < top) top = py; });
    return top;
  }

  private shadow(x: number, y: number, width: number) {
    const c = this.ctx; const top = this.surfaceBelow(x + this.camera, y); if (top === null) return;
    const lift = Math.max(0, Math.min(1, (top - y) / 160));
    c.fillStyle = `rgba(30,25,15,${0.3 * (1 - lift * 0.7)})`; c.beginPath(); c.ellipse(x, top + 1, width * (1 - lift * 0.4), 5 * (1 - lift * 0.3), 0, 0, Math.PI * 2); c.fill();
  }

  private drawGate(level: Level) {
    const c = this.ctx; const x = level.width - 150 - this.camera;
    if (x > this.width + 200 || x < -250) return;
    const open = this.state.collected >= this.state.total;
    const post = (px: number) => { c.beginPath(); c.rect(px, GROUND - 124, 22, 124); c.fillStyle = '#d9c8a2'; c.fill(); c.lineWidth = 2.6; c.strokeStyle = INK; c.stroke(); c.fillStyle = 'rgba(0,0,0,.1)'; c.fillRect(px + 12, GROUND - 120, 8, 116); };
    post(x - 4); post(x + 120);
    c.beginPath(); c.moveTo(x - 14, GROUND - 120); c.lineTo(x + 152, GROUND - 120); c.lineTo(x + 152, GROUND - 156); c.quadraticCurveTo(x + 69, GROUND - 176, x - 14, GROUND - 156); c.closePath(); c.fillStyle = '#566e45'; c.fill(); c.lineWidth = 2.8; c.strokeStyle = INK; c.stroke();
    c.fillStyle = '#fff4cf'; c.font = '900 17px Vazirmatn, sans-serif'; c.textAlign = 'center'; c.fillText(level.exitLabel || 'خروج', x + 69, GROUND - 130);
    c.beginPath(); c.arc(x + 138, GROUND - 139, 5, 0, Math.PI * 2); c.fillStyle = open ? '#59d17a' : '#e0453a'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = INK; c.stroke();
    c.save(); c.translate(x + 18, GROUND - 52); c.rotate(open ? -1.15 : 0); c.fillStyle = '#fff'; c.fillRect(0, -5, 104, 10);
    for (let k = 0; k < 5; k++) { c.fillStyle = '#d6372f'; c.fillRect(k * 21 + 4, -5, 10, 10); }
    c.lineWidth = 2.2; c.strokeStyle = INK; c.strokeRect(0, -5, 104, 10); c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fillStyle = '#7a7d86'; c.fill(); c.stroke(); c.restore();
    if (this.player.x > level.width - 250 && level.mode !== 'escape') {
      const bob = Math.sin(this.time * 6) * 2;
      if (open) {
        c.beginPath(); c.rect(x + 54, GROUND - 205 + bob, 32, 30); c.fillStyle = '#dff9e6'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
        c.fillStyle = '#1f5e34'; c.font = '900 19px monospace'; c.fillText('E', x + 70, GROUND - 184 + bob);
      } else {
        const remaining = this.state.total - this.state.collected;
        const label = `${persian(remaining)} باقی`;
        c.font = '800 13px Vazirmatn, sans-serif';
        const bw = Math.max(58, c.measureText(label).width + 18);
        c.beginPath(); c.rect(x + 69 - bw / 2, GROUND - 206 + bob, bw, 28); c.fillStyle = '#ffe5df'; c.fill(); c.lineWidth = 2.2; c.strokeStyle = INK; c.stroke();
        c.fillStyle = '#9c2c20'; c.fillText(label, x + 69, GROUND - 187 + bob);
      }
    }
  }

  /** Edge-of-screen beacon when all stage objectives are collected and the gate is off-screen. */
  private drawExitBeacon(level: Level) {
    if (['boss', 'escape'].includes(level.mode) || this.state.collected < this.state.total) return;
    const gateScreenX = level.width - 80 - this.camera;
    if (gateScreenX <= this.width - 10) return;
    const c = this.ctx;
    const pulse = Math.sin(this.time * 5.5) * 3;
    const label = level.exitLabel || 'خروج';
    c.save();
    c.font = '800 12px Vazirmatn, sans-serif';
    const w = Math.max(74, Math.ceil(c.measureText(label).width) + 34);
    const right = this.width - 14 + pulse * 0.5;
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
    // Geometric right-pointing chevron avoids bidi flipping across Canvas2D engines.
    const ax = right - 12;
    c.beginPath(); c.moveTo(ax - 5, y - 5); c.lineTo(ax + 1, y); c.lineTo(ax - 5, y + 5);
    c.strokeStyle = '#7be29c'; c.lineWidth = 2.4; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke();
    c.restore();
  }

  private drawSpeech(x: number, y: number, text: string) {
    if (this.width < 800) return;
    const c = this.ctx; c.font = '800 15px Vazirmatn, sans-serif'; const w = c.measureText(text).width + 32;
    c.beginPath(); c.rect(x - w / 2, y, w, 36); c.fillStyle = '#fff8e2'; c.fill(); c.lineWidth = 2.4; c.strokeStyle = INK; c.stroke();
    c.beginPath(); c.moveTo(x - 7, y + 35); c.lineTo(x, y + 47); c.lineTo(x + 8, y + 35); c.fillStyle = '#fff8e2'; c.fill(); c.stroke(); c.fillStyle = '#fff8e2'; c.fillRect(x - 6, y + 33, 13, 4);
    c.fillStyle = '#4b4332'; c.textAlign = 'center'; c.fillText(text, x, y + 24);
  }

  private drawDecorItem(d: { kind: string; x: number; s?: number; text?: string }, x: number, night: boolean) {
    if (NEW_DECOR.has(d.kind as never)) drawDecor2(this.ctx, d as never, x, GROUND, this.time);
    else drawDecor(this.ctx, d as never, x, GROUND, this.time, night);
  }

  private drawEnemy(level: Level, index: number) {
    if (this.dead.has(index)) return;
    const enemy = level.patrols[index]; const worldX = patrolX(enemy, index, this.time); const x = worldX - this.camera;
    if (x < -90 || x > this.width + 90) return;
    const c = this.ctx;
    const stunned = (this.stunned.get(index) || 0) > this.time; const facing = Math.cos(this.time * PATROL_SPEED[enemy.kind] + index) >= 0 ? 1 : -1;
    const rate = { cat: 14, rat: 18, goat: 10, sergeant: 8, officer: 8, cook: 8, clerk: 8 }[enemy.kind]; const walk = this.time * rate + index;
    this.shadow(x, GROUND, enemy.kind === 'rat' ? 14 : enemy.kind === 'cat' ? 24 : 26);
    const flashing = (this.eflash.get(index) || 0) > this.time;
    if (flashing) c.filter = 'brightness(1.9)';
    if (enemy.kind === 'cat') drawCat(c, x, GROUND, facing, walk, stunned, this.time, this.images.get('character:cat'));
    else if (enemy.kind === 'goat') drawGoat(c, x, GROUND, facing, walk, stunned, this.time);
    else if (enemy.kind === 'rat') drawRat(c, x, GROUND, facing, walk, stunned, this.time);
    else {
      const alert = level.mode === 'stealth' ? this.detect > 0.25 : this.state.phase === 'playing' && !this.player.crouch && Math.abs(this.player.x - worldX) < 260;
      const role = enemy.kind === 'cook' ? 'cook' : enemy.kind;
      const pose = { facing, walk, moving: 1, t: this.time, stunned, alert: alert && !stunned, sprite: this.images.get(`character:${role}`), walkSprite: this.images.get(`character:${role}-walk`), spriteFacing: SPRITE_FACING[role] };
      if (enemy.kind === 'clerk') drawFolk(c, 'clerk', x, GROUND, pose); else drawPerson(c, enemy.kind, x, GROUND, pose);
    }
    if (flashing) c.filter = 'none';
  }

  private getMinimapBase(level: Level): HTMLCanvasElement | null {
    if (this.minimapCache && this.minimapCache.levelIndex === this.state.level) return this.minimapCache.canvas;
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
    // Ground line with carved gaps so the player reads topology at a glance.
    mc.fillStyle = 'rgba(255,248,220,.45)';
    mc.fillRect(pad, 13, w, 2);
    mc.fillStyle = 'rgba(18,16,12,.92)';
    level.gaps.forEach((g) => mc.fillRect(pad + g.x * k, 12, Math.max(2, g.w * k), 5));
    // Elevated platforms & springs.
    mc.fillStyle = 'rgba(220,210,180,.52)';
    level.platforms.forEach((pl) => {
      const py = 13 - Math.min(8, Math.max(0, (GROUND - pl.y) * 0.032));
      mc.fillRect(pad + pl.x * k, py, Math.max(3, pl.w * k), 1.8);
    });
    mc.fillStyle = '#f6c35a';
    level.springs.forEach((sx) => mc.fillRect(pad + sx * k - 1, 10, 2.2, 4));
    // Checkpoints and exit gate.
    mc.fillStyle = 'rgba(156,240,180,.7)';
    level.checkpoints.forEach((cx) => mc.fillRect(pad + cx * k, 9, 1.6, 8));
    mc.fillStyle = '#6bdc8a';
    mc.fillRect(pad + (level.width - 150) * k - 1.5, 8, 3, 10);
    this.minimapCache = { levelIndex: this.state.level, canvas };
    return canvas;
  }

  private drawMinimap(level: Level) {
    const c = this.ctx; const w = 280; const pad = 4; const x0 = this.width / 2 - w / 2; const y0 = 58; const k = w / level.width;
    const base = this.getMinimapBase(level);
    c.save();
    if (base) c.drawImage(base, x0 - pad, y0 - 8, w + pad * 2, 26);
    else { c.fillStyle = 'rgba(22,30,22,.78)'; c.fillRect(x0 - pad, y0 - 6, w + pad * 2, 22); }
    for (let i = 0; i < level.pickups.length; i++) {
      if (this.collected.has(1000 + i)) continue;
      const it = level.pickups[i]; c.fillStyle = '#ffd84d'; c.beginPath(); c.arc(x0 + it.x * k, y0 + 5, 3.2, 0, Math.PI * 2); c.fill();
    }
    for (let i = 0; i < level.abilities.length; i++) {
      if (this.abilityGot.has(i)) continue;
      const ab = level.abilities[i]; c.fillStyle = '#7fe3ff'; c.beginPath(); c.arc(x0 + ab.x * k, y0 + 5, 3.8, 0, Math.PI * 2); c.fill();
    }
    const px = x0 + this.player.x * k;
    c.fillStyle = '#ff7a3d'; c.beginPath(); c.moveTo(px, y0 - 1); c.lineTo(px - 4.2, y0 - 8); c.lineTo(px + 4.2, y0 - 8); c.closePath(); c.fill();
    c.restore();
  }

  private drawBoss() {
    const b = this.boss; if (!b) return; const c = this.ctx;
    const raise = b.raise * (b.dead ? 0 : 1);
    const windup = raise > 0.1 && !b.dead && b.shift <= 0.6;
    const sc = BOSS_SCALE[b.kind] * (1 + 0.07 * (b.phase - 1)) * (1 + (b.shift > 0 ? Math.sin(b.shift * 20) * 0.05 : 0)) * (windup ? 1 + raise * 0.045 : 1);
    this.shadow(b.x, GROUND, windup ? 78 : 70);
    // Crisp glowing telegraph aura behind the painted boss sprite (never pops back to legacy vector rig!).
    if (windup) {
      c.save();
      const pulse = 0.28 + Math.sin(this.time * 24) * 0.12;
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
      c.translate(b.x + Math.sin(this.time * 38) * 1.8 * raise, GROUND);
      c.rotate(0.055 * raise);
      c.translate(-b.x, -GROUND);
    }
    const role = b.kind === 'chef' ? 'cook' : b.kind;
    const pose = {
      facing: -1, walk: this.time * (windup ? 6 : 2),
      moving: b.dead || b.shift > 0.6 ? 0 : windup ? 0.65 : 0.45,
      t: this.time, stunned: b.dead || b.shift > 0.6, alert: windup, raise,
      sprite: this.images.get(`character:${role}`),
      walkSprite: this.images.get(`character:${role}-walk`),
      spriteFacing: SPRITE_FACING[role] ?? (-1 as const),
    };
    if (b.kind === 'clerk') drawFolk(c, 'clerk', b.x, GROUND, pose, sc);
    else drawPerson(c, role === 'cook' ? 'cook' : 'sergeant', b.x, GROUND, pose, sc);
    c.restore();
    if (windup) {
      c.save();
      c.font = '900 28px Vazirmatn'; c.textAlign = 'center'; c.strokeStyle = INK; c.lineWidth = 4;
      const ey = GROUND - 220 * sc - Math.sin(this.time * 22) * 5;
      c.strokeText('!', b.x, ey); c.fillStyle = '#ffdf4a'; c.fillText('!', b.x, ey);
      c.restore();
    }
    if (b.dead && b.kind === 'sergeant') { c.fillStyle = '#fff'; c.font = '900 26px Vazirmatn'; c.textAlign = 'center'; c.strokeStyle = INK; c.lineWidth = 4; for (let i = 0; i < 3; i++) { c.strokeText('Z', b.x - 20 + i * 22, GROUND - 270 - i * 22 - Math.sin(this.time * 3 + i) * 6); c.fillText('Z', b.x - 20 + i * 22, GROUND - 270 - i * 22 - Math.sin(this.time * 3 + i) * 6); } }
  }

  private drawPopups() {
    const c = this.ctx; c.textAlign = 'center'; c.lineJoin = 'round';
    for (const pp of this.popups) {
      const rise = 1 - pp.life / pp.max; const sc = 1 + Math.max(0, 0.35 - rise * 1.2) * pp.size / 18;
      c.save(); c.globalAlpha = Math.min(1, pp.life / (pp.max * 0.45)); c.translate(pp.x - this.camera, pp.y - rise * 46); c.scale(sc, sc);
      c.font = `900 ${pp.size}px Vazirmatn, sans-serif`; c.lineWidth = 4; c.strokeStyle = 'rgba(45,42,36,.92)'; c.strokeText(pp.text, 0, 0); c.fillStyle = pp.color; c.fillText(pp.text, 0, 0); c.restore();
    }
  }

  private draw() {
    const c = this.ctx;
    c.setTransform(this.scale, 0, 0, this.scale, 0, 0); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; c.clearRect(0, 0, this.width, 480);

    if (this.state.phase === 'cutscene') {
      c.save(); c.translate(this.cam.shakeX, this.cam.shakeY);
      this.cut.draw(c, this.width);
      c.restore();
      if (!this.reduceMotion && !this.comfort.reduceFlash && this.flash > 0.01) { c.fillStyle = `rgba(${this.flashColor},${Math.min(0.3, this.flash * 0.32)})`; c.fillRect(0, 0, this.width, 480); }
      return;
    }
    const menu = this.state.phase === 'menu'; const level = LEVELS[this.state.level]; const night = level.backdrop === 'night' || level.backdrop === 'rooftops';
    const outfit = level.chapter === 1 ? 'civil' : 'army'; const head = level.chapter === 1 ? this.heads.before : this.heads.after;
    c.save(); c.translate(this.cam.shakeX, this.cam.shakeY - (menu ? 0 : this.cam.y));
    if (!this.reduceMotion && this.zoom > 0.001) { c.translate(this.width / 2, 240); c.scale(1 + this.zoom, 1 + this.zoom); c.translate(-this.width / 2, -240); }
    this.drawBackground(level); this.drawAmbient(level, false); this.drawGround(level, menu);
    const lights: Light[] = [];
    if (menu) {
      const props = level.decor.filter((d) => ['palm', 'lamp', 'barrel', 'shrub', 'boulder', 'pot', 'shelf', 'crates', 'tree', 'plant', 'tank', 'cabinet'].includes(d.kind)).slice(0, 3);
      [0.05, 0.66, 0.96].forEach((fraction, i) => { const d = props[i]; if (d) this.drawDecorItem(d, this.width * fraction, night); });
      const hx = this.width * 0.2, sx = this.width * 0.8; const big = this.width < 800;
      this.shadow(hx, GROUND, 46);
      const bodySheet = this.images.get(outfit === 'civil' ? 'character:hero-civil' : 'character:hero-army');
      drawHero(c, head, hx, GROUND, { facing: 1, walk: 0, moving: 0, crouch: false, air: false, vy: 0, stretch: 0, hurt: false, t: this.time, outfit, dashing: false, bodySheet }, big ? 1.25 : 1.55);
      this.shadow(sx, GROUND, 38);
      if (level.chapter === 1) { drawFolk(c, 'mother', sx, GROUND, { facing: -1, walk: this.time * 2, moving: 0.35, t: this.time, stunned: false, alert: false, talk: true, sprite: this.images.get('character:mother'), walkSprite: this.images.get('character:mother-walk'), spriteFacing: SPRITE_FACING.mother }, big ? 0.95 : 1.2); this.drawSpeech(sx, 190, 'پسرم! ساکت رو بستی؟'); }
      else { drawPerson(c, 'sergeant', sx, GROUND, { facing: -1, walk: this.time * 2, moving: 0.35, t: this.time, stunned: false, alert: false, sprite: this.images.get('character:sergeant'), walkSprite: this.images.get('character:sergeant-walk'), spriteFacing: SPRITE_FACING.sergeant }, big ? 0.95 : 1.2); this.drawSpeech(sx, 190, 'سرباز! چایی من کو؟'); }
      drawItem(c, 'tea', this.width * 0.6, 372 + Math.sin(this.time * 3) * 5, this.time, 0); drawCat(c, this.width * 0.45, GROUND, -1, this.time * 8, false, this.time, this.images.get('character:cat'));
    } else {
      const mode = level.mode; const p = this.player;
      level.decor.forEach((d) => {
        const x = d.x - this.camera; if (x > -170 && x < this.width + 170) { this.drawDecorItem(d, x, night); if (d.kind === 'lamp') lights.push({ x: x + 17, y: GROUND - 100, r: 175, warm: 1 }); }
      });
      level.hides.forEach((h) => { const x = h.x - this.camera; if (x > -90 && x < this.width + 90) { if (NEW_DECOR.has(h.kind as never)) drawDecor2(c, h as never, x, GROUND, this.time); else drawDecor(c, h as never, x, GROUND, this.time, night); } });
      level.zones.forEach((z) => { const x = z.x - this.camera; if (x > -250 && x < this.width + 50) drawZone(c, z, x, GROUND, this.time); });
      level.hazards.forEach((h) => { const x = h.x - this.camera; if (x > -150 && x < this.width + 50) drawHazard(c, h, x, GROUND, this.time); });
      level.checkpoints.forEach((cx) => { const x = cx - this.camera; if (x > -60 && x < this.width + 60) drawCheckpoint(c, x, GROUND, this.reached.has(cx), this.time); });
      level.springs.forEach((sx, index) => { const x = sx - this.camera; if (x > -60 && x < this.width + 60) drawSpring(c, x, GROUND, (this.springPulse.get(index) || 0) / 0.35); });
      level.platforms.forEach((platform, pi) => {
        const x = platform.x - this.camera; if (x > this.width + 60 || x < -platform.w - 60) return;
        if (platform.kind === 'crumble') { const st = this.crumble.get(pi); drawCrumble(c, x, platform.y, platform.w, platform.h, st?.touch ?? 0, st?.fall ?? 0, this.time); }
        else drawPlatform(c, platform, x, this.platformY(platform), this.time);
      });
      level.pickups.forEach((item, index) => { const x = item.x - this.camera; if (!this.collected.has(1000 + index) && x > -50 && x < this.width + 50) { const y = item.y + Math.sin(this.time * 3 + index) * 5; if (NEW_ITEMS.has(level.item)) drawItem2(c, level.item, x, y, this.time, index); else drawItem(c, level.item, x, y, this.time, index); } });
      level.abilities.forEach((ab, index) => { const x = ab.x - this.camera; if (!this.abilityGot.has(index) && x > -60 && x < this.width + 60) drawItem2(c, ab.kind, x, ab.y + Math.sin(this.time * 3 + index) * 6, this.time, index); });
      level.bonuses.forEach((bonus, index) => { const x = bonus.x - this.camera; if (!this.sugarGot.has(index) && x > -40 && x < this.width + 40) drawItem(c, 'sugar', x, bonus.y + Math.sin(this.time * 3 + index * 1.7) * 3, this.time, index); });
      level.npcs.forEach((npc, index) => {
        const x = npc.x - this.camera; if (x < -80 || x > this.width + 80) return; const st = this.npcState.get(index); const near = Math.abs(p.x - npc.x) < 95;
        this.shadow(x, GROUND, 30);
        drawFolk(c, FOLK_NPC[npc.kind], x, GROUND, { facing: p.x < npc.x ? -1 : 1, walk: this.time * 2 + index, moving: ['mother', 'friend', 'friend2', 'friend3'].includes(npc.kind) ? 0.35 : 0, t: this.time + index, stunned: false, alert: false, talk: near && !st?.done, sprite: this.images.get(`character:${npc.kind}`), walkSprite: this.images.get(`character:${npc.kind}-walk`), spriteFacing: SPRITE_FACING[npc.kind] });
        drawNpcPrompt(c, x, GROUND - 150, this.time, !!st?.done);
      });
      if (mode === 'stealth') level.patrols.forEach((enemy, index) => {
        const box = ENEMY_BOX[enemy.kind]; if (!box.sees || (this.stunned.get(index) || 0) > this.time) return;
        const ex = patrolX(enemy, index, this.time) - this.camera; if (ex < -300 || ex > this.width + 300) return;
        drawCone(c, ex, GROUND - 90, Math.cos(this.time * PATROL_SPEED[enemy.kind] + index) >= 0 ? 1 : -1, SIGHT[enemy.kind], this.detect);
      });
      level.patrols.forEach((_, index) => this.drawEnemy(level, index));
      if (level.chase) {
        const cx = this.chaserX - this.camera;
        if (level.chase.kind === 'storm') drawStorm(c, cx + 60, this.time);
        else if (cx > -260) {
          this.shadow(cx, GROUND, 60);
          // Speed lines + painted giant chasing mother (eliminates legacy vector rig on Stage 4!).
          c.save();
          c.strokeStyle = 'rgba(255,235,190,.55)'; c.lineWidth = 3;
          for (let k = 0; k < 4; k++) { const ly = GROUND - 80 - k * 55; c.beginPath(); c.moveTo(cx - 110 - ((this.time * 220 + k * 40) % 55), ly); c.lineTo(cx - 40, ly); c.stroke(); }
          c.restore();
          drawFolk(c, 'mother', cx, GROUND, { facing: 1, walk: this.time * 16, moving: 1, t: this.time, stunned: false, alert: true, raise: 1, sprite: this.images.get('character:mother'), walkSprite: this.images.get('character:mother-walk'), spriteFacing: SPRITE_FACING.mother }, 1.95);
        }
      }
      if (mode === 'boss') this.drawBoss(); else this.drawGate(level);
      const heroSheet = this.images.get(outfit === 'civil' ? 'character:hero-civil' : 'character:hero-army');
      // Personal-best Ghost Runner on precision / escape stages (skips expensive portrait filter).
      if (this.comfort.showGhost && isGhostMode(mode)) {
        const bestGhost = this.ghosts[String(this.state.level)];
        const pose = bestGhost ? sampleGhostAt(bestGhost.frames, this.state.elapsed) : null;
        if (pose) {
          const gx = pose.x - this.camera;
          if (gx > -80 && gx < this.width + 80) {
            c.save();
            c.globalAlpha = 0.36;
            drawHero(c, head, gx, pose.y, { facing: pose.facing, walk: this.state.elapsed * 9, moving: 1, crouch: false, air: pose.y < GROUND - 2, vy: 0, stretch: 0, hurt: false, t: this.time, outfit, dashing: false, ghost: true, bodySheet: heroSheet }, 1);
            c.globalAlpha = 0.85;
            c.font = '800 10px Vazirmatn, sans-serif';
            c.textAlign = 'center';
            c.fillStyle = '#8ef5f0';
            c.strokeStyle = 'rgba(12,24,28,.9)';
            c.lineWidth = 3;
            c.strokeText('رکورد قبلی', gx, pose.y - 122);
            c.fillText('رکورد قبلی', gx, pose.y - 122);
            c.restore();
          }
        }
      }
      this.trail.forEach((t) => { c.globalAlpha = Math.max(0, t.life / 0.3) * 0.4; drawHero(c, head, t.x - this.camera, t.y, { facing: t.facing, walk: 0, moving: 0, crouch: false, air: true, vy: 0, stretch: 0, hurt: false, t: 0, outfit, dashing: true, ghost: true, bodySheet: heroSheet }, 1); c.globalAlpha = 1; });
      const px = p.x - this.camera;
      this.shadow(px, p.y, 25); const stretch = p.grounded ? -this.landSquash : Math.min(0.14, Math.abs(p.vy) / 4200);
      if (this.hidden || this.immune()) c.globalAlpha = 0.5;
      drawHero(c, head, px, p.y, { facing: p.facing, walk: this.walkPhase, moving: p.grounded ? Math.min(1, Math.abs(p.vx) / 170) : 0, crouch: p.crouch, air: !p.grounded, vy: p.vy, stretch, hurt: this.hurtTimer > 0, t: this.time, outfit, dashing: this.dashTime > 0, attacking: this.attackPose > 0 ? 1 - this.attackPose / this.attackDuration : 0, bodySheet: heroSheet });
      c.globalAlpha = 1;
      lights.push({ x: px, y: p.y - 50, r: 215, warm: 0.5 });
      this.projs.forEach((pr) => lights.push({ x: pr.x - this.camera, y: pr.y, r: 80, warm: 0.7 })); this.shots.forEach((s) => lights.push({ x: s.x - this.camera, y: s.y, r: 60, warm: 0.6 }));
      if (mode === 'stealth') level.hides.forEach((h) => {
        const x = h.x - this.camera; if (x < -90 || x > this.width + 90) return; const near = Math.abs(p.x - h.x) < 60;
        if (this.hidden && Math.abs(p.x - h.x) < 46) { if (NEW_DECOR.has(h.kind as never)) drawDecor2(c, h as never, x, GROUND, this.time); else drawDecor(c, h as never, x, GROUND, this.time, night); }
        if (near) drawHideRing(c, x, GROUND, this.hidden, this.time);
      });
      this.shots.forEach((s) => drawProj(c, s.big ? 'ex' : level.boss?.kind === 'clerk' ? 'seal' : 'pillow', s.x - this.camera, s.y, this.time));
      this.projs.forEach((pr) => drawProj(c, pr.kind, pr.x - this.camera, pr.y, this.time, pr.pink));
      this.warns.forEach((w) => drawWarn(c, w, GROUND, this.time));
    }
    if (!menu) this.drawForeground(level);
    this.drawRays(level); this.drawFog(level);
    this.drawLighting(level, lights);
    this.particles.forEach((particle) => {
      const px = particle.x - this.camera;
      if (px < -40 || px > this.width + 40 || particle.y < -40 || particle.y > 540) return;
      c.globalAlpha = Math.max(0, Math.min(1, (particle.life / particle.max) * 1.6)) * (particle.a ?? 1); c.fillStyle = particle.color; c.beginPath();
      c.arc(px, particle.y, particle.size + (particle.grow ?? 0) * (1 - particle.life / particle.max), 0, Math.PI * 2); c.fill();
    });
    c.globalAlpha = 1;
    this.drawPopups();
    this.drawAmbient(level, true);
    c.restore();
    this.drawVignette(level);
    if (!this.reduceMotion && !this.comfort.reduceFlash && this.flash > 0.01) { c.fillStyle = `rgba(${this.flashColor},${Math.min(0.3, this.flash * 0.32)})`; c.fillRect(0, 0, this.width, 480); }
    if (!menu) {
      const intro = level.mode === 'boss' ? 2.2 : 1.2; const k = Math.max(0, Math.min(1, (intro - this.state.elapsed) / 0.5));
      if (k > 0) { const h = 54 * (k * k * (3 - 2 * k)); c.fillStyle = 'rgba(8,10,8,.96)'; c.fillRect(0, 0, this.width, h); c.fillRect(0, 480 - h, this.width, h); }
      if (level.mode === 'explore') this.drawMinimap(level);
      this.drawExitBeacon(level);
    }
  }

  destroy() {
    cancelAnimationFrame(this.frame); this.observer.disconnect();
    window.removeEventListener('keydown', this.keyDown); window.removeEventListener('keyup', this.keyUp); window.removeEventListener('blur', this.blur); window.removeEventListener('pointerdown', this.pointer);
    this.motionQuery?.removeEventListener('change', this.motionChange);
    this.audio.close();
  }
}
