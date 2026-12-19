/* =========================================================================
   Procedural audio: a small adaptive music engine + sound effects.
   Every level and every cutscene has its own theme (scale, tempo, instruments,
   drums). The scale system accepts fractional semitones, so Persian modes (Shur
   with its neutral second, Hijaz) keep their real quarter-tone colour, and the
   boss fights use a swinging 1930s-style jazz band (walking bass, piano comping,
   ride cymbal, brass).
   ========================================================================= */

export const SCALES = {
  shur: [0, 1.5, 3, 5, 7, 8, 10],
  hijaz: [0, 1, 4, 5, 7, 8, 10],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
  mixo: [0, 2, 4, 5, 7, 9, 10],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  blues: [0, 2, 3, 5, 6, 7, 10],
} as const;

type Lead = 'pluck' | 'bell' | 'saw' | 'pulse' | 'flute' | 'brass' | 'none';
type Bass = 'sine' | 'triangle' | 'square' | 'sawtooth' | 'none';
type Drums = 'daf' | 'march' | 'four' | 'tick' | 'swing' | 'none';
export interface Theme {
  bpm: number; root: number; scale: readonly number[]; prog: number[]; lead: Lead; bass: Bass; drums: Drums;
  pad: boolean; seed: number; density: number; octave: number; ambience: 'wind' | 'birds' | 'crickets' | 'crowd' | 'none'; swing: number;
}

const T = (bpm: number, root: number, scale: readonly number[], prog: number[], lead: Lead, bass: Bass, drums: Drums, density: number, seed: number, ambience: Theme['ambience'] = 'none', swing = 0): Theme =>
  ({ bpm, root, scale, prog, lead, bass, drums, density, seed, ambience, pad: drums !== 'swing', octave: 1, swing });

/** Keys: level ids ("1".."14") and the story scenes. */
export const THEMES: Record<string, Theme> = {
  '1': T(108, 57, SCALES.shur, [0, 4, 3, 4], 'pluck', 'triangle', 'daf', 0.72, 11, 'birds'),
  '2': T(92, 50, SCALES.phrygian, [0, 4, 0, 5], 'bell', 'triangle', 'tick', 0.4, 23),
  '3': T(118, 52, SCALES.hijaz, [0, 4, 1, 4], 'pluck', 'triangle', 'daf', 0.75, 37, 'crowd'),
  '4': T(158, 52, SCALES.minor, [0, 5, 3, 6], 'saw', 'sawtooth', 'four', 0.82, 41),
  '5': T(132, 55, SCALES.minor, [0, 5, 6, 4], 'pulse', 'square', 'four', 0.78, 53),
  '6': T(180, 50, SCALES.blues, [0, 4, 3, 4, 0, 3, 4, 4], 'brass', 'triangle', 'swing', 0.82, 67, 'none', 1),
  '7': T(126, 55, SCALES.major, [0, 4, 5, 4], 'flute', 'triangle', 'march', 0.66, 79, 'birds'),
  '8': T(96, 48, SCALES.dorian, [0, 4, 3, 5], 'bell', 'triangle', 'tick', 0.42, 83),
  '9': T(188, 53, SCALES.mixo, [0, 4, 3, 4, 0, 3, 4, 4], 'brass', 'triangle', 'swing', 0.84, 89, 'none', 1),
  '10': T(110, 50, SCALES.mixo, [0, 3, 6, 4], 'flute', 'triangle', 'march', 0.58, 97, 'wind'),
  '11': T(114, 47, SCALES.phrygian, [0, 4, 1, 5], 'bell', 'sawtooth', 'tick', 0.52, 101),
  '12': T(156, 52, SCALES.hijaz, [0, 4, 1, 4], 'saw', 'sawtooth', 'four', 0.82, 113, 'wind'),
  '13': T(146, 45, SCALES.phrygian, [0, 4, 5, 1], 'pulse', 'square', 'march', 0.78, 127, 'crickets'),
  '14': T(192, 45, SCALES.blues, [0, 4, 3, 5, 0, 3, 4, 4], 'brass', 'square', 'swing', 0.88, 139, 'crickets', 1),
  prologue: T(112, 57, SCALES.shur, [0, 4, 3, 4], 'pluck', 'triangle', 'daf', 0.68, 151, 'birds'),
  party: T(134, 52, SCALES.hijaz, [0, 4, 1, 4], 'pluck', 'triangle', 'daf', 0.82, 163),
  chapter: T(100, 50, SCALES.minor, [0, 5, 3, 6], 'bell', 'triangle', 'march', 0.52, 171),
  ending: T(104, 55, SCALES.major, [0, 4, 5, 4], 'flute', 'triangle', 'daf', 0.66, 181, 'birds'),
  title: T(140, 55, SCALES.major, [0, 4, 5, 4, 0, 4, 5, 4], 'brass', 'triangle', 'swing', 0.78, 191, 'none', 1),
};

