// SRS v2 — pure scheduling math shared by the server (rating endpoints) and
// the client (upcoming-interval display). SM-2-lite for vocabulary; extended
// ladder for topics. See docs/redesign/internal-system-redesign.md §3.

export type VocabRating = "known" | "unsure" | "missed";
export type VocabState = { ease: number; reps: number; lapse: number; intervalDays?: number };

const round2 = (n: number) => Math.round(n * 100) / 100;

export function nextVocabState(state: VocabState, rating: VocabRating): { ease: number; reps: number; lapse: number; intervalDays: number } {
  const ease = Number.isFinite(state.ease) ? state.ease : 2.5;
  const reps = Number.isInteger(state.reps) ? state.reps : 0;
  const lapse = Number.isInteger(state.lapse) ? state.lapse : 0;
  const currentInterval = state.intervalDays ?? 0;
  if (rating === "missed") {
    return { ease: round2(Math.max(1.3, ease - 0.2)), reps: 0, lapse: lapse + 1, intervalDays: 0.25 };
  }
  if (rating === "unsure") {
    return { ease: round2(Math.max(1.3, ease - 0.05)), reps, lapse, intervalDays: 1 };
  }
  // known — the adaptive ladder
  const nextEase = round2(Math.min(2.8, ease + 0.05));
  let intervalDays: number;
  if (reps === 0) intervalDays = 1;
  else if (reps === 1) intervalDays = 3;
  else if (reps === 2) intervalDays = 7;
  else intervalDays = Math.min(180, Math.max(7, Math.round(Math.max(currentInterval, 7) * nextEase)));
  return { ease: nextEase, reps: reps + 1, lapse, intervalDays };
}

// Topic revision ladder: 2 → 4 → 7 → 14 → 21 days (cap); missed resets to 1 day.
export function nextTopicInterval(currentInterval: number, rating: VocabRating): number {
  const current = Number.isFinite(currentInterval) ? currentInterval : 2;
  if (rating === "missed") return 1;
  if (rating === "unsure") return Math.max(1, Math.min(2, current));
  if (current < 2) return 2;
  if (current < 4) return 4;
  if (current < 7) return 7;
  if (current < 14) return 14;
  if (current < 21) return 21;
  return 21;
}

// Default SRS v2 constants (extension point documented in settings.revision_config_json).
export const SRS_DEFAULTS = { initialEase: 2.5, easeFloor: 1.3, easeCeiling: 2.8, maxVocabIntervalDays: 180, maxTopicIntervalDays: 21 };
