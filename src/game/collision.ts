import type { Hazard } from './levels.ts';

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
