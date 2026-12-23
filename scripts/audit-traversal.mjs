import assert from 'node:assert/strict';
import { GROUND, LEVELS } from '../src/game/levels.ts';
import {
  PHYSICS,
  canLandOnSurface,
  damp,
  gravityForVerticalStep,
  isDropThroughPlatform,
  movementSubSteps,
  recoveryChaserX,
  shouldTriggerCheckpoint,
  stepHorizontalVelocity,
} from '../src/game/traversal.ts';

let checks = 0;
const pass = (cond, msg) => {
  assert.ok(cond, msg);
  checks++;
};

// 1. Frame-rate independence of exponential damping across 30/60/120/144Hz.
function simDamp(hz, seconds = 0.5) {
  const steps = Math.round(hz * seconds);
  const dt = seconds / steps;
  let v = 0;
  for (let i = 0; i < steps; i++) v = damp(v, 280, PHYSICS.groundAccelRate, dt);
  return v;
}
const d30 = simDamp(30);
const d60 = simDamp(60);
const d120 = simDamp(120);
const d144 = simDamp(144);
pass(Math.abs(d30 - d120) < 0.05, `damp 30Hz vs 120Hz drift too large: ${d30} vs ${d120}`);
pass(Math.abs(d60 - d144) < 0.05, `damp 60Hz vs 144Hz drift too large: ${d60} vs ${d144}`);

// 2. Ground/air acceleration and turnaround feel.
const dt = PHYSICS.fixedDt;
const groundAccel = stepHorizontalVelocity(0, PHYSICS.walkSpeed, dt, { grounded: true, slick: false });
const airAccel = stepHorizontalVelocity(0, PHYSICS.walkSpeed, dt, { grounded: false, slick: false });
const groundTurn = stepHorizontalVelocity(-PHYSICS.walkSpeed, PHYSICS.walkSpeed, dt, { grounded: true, slick: false });
const slickAccel = stepHorizontalVelocity(0, PHYSICS.walkSpeed, dt, { grounded: true, slick: true });
pass(groundAccel > airAccel, 'ground acceleration must exceed air acceleration');
pass(groundTurn + PHYSICS.walkSpeed > groundAccel, 'turnaround deceleration must be snappier than neutral accel');
pass(slickAccel < airAccel, 'soap/oil slick acceleration must feel slippery');
pass(
  stepHorizontalVelocity(1.0, 0, dt, { grounded: true, slick: false }) === 0,
  'tiny trailing crawl must snap cleanly to zero',
);

// 3. Variable gravity curve: apex hang time when holding jump, snappier fall.
pass(
  gravityForVerticalStep(10, true) === PHYSICS.gravity * PHYSICS.apexGravityMultiplier,
  'holding jump at apex must apply apex hang multiplier',
);
pass(
  gravityForVerticalStep(10, false) === PHYSICS.gravity * PHYSICS.fallGravityMultiplier,
  'releasing jump past apex must not apply apex hang',
);
pass(
  gravityForVerticalStep(200, true) === PHYSICS.gravity * PHYSICS.fallGravityMultiplier,
  'falling must apply fall gravity multiplier',
);
pass(gravityForVerticalStep(-300, true) === PHYSICS.gravity, 'rising jump must use base gravity');

// 4. Swept sub-stepping prevents tunneling on high-speed dashes and falls.
pass(movementSubSteps(700, 0, 1 / 60) >= 2, '60Hz dash must use at least 2 sub-steps');
pass(movementSubSteps(700, 0, 1 / 120) === 1, '120Hz dash moves < 6px per tick so 1 step suffices');
pass(movementSubSteps(0, 980, 0.035) >= 4, 'heavy fall spike must cap cleanly at 4 sub-steps');

// 5. Landing tolerance vs anti-snap from deep beneath a thin platform.
pass(canLandOnSurface(195, 204, 200, 180, false) === true, 'crossing downward hits surface');
pass(canLandOnSurface(207, 209, 200, 120, false) === true, 'ledge lip within 9px snaps up cleanly');
pass(canLandOnSurface(212, 224, 200, 300, false) === false, 'deep under-platform fall must never teleport upward');
pass(canLandOnSurface(205, 200, 200, -150, false) === false, 'rising jump never snaps to underside');
pass(canLandOnSurface(200, 202, 200, 0, true) === true, 'dash can skim along a surface');

