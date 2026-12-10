import { KEYS, read, write } from "@/lib/store";

/**
 * Results of the map quiz and the cause-and-effect chain drill, one entry per item.
 * Keys are `map:<regionId>` and `chain:<chainId>`.
 */
export interface DrillStat {
  n: number; // attempts
  ok: number; // correct
  last: number; // epoch ms of the latest attempt, used to merge devices
  lastOk: boolean; // whether the latest attempt was correct
}
export type DrillStats = Record<string, DrillStat>;

export const loadDrills = () => read<DrillStats>(KEYS.drills, {});
export const mapKey = (regionId: string) => `map:${regionId}`;
export const chainKey = (chainId: string) => `chain:${chainId}`;

/** Pure: stat after one more attempt. */
export function bump(s: DrillStat | undefined, correct: boolean, now: number): DrillStat {
  return { n: (s?.n ?? 0) + 1, ok: (s?.ok ?? 0) + (correct ? 1 : 0), last: now, lastOk: correct };
}

export function recordDrill(key: string, correct: boolean) {
  const all = loadDrills();
  all[key] = bump(all[key], correct, Date.now());
  write(KEYS.drills, all);
}

/** Pure: per item, keep whichever device practised last. */
export function mergeDrills(a: DrillStats, b: DrillStats): DrillStats {
  const out: DrillStats = { ...a };
  for (const [k, s] of Object.entries(b)) if (!out[k] || s.last > out[k].last) out[k] = s;
  return out;
}

/**
 * Pure: order items for a round. Never-tried and last-missed items first, then the lowest
 * accuracy, ties broken by a shuffle so rounds don't repeat.
 */
export function pickRound<T>(items: T[], keyOf: (t: T) => string, stats: DrillStats, n: number, rand = Math.random): T[] {
  const score = (t: T) => {
    const s = stats[keyOf(t)];
    if (!s) return 0;
    if (!s.lastOk) return 0.1;
    return 0.2 + s.ok / s.n;
  };
  return items
    .map((t) => ({ t, k: score(t) + rand() * 0.15 }))
    .sort((x, y) => x.k - y.k)
    .slice(0, n)
    .map((x) => x.t);
}
