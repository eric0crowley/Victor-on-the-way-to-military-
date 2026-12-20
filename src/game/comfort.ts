export interface ComfortPrefs {
  hudScale: number;
  highContrast: boolean;
  reduceFlash: boolean;
  haptics: boolean;
  showGhost: boolean;
}

export const COMFORT_STORAGE_KEY = 'sarbaz-comfort-v1';
export const HUD_SCALE_MIN = 0.85;
export const HUD_SCALE_MAX = 1.25;

export type HapticKind = 'jump' | 'dash' | 'parry' | 'damage' | 'complete';

export const HAPTIC_PULSE_MS: Readonly<Record<HapticKind, number>> = {
  jump: 10,
  dash: 14,
  parry: 20,
  damage: 38,
  complete: 24,
};

export function clampHudScale(value: unknown): number {
  const n = Number(value);
  if (!Number.isFinite(n)) return 1;
  return Number((Math.round(Math.max(HUD_SCALE_MIN, Math.min(HUD_SCALE_MAX, n)) / 0.05) * 0.05).toFixed(2));
}

export function defaultComfort(systemReduceMotion = false): ComfortPrefs {
  return {
    hudScale: 1,
    highContrast: false,
    reduceFlash: Boolean(systemReduceMotion),
    haptics: true,
    showGhost: true,
  };
}

export function parseComfort(raw: unknown, systemReduceMotion = false): ComfortPrefs {
  const base = defaultComfort(systemReduceMotion);
  if (!raw || typeof raw !== 'object') return base;
  const saved = raw as Partial<ComfortPrefs>;
  return {
    hudScale: clampHudScale(saved.hudScale ?? base.hudScale),
    highContrast: typeof saved.highContrast === 'boolean' ? saved.highContrast : base.highContrast,
    reduceFlash: typeof saved.reduceFlash === 'boolean' ? saved.reduceFlash : base.reduceFlash,
    haptics: typeof saved.haptics === 'boolean' ? saved.haptics : base.haptics,
    showGhost: typeof saved.showGhost === 'boolean' ? saved.showGhost : base.showGhost,
  };
}

export function applyComfort(
  prefs: ComfortPrefs,
  doc: Pick<Document, 'documentElement' | 'body'> | null = typeof document !== 'undefined' ? document : null,
): ComfortPrefs {
  const clean = parseComfort(prefs);
  if (doc) {
    doc.documentElement?.style?.setProperty('--hud-scale', String(clean.hudScale));
    if (doc.body?.dataset) {
      doc.body.dataset.highContrast = clean.highContrast ? 'true' : 'false';
      doc.body.dataset.reduceFlash = clean.reduceFlash ? 'true' : 'false';
    }
  }
  return clean;
}

/**
 * Safe haptic feedback helper:
 * - Respects explicit user toggle AND OS reduced-motion preference.
 * - Never throws on browsers without Vibration API.
 */
export function triggerHaptic(
  kind: HapticKind,
  prefs: Pick<ComfortPrefs, 'haptics'>,
  reduceMotion: boolean,
  nav: { vibrate?: (pattern: number) => boolean } | undefined = typeof navigator !== 'undefined' ? navigator : undefined,
): boolean {
  if (!prefs.haptics || reduceMotion) return false;
  const ms = HAPTIC_PULSE_MS[kind];
  if (!ms || typeof nav?.vibrate !== 'function') return false;
  try {
    nav.vibrate(ms);
    return true;
  } catch {
    return false;
  }
}
