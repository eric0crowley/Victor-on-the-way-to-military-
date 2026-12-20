export type BackAction =
  | 'close-modal'
  | 'close-level-select'
  | 'skip-cutscene'
  | 'pause'
  | 'resume'
  | 'none';

export interface NavigationState {
  modalOpen: boolean;
  levelSelectOpen: boolean;
  phase: 'menu' | 'playing' | 'paused' | 'complete' | 'gameover' | 'cutscene';
}

/**
 * Single deterministic priority resolver for Escape / hardware Back actions.
 * Keeps nested overlays, cutscenes, and pause state completely predictable.
 */
export function resolveBackAction(state: NavigationState): BackAction {
  if (state.modalOpen) return 'close-modal';
  if (state.levelSelectOpen) return 'close-level-select';
  if (state.phase === 'cutscene') return 'skip-cutscene';
  if (state.phase === 'playing') return 'pause';
  if (state.phase === 'paused') return 'resume';
  return 'none';
}
