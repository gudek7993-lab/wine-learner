"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Target } from "@phosphor-icons/react";
import { allMcq, loadHistory, loLabel, loOf, MCQ_WEIGHTS, theoryGrade, type MockResult } from "@/lib/exam";
import { loadDeck } from "@/lib/srs";
import { chainKey, loadDrills } from "@/lib/drills";
import { liveNotes, loadNotes, compare } from "@/lib/tasting";
import { getReference } from "@/data/tasting/reference-wines";
import { chains } from "@/data/quiz/chains";
import { accuracy, drillProgress, mcqProgress, MIN_ANSWERS, weakest, type CategoryRow, type Tally } from "@/lib/progress";
import type { LearningOutcome } from "@/data/quiz/exam-types";

const pct = (x: number | null) => (x === null ? "-" : `${Math.round(x * 100)}%`);
const catHref = (c: string) => `/quiz/?cat=${encodeURIComponent(c)}`;
const LOS: LearningOutcome[] = [1, 2, 3, 4, 5];

/** Accuracy bar; grey until there are enough answers to mean anything. */
function Bar({ t, label }: { t: Tally; label: string }) {
  const a = accuracy(t);
  const solid = t.n >= MIN_ANSWERS && a !== null;
  const color = !solid ? "bg-line-strong" : a! >= 0.8 ? "bg-ok" : a! >= 0.55 ? "bg-tip" : "bg-bad";
  return (
    <div className="h-2 overflow-hidden rounded-full bg-sunken" role="img" aria-label={`${label} 정답률 ${solid ? pct(a) : "데이터 부족"}`}>
      <div className={`h-full rounded-full ${color}`} style={{ width: `${solid ? Math.max(4, a! * 100) : (t.seen / Math.max(1, t.total)) * 100}%` }} />
    </div>
  );
}

function Tile({ label, value, sub, href, cta }: { label: string; value: string; sub: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col bg-surface p-4 md:p-5">
      <p className="text-xs text-ink-3">{label}</p>
      <p className="mt-1 text-2xl font-bold tabular-nums tracking-tight text-ink">{value}</p>
      <p className="mt-1 flex-1 text-sm text-ink-3">{sub}</p>
      <Link href={href} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-accent hover:text-accent-hover">
        {cta} <ArrowRight size={14} aria-hidden />
      </Link>
    </div>
  );
}

interface View {
  mcq: ReturnType<typeof mcqProgress>;
  weak: ReturnType<typeof weakest>;
  map: ReturnType<typeof drillProgress<string>>;
  chain: ReturnType<typeof drillProgress<LearningOutcome>>;
  notes: { count: number; refPct: number | null; ai: number | null };
  mocks: MockResult[];
}

