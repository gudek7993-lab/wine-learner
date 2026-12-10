import type { QuizQuestion } from "@/data/quiz/question-bank";
import type { LearningOutcome } from "@/data/quiz/exam-types";
import type { Deck } from "@/lib/srs";
import type { DrillStats } from "@/lib/drills";

export interface Tally {
  total: number; // questions / items available
  seen: number; // answered at least once
  n: number; // answers recorded with counts
  ok: number; // of which correct
  mastered: number; // review box 3+ (answered right at least 3 times in a row)
}

const empty = (): Tally => ({ total: 0, seen: 0, n: 0, ok: 0, mastered: 0 });
export const accuracy = (t: Tally) => (t.n ? t.ok / t.n : null);

/** Fewer answers than this and a percentage says more about luck than knowledge. */
export const MIN_ANSWERS = 3;

export interface CategoryRow extends Tally {
  category: string;
  lo: LearningOutcome;
}

/** Pure: MCQ results per category and per learning outcome (in-scope questions only). */
export function mcqProgress(questions: QuizQuestion[], loOf: (q: QuizQuestion) => LearningOutcome, deck: Deck) {
  const byCat = new Map<string, CategoryRow>();
  const byLO = new Map<LearningOutcome, Tally>();
  const overall = empty();
  for (const q of questions) {
    if (q.outOfScope) continue;
    const lo = loOf(q);
    const row = byCat.get(q.category) ?? { ...empty(), category: q.category, lo };
    byCat.set(q.category, row);
    const loT = byLO.get(lo) ?? empty();
    byLO.set(lo, loT);
    const c = deck[q.id];
    for (const t of [row, loT, overall]) {
      t.total++;
      if (!c) continue;
      t.seen++;
      t.n += c.n ?? 0;
      t.ok += c.ok ?? 0;
      if (c.box >= 3) t.mastered++;
    }
  }
  return { categories: [...byCat.values()], los: byLO, overall };
}

/**
 * Pure: where to study next. Categories with enough answers, lowest accuracy first; when
 * fewer than `count` qualify, the least-covered categories follow (unknown ground is a risk too).
 */
export function weakest(rows: CategoryRow[], count = 3): (CategoryRow & { reason: "accuracy" | "coverage" })[] {
  const scored = rows
    .filter((r) => r.n >= MIN_ANSWERS)
    .sort((a, b) => accuracy(a)! - accuracy(b)! || b.total - a.total)
    .filter((r) => accuracy(r)! < 0.8)
    .map((r) => ({ ...r, reason: "accuracy" as const }));
  const picked = new Set(scored.map((r) => r.category));
  const thin = rows
    .filter((r) => !picked.has(r.category) && r.seen / r.total < 0.5)
    .sort((a, b) => a.seen / a.total - b.seen / b.total || b.total - a.total)
    .map((r) => ({ ...r, reason: "coverage" as const }));
  return [...scored, ...thin].slice(0, count);
}

/** Pure: drill results grouped, e.g. map pins by country or chains by learning outcome. */
export function drillProgress<G extends string | number>(items: { key: string; group: G }[], stats: DrillStats) {
  const groups = new Map<G, Tally>();
  for (const { key, group } of items) {
    const t = groups.get(group) ?? empty();
    groups.set(group, t);
    t.total++;
    const s = stats[key];
    if (!s) continue;
    t.seen++;
    t.n += s.n;
    t.ok += s.ok;
    if (s.lastOk && s.ok / s.n >= 0.75) t.mastered++;
  }
  const overall = empty();
  for (const t of groups.values()) for (const k of Object.keys(overall) as (keyof Tally)[]) overall[k] += t[k];
  return { groups, overall };
}
