/**
 * Personal-best Ghost Runner for precision and escape stages.
 * Records compact 10 Hz [x, y, facing] samples and replays them smoothly
 * via linear interpolation using the existing lightweight ghost hero rig.
 */
export type GhostSample = readonly [x: number, y: number, facing: 1 | -1];

export interface GhostRun {
  time: number;
  frames: GhostSample[];
}

export type GhostStore = Record<string, GhostRun>;

export const GHOST_STORAGE_KEY = 'sarbaz-ghost-v1';
export const GHOST_SAMPLE_HZ = 10;
export const GHOST_SAMPLE_INTERVAL = 1 / GHOST_SAMPLE_HZ;
export const GHOST_MAX_SAMPLES = 1500; // 150 seconds at 10 Hz

export function isGhostMode(mode: string): boolean {
  return mode === 'precision' || mode === 'escape';
}

export class GhostRecorder {
  private acc = 0;
  frames: GhostSample[] = [];

  reset(): void {
    this.acc = 0;
    this.frames = [];
  }

  sample(dt: number, x: number, y: number, facing: number): void {
    if (this.frames.length >= GHOST_MAX_SAMPLES || dt <= 0) return;
    const face: 1 | -1 = facing >= 0 ? 1 : -1;
    if (this.frames.length === 0) {
      this.frames.push([Math.round(x), Math.round(y), face]);
      return;
    }
    this.acc += dt;
    while (this.acc >= GHOST_SAMPLE_INTERVAL && this.frames.length < GHOST_MAX_SAMPLES) {
      this.acc -= GHOST_SAMPLE_INTERVAL;
      this.frames.push([Math.round(x), Math.round(y), face]);
    }
  }
}

export function sampleGhostAt(
  frames: readonly GhostSample[],
  elapsed: number,
): { x: number; y: number; facing: 1 | -1 } | null {
  if (!frames.length || !Number.isFinite(elapsed) || elapsed < 0) return null;
  const cursor = elapsed * GHOST_SAMPLE_HZ;
  const index = Math.floor(cursor);
  if (index >= frames.length - 1) {
    const last = frames[frames.length - 1];
    return { x: last[0], y: last[1], facing: last[2] };
  }
  const a = frames[index];
  const b = frames[index + 1];
  const t = cursor - index;
  return {
    x: a[0] + (b[0] - a[0]) * t,
    y: a[1] + (b[1] - a[1]) * t,
    facing: t < 0.5 ? a[2] : b[2],
  };
}

function isValidSample(value: unknown): value is GhostSample {
  if (!Array.isArray(value) || value.length !== 3) return false;
  const [x, y, f] = value;
  return (
    typeof x === 'number' && Number.isFinite(x) && Math.abs(x) < 20_000 &&
    typeof y === 'number' && Number.isFinite(y) && y > -500 && y < 1200 &&
    (f === 1 || f === -1)
  );
}

export function parseGhostStore(raw: unknown, levelCount = 14): GhostStore {
  if (!raw || typeof raw !== 'object') return {};
  const out: GhostStore = {};
  for (const [key, entry] of Object.entries(raw as Record<string, unknown>)) {
    if (!/^\d+$/.test(key)) continue;
    const idx = Number(key);
    if (!Number.isInteger(idx) || idx < 0 || idx >= levelCount) continue;
    if (!entry || typeof entry !== 'object') continue;
    const candidate = entry as Partial<GhostRun>;
    if (typeof candidate.time !== 'number' || !Number.isFinite(candidate.time) || candidate.time <= 0.5 || candidate.time > 900) {
      continue;
    }
    if (!Array.isArray(candidate.frames) || candidate.frames.length < 4 || candidate.frames.length > GHOST_MAX_SAMPLES) {
      continue;
    }
    if (!candidate.frames.every(isValidSample)) continue;
    out[key] = {
      time: Number(candidate.time.toFixed(2)),
      frames: candidate.frames.map(([x, y, f]) => [Math.round(x), Math.round(y), f] as const),
    };
  }
  return out;
}

export function saveGhostIfBest(
  store: GhostStore,
  levelIndex: number,
  elapsed: number,
  frames: readonly GhostSample[],
): { store: GhostStore; improved: boolean } {
  if (!Number.isFinite(elapsed) || elapsed <= 0.5 || frames.length < 4) {
    return { store, improved: false };
  }
  const key = String(levelIndex);
  const existing = store[key];
  const roundedTime = Number(elapsed.toFixed(2));
  if (existing && existing.time <= roundedTime) {
    return { store, improved: false };
  }
  const trimmed = frames.slice(0, GHOST_MAX_SAMPLES).map(([x, y, f]) => [Math.round(x), Math.round(y), f] as const);
  return {
    store: {
      ...store,
      [key]: { time: roundedTime, frames: trimmed },
    },
    improved: true,
  };
}