export default function ProgressDashboard({ pins, countries }: { pins: { key: string; group: string }[]; countries: Record<string, string> }) {
  const [v, setV] = useState<View | null>(null);

  useEffect(() => {
    const mcq = mcqProgress(allMcq, loOf, loadDeck());
    const drills = loadDrills();
    const notes = liveNotes(loadNotes());
    const refScores = notes.flatMap((n) => {
      const r = getReference(n.refId);
      return r ? [compare(n, r).pct] : [];
    });
    const aiScores = notes.flatMap((n) => (n.ai ? [n.ai.score / n.ai.max] : []));
    const avg = (xs: number[]) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
    setV({
      mcq,
      weak: weakest(mcq.categories),
      map: drillProgress(pins, drills),
      chain: drillProgress(chains.map((c) => ({ key: chainKey(c.id), group: c.lo })), drills),
      notes: { count: notes.length, refPct: avg(refScores), ai: avg(aiScores) },
      mocks: loadHistory().slice(-5).reverse(),
    });
  }, [pins]);

  if (!v) return <div className="h-64 animate-pulse rounded-xl border border-line bg-surface" aria-busy />;

  const { overall } = v.mcq;
  const cats = [...v.mcq.categories].sort((a, b) => {
    const x = a.n >= MIN_ANSWERS ? accuracy(a)! : 2;
    const y = b.n >= MIN_ANSWERS ? accuracy(b)! : 2;
    return x - y || a.seen / a.total - b.seen / b.total;
  });

  return (
    <div className="space-y-12">
      <section aria-label="요약" className="grid gap-px overflow-hidden rounded-xl border border-line bg-line sm:grid-cols-2 lg:grid-cols-4">
        <Tile
          label="객관식"
          value={pct(accuracy(overall))}
          sub={`${overall.seen} / ${overall.total}문항 풀이, ${overall.mastered}문항 익힘`}
          href="/review"
          cta="복습하기"
        />
        <Tile
          label="왜? 인과 사슬"
          value={pct(accuracy(v.chain.overall))}
          sub={`${v.chain.overall.seen} / ${v.chain.overall.total}개 연습`}
          href="/quiz/?mode=chain"
          cta="사슬 연습"
        />
        <Tile
          label="지도"
          value={pct(accuracy(v.map.overall))}
          sub={`${v.map.overall.seen} / ${v.map.overall.total}개 산지 연습`}
          href="/quiz/?mode=map"
          cta="지도 퀴즈"
        />
        <Tile
          label="테이스팅 노트"
          value={`${v.notes.count}개`}
          sub={
            v.notes.count
              ? `기준 일치 ${v.notes.refPct === null ? "-" : `${Math.round(v.notes.refPct)}%`}, AI 결론 ${pct(v.notes.ai)}`
              : "아직 없습니다."
          }
          href="/tasting/practice"
          cta="노트 쓰기"
        />
      </section>

      <section>
        <h2 className="flex items-center gap-2 text-xl font-bold tracking-tight">
          <Target size={22} weight="duotone" className="text-accent" aria-hidden /> 지금 집중할 곳
        </h2>
        {v.weak.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line-strong p-6 text-ink-2">
            {overall.n === 0
              ? "아직 기록이 부족합니다. 복습이나 연습 문제를 풀면 약한 영역이 여기에 나옵니다."
              : "모든 영역이 정답률 80% 이상이고 절반 넘게 풀었습니다. 모의고사로 실전 감각을 점검하세요."}
          </p>
        ) : (
          <ol className="mt-4 grid gap-3 md:grid-cols-3">
            {v.weak.map((r, i) => (
              <li key={r.category} className="flex flex-col rounded-xl border border-line bg-surface p-4 md:p-5">
                <p className="text-xs text-ink-3">
                  {i + 1}순위 · {loLabel[r.lo]}
                </p>
                <p className="mt-1 text-lg font-bold text-ink">{r.category}</p>
                <p className="mt-1 flex-1 text-sm text-ink-3">
                  {r.reason === "accuracy" ? `정답률 ${pct(accuracy(r))} (${r.n}회 답함)` : `${r.total}문항 중 ${r.seen}문항만 풀었습니다`}
                </p>
                <Link
                  href={catHref(r.category)}
                  className="mt-3 inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full bg-accent px-4 text-sm font-semibold text-on-accent hover:bg-accent-hover"
                >
                  집중 연습 10문항 <ArrowRight size={14} aria-hidden />
                </Link>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold tracking-tight">학습 목표별</h2>
        <p className="mt-1 text-sm text-ink-3">객관식 50문항 중 배점이 큰 영역부터 챙기세요. 회색 막대는 아직 {MIN_ANSWERS}회 미만으로 답해 진도만 표시합니다.</p>
        <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
          {LOS.map((lo) => {
            const t = v.mcq.los.get(lo);
            if (!t) return null;
            return (
              <li key={lo} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 p-4 md:grid-cols-[12rem_1fr_9rem]">
                <p className="font-semibold text-ink">
                  {loLabel[lo]} <span className="text-xs font-normal text-ink-3">시험 {MCQ_WEIGHTS[lo]}문항</span>
                </p>
                <p className="text-right text-sm tabular-nums text-ink-2 md:order-last">
                  {pct(accuracy(t))} <span className="text-ink-3">· {t.seen}/{t.total}</span>
                </p>
                <div className="col-span-2 md:col-span-1">
                  <Bar t={t} label={loLabel[lo]} />
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <section>
        <h2 className="text-xl font-bold tracking-tight">주제별</h2>
        <p className="mt-1 text-sm text-ink-3">약한 순서입니다. 주제를 누르면 그 주제만 연습합니다.</p>
        <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
          {cats.map((r: CategoryRow) => (
            <li key={r.category}>
              <Link href={catHref(r.category)} className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-2 p-4 hover:bg-sunken md:grid-cols-[14rem_1fr_9rem]">
                <p className="min-w-0 truncate text-sm font-semibold text-ink">{r.category}</p>
                <p className="text-right text-sm tabular-nums text-ink-2 md:order-last">
                  {r.n >= MIN_ANSWERS ? pct(accuracy(r)) : "-"} <span className="text-ink-3">· {r.seen}/{r.total}</span>
                </p>
                <div className="col-span-2 md:col-span-1">
                  <Bar t={r} label={r.category} />
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="grid gap-8 md:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold tracking-tight">왜? 인과 사슬</h2>
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
            {[...v.chain.groups].map(([lo, t]) => (
              <li key={lo} className="space-y-2 p-4">
                <p className="flex justify-between text-sm">
                  <span className="font-semibold text-ink">{loLabel[lo]}</span>
                  <span className="tabular-nums text-ink-2">
                    {pct(accuracy(t))} <span className="text-ink-3">· {t.seen}/{t.total}</span>
                  </span>
                </p>
                <Bar t={t} label={loLabel[lo]} />
              </li>
            ))}
          </ul>
        </section>
        <section>
          <h2 className="text-xl font-bold tracking-tight">지도</h2>
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
            {[...v.map.groups]
              .sort(([, a], [, b]) => (accuracy(a) ?? 2) - (accuracy(b) ?? 2))
              .map(([c, t]) => (
                <li key={c} className="space-y-2 p-4">
                  <p className="flex justify-between text-sm">
                    <span className="font-semibold text-ink">{countries[c] ?? c}</span>
                    <span className="tabular-nums text-ink-2">
                      {pct(accuracy(t))} <span className="text-ink-3">· {t.seen}/{t.total}</span>
                    </span>
                  </p>
                  <Bar t={t} label={countries[c] ?? c} />
                </li>
              ))}
          </ul>
        </section>
      </div>

      <section>
        <h2 className="text-xl font-bold tracking-tight">최근 모의고사</h2>
        {v.mocks.length === 0 ? (
          <p className="mt-4 rounded-xl border border-dashed border-line-strong p-6 text-ink-2">아직 없습니다.</p>
        ) : (
          <ul className="mt-4 divide-y divide-line rounded-xl border border-line bg-surface">
            {v.mocks.map((m) => {
              const mcq = Math.round((m.mcqScore / Math.max(1, m.mcqTotal)) * 100);
              const swa = Math.round((m.swaScore / Math.max(1, m.swaTotal)) * 100);
              return (
                <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 p-4 text-sm">
                  <span className="text-ink-3">{new Date(m.date).toLocaleDateString("ko-KR")}</span>
                  <span className="font-semibold text-ink">{theoryGrade(mcq, swa).label}</span>
                  <span className="tabular-nums text-ink-2">
                    객관식 {mcq}% · 서술형 {swa}%
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
