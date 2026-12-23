/* =========================================================================
   Adaptive Web Audio score + sound effects.
   Themes use written, repeatable hooks over stable chord and bass patterns; the
   melody is no longer improvised from random notes each time a stage starts.
   Persian modes retain their scale colors, while boss themes use restrained
   swing accents rather than a wall of synthetic noise.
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
const PHRASES: readonly (readonly number[])[] = [
  [0, -1, 2, -1, 4, -1, 2, -1, 5, -1, 4, -1, 2, -1, 1, -1],
  [4, -1, 2, 1, 0, -1, -1, -1, 2, -1, 4, -1, 5, 4, 2, -1],
  [0, 2, 4, -1, 5, 4, 2, -1, 1, 2, 4, -1, 2, 1, 0, -1],
  [5, -1, 4, -1, 2, -1, 0, -1, 2, -1, 4, -1, 2, -1, 1, -1],
  [0, -1, 3, -1, 4, 3, 2, -1, 0, -1, 2, -1, 5, 4, 2, -1],
] as const;

export interface Theme {
  bpm: number; root: number; scale: readonly number[]; prog: number[]; lead: Lead; bass: Bass; drums: Drums;
  pad: boolean; seed: number; density: number; octave: number; phrase: readonly number[]; ambience: 'wind' | 'birds' | 'crickets' | 'crowd' | 'none'; swing: number;
}

const T = (bpm: number, root: number, scale: readonly number[], prog: number[], lead: Lead, bass: Bass, drums: Drums, density: number, seed: number, ambience: Theme['ambience'] = 'none', swing = 0, phrase: readonly number[] = PHRASES[Math.abs(seed) % PHRASES.length]): Theme =>
  ({ bpm, root, scale, prog, lead, bass, drums, density, seed, ambience, pad: drums !== 'swing', octave: 1, phrase, swing });

/** Keys: level ids ("1".."14") and the story scenes. */
export const THEMES: Record<string, Theme> = {
  '1': T(104, 57, SCALES.shur, [0, 4, 3, 4], 'pluck', 'triangle', 'daf', 0.5, 11, 'birds'),
  '2': T(88, 50, SCALES.phrygian, [0, 4, 0, 5], 'bell', 'sine', 'tick', 0.35, 23),
  '3': T(112, 52, SCALES.hijaz, [0, 4, 1, 4], 'pluck', 'triangle', 'daf', 0.52, 37, 'crowd'),
  '4': T(132, 52, SCALES.minor, [0, 5, 3, 6], 'flute', 'triangle', 'march', 0.52, 41),
  '5': T(118, 55, SCALES.minor, [0, 5, 6, 4], 'pluck', 'triangle', 'daf', 0.5, 53),
  '6': T(142, 50, SCALES.blues, [0, 4, 3, 4], 'brass', 'triangle', 'swing', 0.56, 67, 'none', 0.24),
  '7': T(112, 55, SCALES.major, [0, 4, 5, 3], 'flute', 'triangle', 'march', 0.48, 79, 'birds'),
  '8': T(86, 48, SCALES.dorian, [0, 4, 3, 5], 'bell', 'sine', 'tick', 0.32, 83),
  '9': T(146, 53, SCALES.mixo, [0, 4, 3, 4], 'brass', 'triangle', 'swing', 0.58, 89, 'none', 0.24),
  '10': T(100, 50, SCALES.mixo, [0, 3, 6, 4], 'flute', 'triangle', 'march', 0.4, 97, 'wind'),
  '11': T(102, 47, SCALES.phrygian, [0, 4, 1, 5], 'bell', 'triangle', 'tick', 0.4, 101),
  '12': T(136, 52, SCALES.hijaz, [0, 4, 1, 4], 'flute', 'triangle', 'march', 0.53, 113, 'wind'),
  '13': T(124, 45, SCALES.phrygian, [0, 4, 5, 1], 'pluck', 'triangle', 'march', 0.52, 127, 'crickets'),
  '14': T(150, 45, SCALES.blues, [0, 4, 3, 5], 'brass', 'triangle', 'swing', 0.62, 139, 'crickets', 0.24),
  prologue: T(100, 57, SCALES.shur, [0, 4, 3, 4], 'pluck', 'triangle', 'daf', 0.42, 151, 'birds'),
  party: T(114, 52, SCALES.major, [0, 4, 5, 3], 'pluck', 'triangle', 'daf', 0.52, 163),
  chapter: T(88, 50, SCALES.minor, [0, 5, 3, 6], 'bell', 'triangle', 'march', 0.35, 171),
  ending: T(94, 55, SCALES.major, [0, 4, 5, 3], 'flute', 'triangle', 'daf', 0.4, 181, 'birds'),
  title: T(116, 55, SCALES.major, [0, 4, 5, 3], 'pluck', 'triangle', 'swing', 0.58, 191, 'none', 0.22, PHRASES[2]),
};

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
  private nextTime = 0; private step = 0; private smooth = 0;
  private isPaused = false; private isMuffled = false;
  private amb: { src: AudioBufferSourceNode; gain: GainNode } | null = null;

  private init(): boolean {
    if (this.ctx) return true;
    try {
      const ctx = new AudioContext(); this.ctx = ctx;
      const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4;
      this.master = ctx.createGain(); this.master.gain.value = this.enabled ? 0.85 : 0; this.master.connect(comp); comp.connect(ctx.destination);
      this.musicLP = ctx.createBiquadFilter(); this.musicLP.type = 'lowpass'; this.musicLP.frequency.value = 18000; this.musicLP.connect(this.master);
      this.musicBus = ctx.createGain(); this.musicBus.gain.value = 0.34; this.musicBus.connect(this.musicLP);
      this.sfxBus = ctx.createGain(); this.sfxBus.gain.value = 0.72; this.sfxBus.connect(this.master);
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
    if (on) {
      this.unlock();
      if (this.theme && !this.amb) this.startAmbience(this.theme);
    } else {
      this.stopAmbience();
    }
  }

  private syncMusicFilter() {
    if (!this.ctx) return;
    const freq = this.isPaused ? 520 : this.isMuffled ? 850 : 18000;
    this.musicLP.frequency.setTargetAtTime(freq, this.ctx.currentTime, 0.085);
  }

  pause(on: boolean) {
    this.isPaused = on;
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.syncMusicFilter();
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

  /** Smoothly muffles music via low-pass filter (stealth hiding, cutscenes); preserves pause state. */
  setMuffled(on: boolean) {
    this.isMuffled = on;
    this.syncMusicFilter();
  }

  /* ------------ sound effects ------------ */
  sfx(name: string, i = 0, surface: 'dirt' | 'stone' | 'wood' | 'tile' = 'dirt') {
    if (!this.live) return;
    const t = this.ctx!.currentTime; const d = this.sfxBus;
    const p = (f: number, dur: number, type: OscillatorType, vol: number, o: Parameters<AudioEngine['play']>[5] = {}, at = 0) => this.play(f, t + at, dur, type, vol, { dest: d, ...o });
    const n = (dur: number, vol: number, type: BiquadFilterType, freq: number, q = 1, sweep?: number, at = 0) => this.noise(t + at, dur, vol, type, freq, q, d, sweep);
    switch (name) {
      case 'jump': p(300, 0.14, 'sine', 0.13, { sweep: 1.9 }); n(0.05, 0.05, 'highpass', 3000); break;
      case 'double': p(520, 0.16, 'sine', 0.12, { sweep: 2 }); p(1040, 0.1, 'triangle', 0.06, {}, 0.05); break;
      case 'land': p(110, 0.12, 'sine', 0.2, { sweep: 0.5 }); n(0.09, 0.12, 'lowpass', 700); break;
      case 'step': {
        if (surface === 'wood') { p(145 + (i % 2) * 18, 0.05, 'triangle', 0.05, { sweep: 0.6 }); n(0.035, 0.025, 'bandpass', 620, 1.5); }
        else if (surface === 'tile') { n(0.028, 0.038 + (i % 2) * 0.01, 'highpass', 2200 + (i % 3) * 300, 1.2); p(420, 0.025, 'sine', 0.02); }
        else if (surface === 'stone') { n(0.038, 0.038 + (i % 2) * 0.01, 'bandpass', 1450 + (i % 3) * 280, 1.4); }
        else { n(0.048, 0.034 + (i % 2) * 0.01, 'bandpass', 780 + (i % 3) * 190, 0.9); }
        break;
      }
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
    this.current = id; this.theme = th; this.step = 0; this.nextTime = 0; this.smooth = 0;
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
    const sd = 60 / (th.bpm * (1 + 0.06 * I)) / 4; const chord = th.prog[bar % th.prog.length];
    const swing = th.swing; const t = swing && s % 4 === 2 ? t0 + sd * 0.5 * swing : t0;
    const semi = (deg: number) => th.scale[((deg % 7) + 7) % 7] + 12 * Math.floor(deg / 7);
    const note = (degree: number, octave = 0) => hz(th.root + semi(chord + degree) + octave * 12);
    const bassRoot = note(0, -1); const bassFifth = note(4, -1);

    // Four-bar harmonic loop: soft sustained triads, a measured root/fifth bass,
    // and a written 16-step hook replace the old random-note generator.
    if (th.pad && s === 0) {
      for (const interval of [0, 2, 4]) this.play(note(interval, 0), t, sd * 15.4, 'triangle', 0.028, { a: sd * 3, r: sd * 5, lp: 1200, rev: 0.45 });
    }
    if (th.bass !== 'none' && [0, 4, 8, 12].includes(s)) {
      const f = s === 4 || s === 12 ? bassFifth : bassRoot;
      this.play(f, t, sd * 3.2, th.bass === 'square' ? 'triangle' : th.bass, 0.105, { a: 0.008, r: 0.09, lp: 500 });
    }

    const hat = (v: number) => this.noise(t, 0.028, v, 'highpass', 7800, 0.8);
    const kick = (v: number) => this.play(118, t, 0.14, 'sine', v, { sweep: 0.34, a: 0.002, r: 0.09 });
    const snare = (v: number) => { this.noise(t, 0.09, v, 'bandpass', 1850, 0.75); this.play(185, t, 0.055, 'triangle', v * 0.45, { sweep: 0.58, a: 0.001 }); };
    if (th.drums !== 'none') {
      if (s === 0 || s === 8) kick(th.drums === 'swing' ? 0.18 : 0.23);
      if (s === 4 || s === 12) snare(th.drums === 'tick' ? 0.06 : 0.12);
      if ([2, 6, 10, 14].includes(s)) hat(th.drums === 'tick' ? 0.012 : 0.025);
      if (th.drums === 'march' && s === 14) snare(0.055);
      if (th.drums === 'daf' && s === 6) this.play(note(0, -1) * 1.5, t, 0.12, 'sine', 0.09, { sweep: 0.72, r: 0.08 });
    }

    const degree = th.phrase[s];
    if (th.lead !== 'none' && degree !== undefined && degree >= 0) {
      const f = note(degree, th.octave);
      const accented = s % 4 === 0;
      const vel = accented ? 0.115 : 0.078;
      switch (th.lead) {
        case 'pluck':
          this.play(f, t, sd * 2.5, 'triangle', vel, { a: 0.004, r: sd * 1.4, lp: 3400, rev: 0.22, dly: 0.1 });
          this.play(f * 2, t, sd * 1.2, 'sine', 0.018, { a: 0.002, r: sd * 0.7, lp: 5000 });
          break;
        case 'bell': this.play(f, t, sd * 4, 'sine', vel * 0.8, { r: sd * 2.4, rev: 0.34, dly: 0.1 }); break;
        case 'saw': this.play(f, t, sd * 1.8, 'sawtooth', vel * 0.55, { a: 0.008, r: sd, lp: 1900 + I * 500 }); break;
        case 'pulse': this.play(f, t, sd * 1.4, 'square', vel * 0.5, { a: 0.004, r: sd * 0.8, lp: 2200 }); break;
        case 'flute': this.play(f, t, sd * 3.2, 'triangle', vel * 0.82, { a: 0.035, r: sd * 1.2, lp: 2400, vib: 7, rev: 0.25 }); break;
        case 'brass':
          this.play(f, t, sd * 2.2, 'sawtooth', vel * 0.42, { a: 0.025, r: sd, lp: 1500 + I * 500, det: 4, rev: 0.12 });
          this.play(f * Math.pow(2, -3 / 12), t, sd * 2, 'triangle', vel * 0.24, { a: 0.03, r: sd, lp: 1200 });
          break;
        default: break;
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
  private stopAmbience() {
    if (!this.amb) return;
    try { this.amb.src.stop(); } catch { /* already stopped */ }
    try { this.amb.src.disconnect(); this.amb.gain.disconnect(); } catch { /* ignore */ }
    this.amb = null;
  }
  private ambTick(now: number) {
    const th = this.theme!;
    if (this.amb) this.amb.gain.gain.setTargetAtTime((th.ambience === 'wind' ? 0.05 : 0.02) * (0.6 + 0.4 * Math.sin(now * 0.35) + 0.2 * this.smooth), now, 0.3);
    if (th.ambience === 'birds' && Math.random() < 0.012) { const f = 2400 + Math.random() * 800; this.play(f, now + 0.02, 0.08, 'sine', 0.035, { sweep: 1.5, dest: this.sfxBus }); this.play(f * 1.1, now + 0.11, 0.1, 'sine', 0.03, { sweep: 0.7, dest: this.sfxBus }); }
    if (th.ambience === 'crickets' && Math.random() < 0.06) for (let k = 0; k < 4; k++) this.play(4300, now + 0.02 + k * 0.06, 0.03, 'sine', 0.018, { dest: this.sfxBus });
  }
}