const rng = (seed: number) => () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

export class AudioEngine {
  enabled = true;
  intensity = 0;
  current = '';
  private ctx: AudioContext | null = null;
  private master!: GainNode; private musicBus!: GainNode; private sfxBus!: GainNode; private musicLP!: BiquadFilterNode;
  private revSend!: GainNode; private delaySend!: GainNode; private noiseBuf!: AudioBuffer;
  private theme: Theme | null = null;
  private timer: ReturnType<typeof setInterval> | null = null;
  private nextTime = 0; private step = 0; private smooth = 0; private leadHit = 0;
  private lead: { rhythm: number[][]; phrases: number[][] } | null = null;
  private amb: { src: AudioBufferSourceNode; gain: GainNode } | null = null;

  private init(): boolean {
    if (this.ctx) return true;
    try {
      const ctx = new AudioContext(); this.ctx = ctx;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
      this.master = ctx.createGain(); this.master.gain.value = this.enabled ? 0.85 : 0; this.master.connect(comp); comp.connect(ctx.destination);
      this.musicLP = ctx.createBiquadFilter(); this.musicLP.type = 'lowpass'; this.musicLP.frequency.value = 18000; this.musicLP.connect(this.master);
      this.musicBus = ctx.createGain(); this.musicBus.gain.value = 0.5; this.musicBus.connect(this.musicLP);
      this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = 0.9; this.sfxBus.connect(this.master);
      const len = ctx.sampleRate * 2; this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      const irLen = Math.floor(ctx.sampleRate * 1.8); const ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const a = ir.getChannelData(ch); for (let i = 0; i < irLen; i++) a[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 2.6); }
      const reverb = ctx.createConvolver(); reverb.buffer = ir; this.revSend = ctx.createGain(); const revOut = ctx.createGain(); revOut.gain.value = 0.35;
      this.revSend.connect(reverb); reverb.connect(revOut); revOut.connect(this.musicBus);
      const delay = ctx.createDelay(1); delay.delayTime.value = 0.3; const fb = ctx.createGain(); fb.gain.value = 0.3; delay.connect(fb); fb.connect(delay);
      const dOut = ctx.createGain(); dOut.gain.value = 0.3; delay.connect(dOut); dOut.connect(this.musicBus); this.delaySend = ctx.createGain(); this.delaySend.connect(delay);
      return true;
    } catch { this.ctx = null; return false; }
  }

  unlock() {
    if (!this.enabled || !this.init()) return;
    void this.ctx!.resume().catch(() => {});
  }
  private get live() { return !!this.ctx && this.ctx.state === 'running' && this.enabled; }

  setEnabled(on: boolean) {
    this.enabled = on;
    if (this.ctx) this.master.gain.setTargetAtTime(on ? 0.85 : 0, this.ctx.currentTime, 0.03);
    if (on) this.unlock();
  }

  pause(on: boolean) {
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.musicLP.frequency.setTargetAtTime(on ? 520 : 18000, now, 0.08);
    this.master.gain.setTargetAtTime(this.enabled ? (on ? 0.5 : 0.85) : 0, now, 0.08);
  }

  close() { this.stopMusic(); void this.ctx?.close().catch(() => {}); }

  /* ------------ primitives ------------ */
  private play(freq: number, t: number, dur: number, type: OscillatorType, vol: number, o: { a?: number; r?: number; lp?: number; det?: number; rev?: number; dly?: number; sweep?: number; vib?: number; dest?: AudioNode } = {}) {
    const ctx = this.ctx!; const osc = ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (o.sweep) osc.frequency.exponentialRampToValueAtTime(Math.max(20, freq * o.sweep), t + dur);
    if (o.det) osc.detune.value = o.det;
    if (o.vib) { const l = ctx.createOscillator(); const lg = ctx.createGain(); l.frequency.value = 5.5; lg.gain.value = o.vib; l.connect(lg); lg.connect(osc.detune); l.start(t); l.stop(t + dur + 0.1); }
    const g = ctx.createGain(); const a = Math.min(o.a ?? 0.005, dur * 0.5); const r = Math.min(o.r ?? 0.08, dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + a); g.gain.setValueAtTime(vol, Math.max(t + a, t + dur - r)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.03);
    let node: AudioNode = osc;
    if (o.lp) { const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = o.lp; osc.connect(f); node = f; }
    node.connect(g); g.connect(o.dest ?? this.musicBus);
    if (o.rev) { const s = ctx.createGain(); s.gain.value = o.rev; g.connect(s); s.connect(this.revSend); }
    if (o.dly) { const s = ctx.createGain(); s.gain.value = o.dly; g.connect(s); s.connect(this.delaySend); }
    osc.start(t); osc.stop(t + dur + 0.06);
  }

  private noise(t: number, dur: number, vol: number, type: BiquadFilterType, freq: number, q = 1, dest?: AudioNode, sweepTo?: number) {
    const ctx = this.ctx!; const src = ctx.createBufferSource(); src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur); f.Q.value = q;
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(dest ?? this.musicBus); src.start(t, Math.random() * 1.5); src.stop(t + dur + 0.02);
  }

  /* ------------ sound effects ------------ */
  sfx(name: string, i = 0) {
    if (!this.live) return;
    const t = this.ctx!.currentTime; const d = this.sfxBus;
    const p = (f: number, dur: number, type: OscillatorType, vol: number, o: Parameters<AudioEngine['play']>[5] = {}, at = 0) => this.play(f, t + at, dur, type, vol, { dest: d, ...o });
    const n = (dur: number, vol: number, type: BiquadFilterType, freq: number, q = 1, sweep?: number, at = 0) => this.noise(t + at, dur, vol, type, freq, q, d, sweep);
    switch (name) {
      case 'jump': p(300, 0.14, 'sine', 0.13, { sweep: 1.9 }); n(0.05, 0.05, 'highpass', 3000); break;
      case 'double': p(520, 0.16, 'sine', 0.12, { sweep: 2 }); p(1040, 0.1, 'triangle', 0.06, {}, 0.05); break;
      case 'land': p(110, 0.12, 'sine', 0.2, { sweep: 0.5 }); n(0.09, 0.12, 'lowpass', 700); break;
      case 'step': n(0.04, 0.035 + (i % 2) * 0.01, 'bandpass', 900 + (i % 3) * 250, 1.2); break;
      case 'pickup': { const base = 660 * Math.pow(2, [0, 2, 4, 7, 9][i % 5] / 12); p(base, 0.18, 'triangle', 0.13); p(base * 1.5, 0.22, 'triangle', 0.09, {}, 0.07); break; }
      case 'sugar': p(1568 + (i % 5) * 120, 0.07, 'sine', 0.07, { sweep: 1.3 }); break;
      case 'hurt': p(240, 0.3, 'sawtooth', 0.15, { sweep: 0.35, lp: 1400 }); n(0.22, 0.16, 'lowpass', 1800, 1, 300); break;
      case 'stomp': p(210, 0.12, 'sine', 0.18, { sweep: 0.5 }); p(560, 0.07, 'square', 0.07, { sweep: 1.5, lp: 2000 }, 0.02); break;
      case 'dash': n(0.2, 0.15, 'bandpass', 500, 1.5, 3200); p(260, 0.16, 'sine', 0.08, { sweep: 3 }); break;
      case 'spring': p(180, 0.3, 'triangle', 0.16, { sweep: 4.2 }); p(540, 0.18, 'sine', 0.07, { sweep: 1.4 }, 0.12); break;
      case 'checkpoint': [523, 659, 784].forEach((f, k) => p(f, 0.22, 'triangle', 0.1, {}, k * 0.08)); break;
      case 'talk': p(420 + (i % 5) * 40, 0.07, 'triangle', 0.08, { sweep: 1.15 }); p(630 + (i % 5) * 40, 0.06, 'triangle', 0.05, {}, 0.05); break;
      case 'npcDone': p(784, 0.5, 'sine', 0.1, { r: 0.4 }); p(1176, 0.5, 'sine', 0.06, { r: 0.4 }, 0.02); p(1568, 0.4, 'sine', 0.04, {}, 0.09); break;
      case 'ability': [523, 659, 784, 1047, 1319].forEach((f, k) => p(f, 0.3, 'triangle', 0.1, { r: 0.2 }, k * 0.07)); break;
      case 'throw': n(0.1, 0.1, 'bandpass', 1400, 1, 600); p(900, 0.08, 'sine', 0.05, { sweep: 0.5 }); break;
      case 'hit': p(320, 0.07, 'square', 0.08, { sweep: 0.6, lp: 1800 }); n(0.05, 0.06, 'highpass', 3000); break;
      case 'bossHit': p(170, 0.09, 'square', 0.12, { sweep: 0.5, lp: 1800 }); n(0.06, 0.09, 'highpass', 2500); break;
      case 'bossDie': for (let k = 0; k < 6; k++) { p(480 - k * 55, 0.3, 'sawtooth', 0.11, { sweep: 0.5, lp: 1800 }, k * 0.09); n(0.2, 0.1, 'lowpass', 1500, 1, 200, k * 0.1); } p(65, 0.9, 'sine', 0.25, { sweep: 0.6 }, 0.5); break;
      case 'stamp': p(85, 0.28, 'sine', 0.3, { sweep: 0.45 }); n(0.18, 0.2, 'lowpass', 900); break;
      case 'plane': n(0.35, 0.08, 'bandpass', 1800, 1, 700); break;
      case 'wave': p(140, 0.5, 'sawtooth', 0.07, { sweep: 1.6, lp: 700 }); n(0.4, 0.07, 'lowpass', 600); break;
      case 'whistle': p(1900, 0.4, 'sine', 0.1, { sweep: 1.35, vib: 40 }); break;
      case 'alert': p(880, 0.09, 'square', 0.07, { lp: 2400 }); p(660, 0.12, 'square', 0.07, { lp: 2400 }, 0.1); break;
      case 'parry': [1319, 1760, 2349].forEach((f, k) => p(f, 0.22, 'triangle', 0.1, { r: 0.15 }, k * 0.045)); n(0.25, 0.08, 'highpass', 7000); break;
      case 'ex': p(110, 0.6, 'sawtooth', 0.16, { sweep: 4, lp: 1800 }); n(0.5, 0.18, 'bandpass', 400, 1, 3600); p(784, 0.4, 'triangle', 0.08, { sweep: 2 }, 0.1); break;
      case 'ready': p(392, 0.12, 'square', 0.07, { lp: 2200 }); p(392, 0.12, 'square', 0.07, { lp: 2200 }, 0.16); p(523, 0.5, 'square', 0.09, { lp: 2200, r: 0.3, vib: 18 }, 0.32); p(659, 0.5, 'triangle', 0.06, {}, 0.32); break;
      case 'ko': p(880, 1.4, 'sine', 0.15, { r: 1.1 }); p(1320, 1.2, 'sine', 0.08, { r: 1 }, 0.02); p(1760, 0.9, 'sine', 0.05, { r: 0.8 }, 0.04); n(0.9, 0.16, 'lowpass', 2400, 1, 200); break;
      case 'card': n(0.05, 0.1, 'bandpass', 2400, 2); p(90, 0.2, 'sine', 0.12, { sweep: 0.6 }); break;
      case 'shock': p(988, 0.1, 'square', 0.08, { lp: 2600 }); p(740, 0.1, 'square', 0.08, { lp: 2600 }, 0.1); p(554, 0.28, 'square', 0.08, { lp: 2600, sweep: 0.8 }, 0.2); break;
      case 'cheer': [523, 659, 784, 1047].forEach((f, k) => p(f, 0.4, 'triangle', 0.07, { r: 0.3 }, k * 0.05)); n(0.8, 0.07, 'bandpass', 1100, 0.6); break;
      case 'bus': p(72, 2.4, 'sawtooth', 0.08, { lp: 320, vib: 24, r: 1 }); p(330, 0.3, 'square', 0.05, { lp: 900 }, 0.3); p(247, 0.4, 'square', 0.05, { lp: 900 }, 0.3); break;
      case 'clippers': p(112, 2.6, 'sawtooth', 0.07, { lp: 800, vib: 70, r: 0.8 }); n(2.4, 0.04, 'highpass', 5000, 1); break;
      case 'poof': n(0.35, 0.16, 'lowpass', 1600, 1, 300); p(320, 0.25, 'sine', 0.1, { sweep: 0.4 }); break;
      case 'win': [523, 659, 784, 1047, 784, 1047, 1319].forEach((f, k) => p(f, k > 4 ? 0.7 : 0.2, 'triangle', 0.13, { r: 0.3 }, k * 0.13)); [262, 330, 392].forEach((f) => p(f, 1.4, 'sine', 0.08, { r: 0.6 }, 0.5)); break;
      case 'lose': [392, 349, 311, 262, 196].forEach((f, k) => p(f, 0.4, 'sawtooth', 0.09, { lp: 900, r: 0.2 }, k * 0.2)); break;
      case 'click': p(900, 0.05, 'square', 0.04, { lp: 2600 }); break;
      default: break;
    }
  }

  /* ------------ music ------------ */
  playTheme(key: string | number) {
    const id = String(key); this.unlock();
    if (this.current === id && this.timer) return;
    this.stopMusic();
    const th = THEMES[id]; if (!th) return;
    this.current = id; this.theme = th; this.step = 0; this.leadHit = 0; this.nextTime = 0; this.smooth = 0;
    const r = rng(th.seed); const rhythm: number[][] = []; const phrases: number[][] = [];
    for (let v = 0; v < 4; v++) {
      const hits: number[] = []; for (let s = 0; s < 16; s++) { const w = s % 4 === 0 ? 0.85 : s % 2 === 0 ? 0.5 : 0.26; if (r() < Math.min(0.95, w * th.density * 1.35)) hits.push(s); }
      if (!hits.length) hits.push(0); rhythm.push(hits);
      let deg = Math.floor(r() * 5); const ph: number[] = [];
      for (let k = 0; k < 8; k++) { deg = Math.max(-2, Math.min(9, deg + [-2, -1, -1, 0, 1, 1, 2][Math.floor(r() * 7)])); ph.push(deg); }
      phrases.push(ph);
    }
    this.lead = { rhythm, phrases };
    this.startAmbience(th);
    this.timer = setInterval(() => this.pump(), 50);
  }

  stopMusic() {
    if (this.timer) clearInterval(this.timer);
    this.timer = null; this.theme = null; this.current = ''; this.stopAmbience();
  }

  private pump() {
    try {
      const ctx = this.ctx; const th = this.theme; if (!ctx || !th) return;
      if (!this.live) { this.nextTime = 0; return; }
      const now = ctx.currentTime;
      if (this.nextTime === 0 || this.nextTime < now - 0.05) this.nextTime = now + 0.06;
      this.smooth += (this.intensity - this.smooth) * 0.08;
      while (this.nextTime < now + 0.22) {
        this.schedule(this.step, this.nextTime);
        this.nextTime += 60 / (th.bpm * (1 + 0.12 * this.smooth)) / 4; this.step++;
      }
      this.ambTick(now);
    } catch { /* audio is optional */ }
  }

  private schedule(step: number, t0: number) {
    const th = this.theme!; const bar = Math.floor(step / 16); const s = step % 16; const I = this.smooth;
    const sd = 60 / (th.bpm * (1 + 0.12 * I)) / 4; const chord = th.prog[bar % th.prog.length];
    const swing = th.swing; const jazz = th.drums === 'swing';
    const t = swing && s % 4 === 2 ? t0 + sd * 0.62 * swing : t0;
    const semi = (deg: number) => th.scale[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7);
    const rootM = th.root + semi(chord);
    if (th.pad && s === 0) for (const off of [0, 2, 4]) this.play(hz(th.root + semi(chord + off)), t, sd * 15.6, 'triangle', 0.05, { a: sd * 4, r: sd * 5, lp: 1400, rev: 0.6 });
    if (jazz) {
      if (s % 4 === 0) this.play(hz(th.root + semi(chord + [0, 2, 4, 2][s / 4]) - 12), t, sd * 3.3, th.bass === 'none' ? 'triangle' : th.bass, 0.16, { a: 0.008, r: 0.08, lp: 620 });
      if (s === 6 || s === 14) for (const off of [0, 2, 4, 6]) { const f = hz(th.root + 12 + semi(chord + off)); this.play(f, t, sd * 1.5, 'square', 0.022, { a: 0.003, r: 0.07, lp: 2300 }); this.play(f, t, sd * 1.8, 'triangle', 0.035, { a: 0.003, r: 0.09 }); }
    } else {
      const bp = th.drums === 'four' ? [0, 3, 6, 8, 11, 14] : th.drums === 'march' ? [0, 6, 8, 14] : th.drums === 'daf' ? [0, 6, 10] : [0, 8];
      if (th.bass !== 'none' && bp.includes(s)) this.play(hz(rootM - 12 + (th.drums === 'four' && s === 8 ? 7 : 0)), t, sd * (s % 8 === 0 ? 3 : 1.6), th.bass, 0.11, { a: 0.01, r: 0.05, lp: th.bass === 'sine' ? 600 : 700 + I * 600 });
    }
    const hat = (v: number) => this.noise(t, 0.035, v, 'highpass', 7500, 1);
    const kick = (v: number) => { this.play(125, t, 0.16, 'sine', v, { sweep: 0.3, a: 0.001, r: 0.1 }); };
    const snare = (v: number) => { this.noise(t, 0.13, v, 'bandpass', 1900, 0.8); this.play(190, t, 0.06, 'triangle', v * 0.6, { sweep: 0.6, a: 0.001 }); };
    const dum = (v: number) => { this.play(165, t, 0.14, 'sine', v, { sweep: 0.42, a: 0.001, r: 0.09 }); this.noise(t, 0.05, v * 0.35, 'lowpass', 500); };
    const tak = (v: number) => this.noise(t, 0.07, v, 'bandpass', 2800, 1.4);
    switch (th.drums) {
      case 'daf': if (s === 0) dum(0.38); if (s === 6 || (s === 10 && I > 0.2)) dum(0.22); if (s === 4 || s === 12) tak(0.2); if (I > 0.3 ? s % 2 === 1 : s === 14) hat(0.05); break;
      case 'march': if (s === 0 || s === 8) kick(0.3); if (s === 4 || s === 12) snare(0.2); else if (s % 4 === 2) snare(0.07); break;
      case 'four': if (s % 4 === 0) kick(0.32); if (s === 4 || s === 12) snare(0.18); if (s % 4 === 2) hat(0.06); else if (I > 0.5 && s % 2 === 1) hat(0.035); break;
      case 'tick': if (s % 4 === 0) this.play(s === 0 ? 1500 : 1900, t, 0.03, 'square', s === 0 ? 0.045 : 0.025, { lp: 3000, a: 0.001 }); if (s === 0 && I > 0.4) kick(0.22); break;
      case 'swing':
        if ([0, 4, 6, 8, 12, 14].includes(s)) this.noise(t, 0.12, s % 4 === 0 ? 0.075 : 0.05, 'highpass', 6200, 0.8);
        if (s === 4 || s === 12) { this.noise(t, 0.04, 0.07, 'highpass', 9000); snare(0.07); }
        if (s % 4 === 0) kick(0.12 + (s === 0 ? 0.04 : 0));
        if (s === 15 && (bar % 4 === 3)) snare(0.12);
        break;
      default: break;
    }
    if (th.lead !== 'none' && this.lead) {
      const variant = [0, 0, 1, 0, 0, 0, 2, 3][bar % 8];
      if (this.lead.rhythm[variant].includes(s)) {
        const ph = this.lead.phrases[variant]; const deg = ph[this.leadHit % ph.length] + chord; this.leadHit++;
        const m = th.root + 12 * th.octave + semi(deg); const f = hz(m);
        switch (th.lead) {
          case 'pluck': this.play(f, t, sd * 3, 'triangle', 0.16, { a: 0.003, r: 0.2, lp: 3200, rev: 0.3, dly: 0.25 }); this.play(f, t, sd * 1.6, 'square', 0.035, { a: 0.002, lp: 2200 }); break;
          case 'bell': this.play(f, t, sd * 6, 'sine', 0.13, { r: 0.4, rev: 0.6, dly: 0.2 }); this.play(f * 2.01, t, sd * 4, 'sine', 0.04, { r: 0.3, rev: 0.5 }); this.play(f * 3, t, sd * 2.5, 'sine', 0.018, { rev: 0.4 }); break;
          case 'saw': this.play(f, t, sd * 1.8, 'sawtooth', 0.09, { a: 0.004, lp: 2600 + I * 1200, det: 7, dly: 0.2 }); break;
          case 'pulse': this.play(f, t, sd * 1.4, 'square', 0.08, { a: 0.003, lp: 3000, dly: 0.35 }); break;
          case 'flute': this.play(f, t, sd * 3, 'triangle', 0.13, { a: 0.04, r: 0.12, lp: 2600, vib: 14, rev: 0.5 }); break;
          case 'brass': this.play(f, t, sd * 2.4, 'sawtooth', 0.085, { a: 0.018, r: 0.1, lp: 2100 + I * 1400, vib: 24, dly: 0.14, rev: 0.2 }); this.play(f * Math.pow(2, -3 / 12), t, sd * 2.4, 'sawtooth', 0.04, { a: 0.02, r: 0.1, lp: 1800, vib: 20 }); break;
          default: break;
        }
      }
    }
  }

  /* ------------ ambience ------------ */
  private startAmbience(th: Theme) {
    this.stopAmbience();
    if (!this.ctx || !this.enabled || (th.ambience !== 'wind' && th.ambience !== 'crowd')) return;
    const ctx = this.ctx; const src = ctx.createBufferSource(); src.buffer = this.noiseBuf; src.loop = true;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = th.ambience === 'wind' ? 520 : 760; f.Q.value = th.ambience === 'wind' ? 0.7 : 0.4;
    const g = ctx.createGain(); g.gain.value = 0.0001; src.connect(f); f.connect(g); g.connect(this.sfxBus); src.start();
    this.amb = { src, gain: g };
  }
  private stopAmbience() { try { this.amb?.src.stop(); } catch { /* already stopped */ } this.amb = null; }
  private ambTick(now: number) {
    const th = this.theme!;
    if (this.amb) this.amb.gain.gain.setTargetAtTime((th.ambience === 'wind' ? 0.05 : 0.02) * (0.6 + 0.4 * Math.sin(now * 0.35) + 0.2 * this.smooth), now, 0.3);
    if (th.ambience === 'birds' && Math.random() < 0.012) { const f = 2400 + Math.random() * 800; this.play(f, now + 0.02, 0.08, 'sine', 0.035, { sweep: 1.5, dest: this.sfxBus }); this.play(f * 1.1, now + 0.11, 0.1, 'sine', 0.03, { sweep: 0.7, dest: this.sfxBus }); }
    if (th.ambience === 'crickets' && Math.random() < 0.06) for (let k = 0; k < 4; k++) this.play(4300, now + 0.02 + k * 0.06, 0.03, 'sine', 0.018, { dest: this.sfxBus });
  }
}
