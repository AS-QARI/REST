// Training time for one day: from the first logged set until the last set
// that follows the previous one within 30 minutes. A later set after a longer
// gap (e.g. logged afterwards) is not counted.
const MAX_GAP_MS = 30 * 60_000;

// Duration is only shown for workouts from this week on (Sunday 6 Dec 2026, Riyadh time).
export const DURATION_TRACKING_SINCE = "2026-12-06T00:00:00+03:00";

export function workoutDurationMinutes(completedAts: readonly string[], since?: string): number {
  const times = completedAts
    .map((iso) => new Date(iso).getTime())
    .filter((time) => Number.isFinite(time))
    .sort((a, b) => a - b);
  if (times.length < 2) return 0;
  if (since && times[0] < new Date(since).getTime()) return 0;
  let end = times[0];
  for (const time of times.slice(1)) {
    if (time - end > MAX_GAP_MS) break;
    end = time;
  }
  return Math.round((end - times[0]) / 60_000);
}