// 6. Drop-through rules protect ground-level and crumble platforms.
pass(isDropThroughPlatform({ x: 0, y: 260, w: 100, h: 16, kind: 'ledge' }, GROUND) === true, 'elevated ledge allows drop-through');
pass(isDropThroughPlatform({ x: 0, y: 260, w: 100, h: 16, kind: 'crumble' }, GROUND) === false, 'crumble does not drop-through');
pass(isDropThroughPlatform({ x: 0, y: 400, w: 100, h: 20, kind: 'ledge' }, GROUND) === false, 'ground-hugging platform blocks drop-through');

// 7. Backtracking-safe checkpoints across ALL 14 levels.
for (const level of LEVELS) {
  for (const cx of level.checkpoints) {
    pass(
      shouldTriggerCheckpoint(level.startX, level.startX, GROUND, GROUND, cx) === false,
      `level ${level.id} (${level.title}) auto-claims checkpoint ${cx} at spawn startX=${level.startX}`,
    );
    pass(
      shouldTriggerCheckpoint(level.startX, cx, GROUND - 10, GROUND, cx) === true,
      `level ${level.id} fails to claim checkpoint ${cx} when player stands on it`,
    );
    pass(
      shouldTriggerCheckpoint(level.startX, cx, GROUND - 140, GROUND, cx) === true,
      `level ${level.id} fails to claim checkpoint ${cx} when player jumps over it`,
    );
  }
}

// 8. Escape chase recovery clamping ensures fair restart buffer after pit fall.
pass(recoveryChaserX(950, 1000) === 620, 'chaser right behind pit must be pushed back 380px behind checkpoint');
pass(recoveryChaserX(300, 1000) === 300, 'distant chaser must never be teleported closer on recovery');

// 9. Physics reachability simulation across all gaps in every level using the actual traversal model.
function maxJumpDistance(dashAvailable, doubleAvailable) {
  let x = 0;
  let y = GROUND;
  let vx = PHYSICS.walkSpeed;
  let vy = PHYSICS.jumpVy;
  let dashed = false;
  let dashTime = 0;
  let doubled = false;
  const maxTime = 2.0;
  for (let t = 0; t < maxTime; t += PHYSICS.fixedDt) {
    if (doubleAvailable && !doubled && vy > 40) {
      vy = PHYSICS.doubleJumpVy;
      doubled = true;
    } else if (dashAvailable && !dashed && vy > -80) {
      dashTime = PHYSICS.dashDuration;
      dashed = true;
    }
    if (dashTime > 0) {
      dashTime -= PHYSICS.fixedDt;
      vx = PHYSICS.dashSpeed;
      vy = 0;
      if (dashTime <= 0) vx = PHYSICS.dashExitSpeed;
    } else {
      vx = stepHorizontalVelocity(vx, PHYSICS.walkSpeed, PHYSICS.fixedDt, { grounded: false, slick: false });
      vy = Math.min(PHYSICS.maxFallVy, vy + gravityForVerticalStep(vy, true) * PHYSICS.fixedDt);
    }
    x += vx * PHYSICS.fixedDt;
    y += vy * PHYSICS.fixedDt;
    if (y >= GROUND && t > 0.05) return x;
  }
  return x;
}

const singleReach = maxJumpDistance(false, false);
const dashReach = maxJumpDistance(true, false);
const fullReach = maxJumpDistance(true, true);
let gapCount = 0;
for (const level of LEVELS) {
  const hasDash = level.grants.includes('dash') || level.mode === 'boss' || level.abilities.some((a) => a.kind === 'dash');
  const hasDouble = level.grants.includes('double') || level.abilities.some((a) => a.kind === 'double');
  for (const gap of level.gaps) {
    gapCount++;
    const hasPlatformBridge = level.platforms.some(
      (pl) => pl.x + pl.w > gap.x + 20 && pl.x < gap.x + gap.w - 20 && pl.y <= GROUND,
    );
    const hasSpring = level.springs.some((sx) => sx > gap.x - 140 && sx < gap.x + 20);
    if (hasPlatformBridge || hasSpring) continue;
    const reachable = hasDash && hasDouble ? fullReach : hasDash ? dashReach : hasDouble ? maxJumpDistance(false, true) : singleReach;
    pass(
      gap.w <= reachable - 20,
      `level ${level.id} (${level.title}) gap ${gap.w}px exceeds modeled jump reach ${Math.round(reachable)}px (dash=${hasDash}, double=${hasDouble})`,
    );
  }
}

console.log(
  JSON.stringify(
    {
      checks,
      gapsAudited: gapCount,
      singleJumpReachPx: Math.round(singleReach),
      dashJumpReachPx: Math.round(dashReach),
      doubleDashReachPx: Math.round(fullReach),
      traversal: 'passed',
    },
    null,
    2,
  ),
);
