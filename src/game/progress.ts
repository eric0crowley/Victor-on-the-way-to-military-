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
