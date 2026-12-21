import type { Hazard, Platform } from './levels.ts';
import { isDropThroughPlatform } from './traversal.ts';

/** Vertical half-extent matching the drawn spinning pillow projectile (30x20 px). */
export const PILLOW_HALF_H = 12;

/**
 * Ground hazards occupy the last part of the level floor. The Canvas drawings
 * extend different heights, so the player-feet test must match their visible
 * silhouette rather than one shared arbitrary floor threshold.
 */
const GROUND_HAZARD_HEIGHT: Record<Hazard['kind'], number> = {
  glass: 36,
  spikes: 26,
  wire: 25,
};

export function overlapsGroundHazard(
  playerX: number,
  playerFeetY: number,
  hazard: Hazard,
  groundY: number,
  playerHalfWidth = 14,
): boolean {
  if (![playerX, playerFeetY, groundY, playerHalfWidth, hazard.x, hazard.w].every(Number.isFinite)) return false;
  if (hazard.w <= 0 || playerHalfWidth < 0) return false;
  const verticalContact = playerFeetY >= groundY - GROUND_HAZARD_HEIGHT[hazard.kind];
  const horizontalContact = playerX + playerHalfWidth > hazard.x && playerX - playerHalfWidth < hazard.x + hazard.w;
  return verticalContact && horizontalContact;
}

/**
 * Checks whether a thrown pillow projectile overlaps a ground-patrolling enemy,
 * accounting for the projectile's visible vertical radius instead of a 0px point.
 * Standing throws hit cats/goats/soldiers and cleanly clear floor rats; crouching throws hit rats too.
 */
export function overlapsShotEnemy(
  shotX: number,
  shotY: number,
  enemyX: number,
  box: { w: number; h: number },
  groundY: number,
  shotHalfH = PILLOW_HALF_H,
  shotHalfW = 6,
): boolean {
  if (![shotX, shotY, enemyX, box.w, box.h, groundY, shotHalfH, shotHalfW].every(Number.isFinite)) return false;
  if (box.w <= 0 || box.h <= 0 || shotHalfH < 0 || shotHalfW < 0) return false;
  const enemyTop = groundY - box.h;
  return (
    Math.abs(shotX - enemyX) < box.w + shotHalfW &&
    shotY + shotHalfH > enemyTop &&
    shotY - shotHalfH < groundY + 10
  );
}

/**
 * Solid horizontal side-wall blocking applies only to ground-resting obstacles.
 * Moving, crumbling, and elevated one-way drop-through platforms must never trap
 * or zero out the player's horizontal velocity mid-air or beside a crate ledge.
 */
export function hasSolidPlatformSide(
  platform: Platform,
  groundY: number,
  playerY: number,
  playerHeight = 65,
): boolean {
  if (platform.kind === 'moving' || platform.kind === 'crumble') return false;
  if (isDropThroughPlatform(platform, groundY)) return false;
  return playerY > platform.y + 15 && playerY - playerHeight < platform.y + platform.h && playerY <= groundY + 8;
}
