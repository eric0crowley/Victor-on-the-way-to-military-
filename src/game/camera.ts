import { damp } from './traversal.ts';

export interface CameraState {
  x: number;
  y: number;
  lookX: number;
  zoom: number;
  shake: number;
  shakeX: number;
  shakeY: number;
  shakePhase: number;
  shakeDirX: number;
  shakeDirY: number;
}

export interface CameraInput {
  mode: 'run' | 'gun' | 'npc' | 'stealth' | 'explore' | 'escape' | 'precision' | 'boss';
  levelWidth: number;
  viewWidth: number;
  groundY: number;
  playerX: number;
  playerY: number;
  playerVx: number;
  playerFacing: number;
  dashing: boolean;
  escapeActive: boolean;
  bossX: number | null;
  nearNpcX: number | null;
  reduceMotion: boolean;
}

export function createCameraState(initialX = 0): CameraState {
  return {
    x: initialX,
    y: 0,
    lookX: 0,
    zoom: 0,
    shake: 0,
    shakeX: 0,
    shakeY: 0,
    shakePhase: 0,
    shakeDirX: 1,
    shakeDirY: 0.45,
  };
}

export function addCameraShake(
  state: CameraState,
  intensity: number,
  reduceMotion: boolean,
  dirX = 1,
  dirY = 0.55,
): void {
  if (reduceMotion || intensity <= 0) return;
  const mag = Math.hypot(dirX, dirY) || 1;
  state.shake = Math.max(state.shake, intensity);
  state.shakeDirX = dirX / mag;
  state.shakeDirY = dirY / mag;
}

export function addCameraZoom(state: CameraState, amount: number, reduceMotion: boolean): void {
  if (reduceMotion) return;
  state.zoom = Math.max(state.zoom, Math.min(0.08, amount));
}

export function snapCamera(state: CameraState, targetX: number): void {
  state.x = Math.max(0, targetX);
  state.y = 0;
  state.lookX = 0;
  state.zoom = 0;
  state.shake = 0;
  state.shakeX = 0;
  state.shakeY = 0;
}

/**
 * Advances cinematic camera framing:
 * - Velocity-driven look-ahead with deadzone so micro-taps never whip the screen.
 * - Extended forward sightline during escape chases.
 * - Gentle midpoint framing during NPC conversations.
 * - Subtle clamped vertical tracking on high jumps / springs without showing void below floor.
 * - Frame-rate independent exponential smoothing and directional damped shake.
 * - Full respect for `prefers-reduced-motion` (zero shake, zero zoom, zero vertical sway, calm lead).
 */
export function stepCamera(state: CameraState, input: CameraInput, dt: number): void {
  if (dt <= 0) return;

  const maxCamX = Math.max(0, input.levelWidth - input.viewWidth);
  const velRatio = Math.max(-1, Math.min(1, input.playerVx / 280));
  const deadzoneVel = Math.abs(input.playerVx) < 35 ? 0 : velRatio;

  let desiredLookX = 0;
  if (input.mode !== 'boss') {
    if (input.reduceMotion) {
      // Calm, predictable framing without directional whip.
      desiredLookX = 0;
    } else if (input.escapeActive) {
      // Extra forward sightline so pits, mud, and hazards remain readable at sprint speed.
      desiredLookX = input.viewWidth * 0.19 + deadzoneVel * 58;
    } else if (input.mode === 'npc' && input.nearNpcX !== null) {
      // Frame the conversation gracefully between hero and neighbor.
      desiredLookX = Math.max(-140, Math.min(140, (input.nearNpcX - input.playerX) * 0.52));
    } else {
      // Smooth velocity look-ahead plus gentle facing bias (never snapping 33% <-> 60%).
      const baseBias = input.playerFacing >= 0 ? input.viewWidth * 0.06 : -input.viewWidth * 0.05;
      const dashBoost = input.dashing ? input.playerFacing * 42 : 0;
      desiredLookX = baseBias + deadzoneVel * Math.min(100, input.viewWidth * 0.09) + dashBoost;
    }
  }

  const lookRate = input.escapeActive ? 4.2 : Math.abs(desiredLookX) < Math.abs(state.lookX) ? 2.2 : 3.4;
  state.lookX = damp(state.lookX, desiredLookX, lookRate, dt);

  let targetX = 0;
  if (input.mode === 'boss') {
    // Keep boss arena centered; allow tiny breathing shift toward action midpoint when motion enabled.
    if (!input.reduceMotion && input.bossX !== null) {
      const midpointOffset = (input.playerX + input.bossX) * 0.5 - input.viewWidth * 0.5;
      targetX = Math.max(-16, Math.min(16, midpointOffset * 0.09));
    }
  } else {
    targetX = Math.max(0, Math.min(maxCamX, input.playerX + state.lookX - input.viewWidth * 0.44));
  }

  const followRate = input.mode === 'boss' ? 4.5 : input.escapeActive ? 9.5 : 7.0;
  state.x = damp(state.x, targetX, followRate, dt);

  // Subtle upward camera lift when jumping very high (e.g., bazaar spring to y=50).
  // Positive camera Y is disallowed so empty void below the floor is never revealed.
  const heightAboveGround = Math.max(0, input.groundY - input.playerY);
  const desiredY = input.reduceMotion || input.mode === 'boss'
    ? 0
    : -Math.min(54, Math.max(0, (heightAboveGround - 150) * 0.34));
  state.y = damp(state.y, desiredY, 6.2, dt);

  // Gentle conversational micro-zoom while chatting with an NPC.
  const baseZoom = !input.reduceMotion && input.mode === 'npc' && input.nearNpcX !== null ? 0.018 : 0;
  if (state.zoom > baseZoom) {
    state.zoom = Math.max(baseZoom, damp(state.zoom, baseZoom, 5, dt));
  } else {
    state.zoom = damp(state.zoom, baseZoom, 3.2, dt);
  }
}

/** Advances directional damped shake and zoom decay using real (non-hitstop) time delta. */
export function stepCameraJuice(state: CameraState, realDt: number, reduceMotion: boolean): void {
  if (realDt <= 0) return;
  if (reduceMotion) {
    state.shake = 0;
    state.shakeX = 0;
    state.shakeY = 0;
    state.zoom = 0;
    return;
  }
  state.shake *= Math.exp(-realDt * 9.5);
  if (state.shake > 0.06) {
    state.shakePhase += realDt * 62;
    const primary = Math.sin(state.shakePhase);
    const secondary = Math.sin(state.shakePhase * 1.73 + 1.1) * 0.35;
    state.shakeX = (state.shakeDirX * primary + secondary) * state.shake;
    state.shakeY = (state.shakeDirY * Math.cos(state.shakePhase * 0.92) + secondary * 0.6) * state.shake;
  } else {
    state.shake = 0;
    state.shakeX = 0;
    state.shakeY = 0;
  }
}
