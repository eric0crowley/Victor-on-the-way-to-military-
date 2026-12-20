import type { Platform } from './levels.ts';

/**
 * Pure traversal physics constants and helpers.
 * Tuned to preserve every existing gap/platform reachability invariant while
 * adding responsive ground/air acceleration differentiation, turn-around traction,
 * subtle apex hang time, ledge-lip forgiveness, dash-jump cancel, and
 * backtracking-safe checkpoint detection.
 */
export const PHYSICS = {
  fixedDt: 1 / 120,
  maxFrameDt: 0.05,
  walkSpeed: 280,
  crouchSpeed: 125,
  mudMultiplier: 0.45,
  groundAccelRate: 18,
  groundTurnRate: 28,
  airAccelRate: 11.5,
  airTurnRate: 15.5,
  slickRate: 1.6,
  gravity: 1470,
  apexVyThreshold: 95,
  apexGravityMultiplier: 0.78,
  fallGravityMultiplier: 1.15,
  maxFallVy: 980,
  jumpVy: -650,
  doubleJumpVy: -610,
  jumpCutThreshold: -280,
  jumpCutMultiplier: 0.5,
  springVy: -930,
  parryVy: -520,
  coyoteTime: 0.12,
  jumpBufferTime: 0.15,
  dashBufferTime: 0.13,
  dashSpeed: 700,
  dashDuration: 0.19,
  dashExitSpeed: 320,
  dashJumpCancelAfter: 0.08,
  bossDashCooldown: 0.45,
  dashCooldown: 0.12,
  ledgeForgivenessPx: 9,
  playerHalfWidth: 14,
} as const;

/** Frame-rate independent exponential smoothing toward `target`. */
export function damp(current: number, target: number, rate: number, dt: number): number {
  if (dt <= 0) return current;
  const factor = 1 - Math.exp(-rate * dt);
  return current + (target - current) * factor;
}

/** Smoothly updates horizontal velocity with distinct ground/air/turn/slick feel. */
export function stepHorizontalVelocity(
  vx: number,
  target: number,
  dt: number,
  options: { grounded: boolean; slick: boolean },
): number {
  if (options.slick) return damp(vx, target, PHYSICS.slickRate, dt);
  const reversing = target !== 0 && vx !== 0 && Math.sign(target) !== Math.sign(vx);
  const rate = options.grounded
    ? (reversing ? PHYSICS.groundTurnRate : PHYSICS.groundAccelRate)
    : (reversing ? PHYSICS.airTurnRate : PHYSICS.airAccelRate);
  const next = damp(vx, target, rate, dt);
  // Snap tiny trailing crawl to exact zero so the character comes to a crisp stop.
  return target === 0 && Math.abs(next) < 1.5 ? 0 : next;
}

/**
 * Slightly reduces gravity near the jump apex when the player is holding jump
 * for readable air control, and slightly accelerates falling for snappy landings.
 */
export function gravityForVerticalStep(vy: number, holdingJump: boolean): number {
  if (holdingJump && Math.abs(vy) < PHYSICS.apexVyThreshold) {
    return PHYSICS.gravity * PHYSICS.apexGravityMultiplier;
  }
  if (vy > 0) return PHYSICS.gravity * PHYSICS.fallGravityMultiplier;
  return PHYSICS.gravity;
}

/**
 * Allows stepping cleanly onto a platform or ground lip when the player's feet
 * barely clip beneath the top edge while moving horizontally or descending.
 */
export function canLandOnSurface(
  oldY: number,
  newY: number,
  surfaceY: number,
  vy: number,
  dashing: boolean,
): boolean {
  if (vy < 0 && !dashing) return false;
  if (oldY <= surfaceY + 1 && newY >= surfaceY) return true;
  // Ledge-lip forgiveness & upward moving-platform tolerance without snapping from deep below.
  return (
    oldY <= surfaceY + PHYSICS.ledgeForgivenessPx &&
    newY >= surfaceY &&
    newY <= surfaceY + PHYSICS.ledgeForgivenessPx + 4
  );
}

/** True only for elevated thin platforms where intentional drop-through (S + Jump) makes sense. */
export function isDropThroughPlatform(platform: Platform, groundY: number): boolean {
  return platform.y + platform.h < groundY - 8 && platform.kind !== 'crumble';
}

/**
 * Number of collision sub-steps needed to prevent high-speed horizontal or vertical
 * tunneling through thin (16-18px) platforms or crates.
 */
export function movementSubSteps(vx: number, vy: number, dt: number): number {
  const maxTravel = Math.max(Math.abs(vx * dt), Math.abs(vy * dt));
  if (maxTravel <= 10) return 1;
  return Math.min(4, Math.ceil(maxTravel / 9));
}

/**
 * Backtracking-safe checkpoint activation:
 * - Never auto-claims checkpoints that start behind `startX` on spawn (fixes explore levels).
 * - Activates a checkpoint when the player genuinely crosses within its capture radius
 *   (even mid-jump over the flag) or passes forward past a right-side checkpoint near the ground.
 */
export function shouldTriggerCheckpoint(
  startX: number,
  playerX: number,
  playerY: number,
  groundY: number,
  checkpointX: number,
): boolean {
  const nearHorizontally = Math.abs(playerX - checkpointX) <= 56 && playerY >= groundY - 190;
  if (nearHorizontally) return true;
  const startedBefore = checkpointX > startX + 80;
  return startedBefore && playerX > checkpointX && playerY >= groundY - 90;
}

/** Fair chaser distance restored after falling into a pit in an escape stage. */
export function recoveryChaserX(currentChaserX: number, checkpointX: number, minGap = 380): number {
  return Math.min(currentChaserX, checkpointX - minGap);
}
