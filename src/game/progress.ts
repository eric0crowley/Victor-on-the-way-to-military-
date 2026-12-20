import { LEVELS, type Level } from './levels.ts';
import { SCENES } from './story.ts';

export interface Profile {
  name: string;
  before?: string;
  after?: string;
}

export interface Progress {
  completed: number[];
  best: number;
  stars?: Record<string, number>;
  scores?: Record<string, number>;
  grades?: Record<string, string>;
}

export type Grade = 'D' | 'C' | 'B' | 'A' | 'S';
export const GRADE_ORDER: readonly Grade[] = ['D', 'C', 'B', 'A', 'S'];

export const STORAGE_KEYS = {
  sound: 'sarbaz-sound',
  profile: 'sarbaz-profile-v3',
  progress: 'sarbaz-progress-v4',
  seen: 'sarbaz-seen-v4',
} as const;

export function parseSound(raw: unknown): boolean {
  return typeof raw === 'boolean' ? raw : true;
}

function safeDataImage(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  if (value.length > 1_500_000) return undefined;
  if (!/^data:image\/(?:png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(value)) return undefined;
  return value;
}

export function parseProfile(raw: unknown): Profile {
  if (!raw || typeof raw !== 'object') return { name: 'ویکتور' };
  const saved = raw as Partial<Profile>;
  const before = safeDataImage(saved.before);
  const after = safeDataImage(saved.after);
  return {
    name: typeof saved.name === 'string' && saved.name.trim() ? saved.name.trim().slice(0, 22) : 'ویکتور',
    ...(before ? { before } : {}),
    ...(after ? { after } : {}),
  };
}

export function parseProgress(raw: unknown, levelCount = LEVELS.length): Progress {
  if (!raw || typeof raw !== 'object') return { completed: [], best: 0 };
  const saved = raw as Partial<Progress>;
  const validIndex = (key: string) => {
    if (!/^\d+$/.test(key)) return false;
    const n = Number(key);
    return Number.isInteger(n) && n >= 0 && n < levelCount;
  };
  const numberMap = (input: unknown, max = Number.MAX_SAFE_INTEGER) =>
    input && typeof input === 'object'
      ? (Object.fromEntries(
          Object.entries(input)
            .filter(([key, n]) => validIndex(key) && typeof n === 'number' && Number.isFinite(n) && n >= 0)
            .map(([key, n]) => [key, Math.min(max, n as number)]),
        ) as Record<string, number>)
      : undefined;
  const grades =
    saved.grades && typeof saved.grades === 'object'
      ? (Object.fromEntries(
          Object.entries(saved.grades).filter(
            ([key, grade]) => validIndex(key) && GRADE_ORDER.includes(String(grade) as Grade),
          ),
        ) as Record<string, string>)
      : undefined;
  const completed = Array.isArray(saved.completed)
    ? [...new Set(saved.completed.filter((n): n is number => Number.isInteger(n) && n >= 0 && n < levelCount))].sort(
        (a, b) => a - b,
      )
    : [];
  const best = typeof saved.best === 'number' && Number.isFinite(saved.best) && saved.best >= 0 ? Math.floor(saved.best) : 0;
  return { completed, best, stars: numberMap(saved.stars, 3), scores: numberMap(saved.scores), grades };
}

export function parseSeen(raw: unknown, validIds: readonly string[] = Object.keys(SCENES)): string[] {
  if (!Array.isArray(raw)) return [];
  const allowed = new Set(validIds);
  return [...new Set(raw.filter((item): item is string => typeof item === 'string' && allowed.has(item)))];
}

export function mergeCompletion(
  previous: Progress,
  levelIndex: number,
  score: number,
  stars: number,
  grade: string,
): Progress {
  const key = String(levelIndex);
  const safeScore = Number.isFinite(score) && score >= 0 ? Math.floor(score) : 0;
  const safeStars = Math.max(0, Math.min(3, Math.floor(Number.isFinite(stars) ? stars : 0)));
  const safeGrade: Grade = GRADE_ORDER.includes(grade as Grade) ? (grade as Grade) : 'D';
  const oldGrade = previous.grades?.[key] as Grade | undefined;
  const bestGrade =
    !oldGrade || GRADE_ORDER.indexOf(safeGrade) > GRADE_ORDER.indexOf(oldGrade) ? safeGrade : oldGrade;
  return {
    completed: [...new Set([...previous.completed, levelIndex])].sort((a, b) => a - b),
    best: Math.max(previous.best, safeScore),
    stars: { ...previous.stars, [key]: Math.max(previous.stars?.[key] ?? 0, safeStars) },
    scores: { ...previous.scores, [key]: Math.max(previous.scores?.[key] ?? 0, safeScore) },
    grades: { ...previous.grades, [key]: bestGrade },
  };
}

export interface RunStats {
  elapsed: number;
  sugar: number;
  sugarTotal: number;
  lives: number;
  hits: number;
  deaths: number;
  parries: number;
}

export interface RunEvaluation {
  bonusScore: number;
  stars: number;
  grade: Grade;
  clean: boolean;
  sugarRatio: number;
}

export function evaluateResults(level: Pick<Level, 'mode' | 'par'>, stats: RunStats): RunEvaluation {
  const elapsed = Math.max(0, Number.isFinite(stats.elapsed) ? stats.elapsed : 0);
  const timeFactor = Math.max(0, Math.min(1, level.par / Math.max(1, elapsed)));
  const sugarRatio = stats.sugarTotal > 0 ? Math.max(0, Math.min(1, stats.sugar / stats.sugarTotal)) : 1;
  const hitFactor =
    level.mode === 'precision'
      ? 1 - Math.min(1, stats.deaths / 20)
      : 1 - Math.min(1, stats.hits / 3);
  const pts = 0.3 * sugarRatio + 0.4 * hitFactor + 0.3 * timeFactor + (stats.parries > 0 ? 0.05 : 0);
  const grade: Grade = pts >= 0.93 ? 'S' : pts >= 0.8 ? 'A' : pts >= 0.65 ? 'B' : pts >= 0.5 ? 'C' : 'D';
  const clean =
    level.mode === 'precision'
      ? stats.deaths <= 8
      : level.mode === 'boss'
        ? stats.lives >= 2
        : stats.hits === 0;
  const stars = 1 + (sugarRatio >= 0.7 ? 1 : 0) + (clean && sugarRatio >= 0.9 ? 1 : 0);
  const bonusScore =
    500 +
    Math.max(0, stats.lives) * 100 +
    Math.max(0, 180 - Math.floor(elapsed)) * 5 -
    (level.mode === 'precision' ? Math.min(400, stats.deaths * 15) : 0);
  return { bonusScore, stars, grade, clean, sugarRatio };
}

export type NextRoute = { kind: 'cutscene'; id: 'party' | 'chapter' | 'ending' } | { kind: 'level'; index: number };

/** Single source of truth for post-stage routing (used by both the Continue button and Enter key). */
export function nextRouteForLevel(levelIndex: number, totalLevels = LEVELS.length): NextRoute {
  if (levelIndex === 4) return { kind: 'cutscene', id: 'party' };
  if (levelIndex === 5) return { kind: 'cutscene', id: 'chapter' };
  if (levelIndex === totalLevels - 1) return { kind: 'cutscene', id: 'ending' };
  return { kind: 'level', index: Math.max(0, Math.min(totalLevels - 1, levelIndex + 1)) };
}

export function starCriteriaLabel(level: Pick<Level, 'mode' | 'bonuses' | 'par'>): string {
  const sugarPart = level.bonuses.length > 0 ? '≥۹۰٪ قند' : 'تکمیل مرحله';
  const cleanPart =
    level.mode === 'precision' ? '≤۸ افتادن' : level.mode === 'boss' ? '≥۲ جان باقی‌مانده' : 'بدون ضربه';
  return `۳★: ${sugarPart} + ${cleanPart} · S: زمان هدف`;
}

export interface BackupPayload {
  v: 1;
  progress: Progress;
  seen: string[];
}

const BACKUP_PREFIX = 'SS1';
const BACKUP_MAX_LENGTH = 32_000;

function fnv1aHex(input: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let bin = '';
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(input: string): Uint8Array {
  const normalized = input.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const bin = atob(padded);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

/**
 * Encodes progress and seen cutscenes (excluding large custom portrait images)
 * into a portable, integrity-checked recovery code safe for copy/paste or JSON backup.
 */
export function encodeBackup(progress: Progress, seen: readonly string[]): string {
  const bodyObj = {
    v: 1,
    p: {
      completed: [...new Set(progress.completed)].sort((a, b) => a - b),
      best: Math.max(0, Math.floor(progress.best || 0)),
      stars: progress.stars ?? {},
      scores: progress.scores ?? {},
      grades: progress.grades ?? {},
    },
    s: [...new Set(seen)],
  };
  const payload = bytesToBase64Url(new TextEncoder().encode(JSON.stringify(bodyObj)));
  return `${BACKUP_PREFIX}.${payload}.${fnv1aHex(payload)}`;
}

export function decodeBackup(
  rawCode: string,
  levelCount = LEVELS.length,
  validSceneIds: readonly string[] = Object.keys(SCENES),
): { ok: true; data: BackupPayload } | { ok: false; error: string } {
  const trimmed = String(rawCode ?? '').trim();
  if (!trimmed) return { ok: false, error: 'کد پشتیبان خالی است.' };
  if (trimmed.length > BACKUP_MAX_LENGTH) return { ok: false, error: 'حجم کد پشتیبان بیش از حد مجاز است.' };
  const parts = trimmed.split('.');
  if (parts.length !== 3 || parts[0] !== BACKUP_PREFIX) {
    return { ok: false, error: 'قالب کد پشتیبان معتبر نیست.' };
  }
  const [, payload, checksum] = parts;
  if (!/^[A-Za-z0-9_-]+$/.test(payload) || !/^[0-9a-f]{8}$/i.test(checksum)) {
    return { ok: false, error: 'کد پشتیبان ناقص است.' };
  }
  if (fnv1aHex(payload) !== checksum.toLowerCase()) {
    return { ok: false, error: 'کد پشتیبان دست‌کاری شده یا آسیب دیده است.' };
  }
  try {
    const parsed = JSON.parse(new TextDecoder().decode(base64UrlToBytes(payload))) as {
      v?: unknown;
      p?: unknown;
      s?: unknown;
    };
    if (!parsed || typeof parsed !== 'object' || parsed.v !== 1) {
      return { ok: false, error: 'نسخهٔ کد پشتیبان پشتیبانی نمی‌شود.' };
    }
    return {
      ok: true,
      data: {
        v: 1,
        progress: parseProgress(parsed.p, levelCount),
        seen: parseSeen(parsed.s, validSceneIds),
      },
    };
  } catch {
    return { ok: false, error: 'خواندن کد پشتیبان ناموفق بود.' };
  }
}

/** Monotonic merge: importing an older backup never lowers existing best scores, stars, or grades. */
export function mergeBackup(
  currentProgress: Progress,
  currentSeen: readonly string[],
  incoming: BackupPayload,
): { progress: Progress; seen: string[] } {
  let merged = parseProgress(currentProgress);
  const completedSet = new Set([...merged.completed, ...incoming.progress.completed]);
  const allKeys = new Set([
    ...Object.keys(merged.stars ?? {}),
    ...Object.keys(incoming.progress.stars ?? {}),
    ...Object.keys(merged.scores ?? {}),
    ...Object.keys(incoming.progress.scores ?? {}),
    ...Object.keys(merged.grades ?? {}),
    ...Object.keys(incoming.progress.grades ?? {}),
  ]);
  const stars: Record<string, number> = { ...merged.stars };
  const scores: Record<string, number> = { ...merged.scores };
  const grades: Record<string, string> = { ...merged.grades };
  for (const key of allKeys) {
    if (incoming.progress.stars?.[key] !== undefined) {
      stars[key] = Math.max(stars[key] ?? 0, incoming.progress.stars[key]);
    }
    if (incoming.progress.scores?.[key] !== undefined) {
      scores[key] = Math.max(scores[key] ?? 0, incoming.progress.scores[key]);
    }
    const gIn = incoming.progress.grades?.[key] as Grade | undefined;
    const gCur = grades[key] as Grade | undefined;
    if (gIn && (!gCur || GRADE_ORDER.indexOf(gIn) > GRADE_ORDER.indexOf(gCur))) {
      grades[key] = gIn;
    }
  }
  merged = {
    completed: [...completedSet].sort((a, b) => a - b),
    best: Math.max(merged.best, incoming.progress.best),
    stars,
    scores,
    grades,
  };
  return {
    progress: merged,
    seen: [...new Set([...currentSeen, ...incoming.seen])],
  };
}
