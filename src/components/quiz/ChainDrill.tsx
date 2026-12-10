"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowRight, ArrowClockwise, CheckCircle, XCircle, ArrowCounterClockwise } from "@phosphor-icons/react";
import { chains, type Chain } from "@/data/quiz/chains";
import { loLabel } from "@/lib/exam";
import { loadDrills, pickRound, recordDrill } from "@/lib/drills";
import type { LearningOutcome } from "@/data/quiz/exam-types";

const ROUND = 5;
const LOS = [...new Set(chains.map((c) => c.lo))].sort() as LearningOutcome[];
export const chainKey = (id: string) => `chain:${id}`;

/** Shuffled step indexes, never already in the right order. */
function shuffled(n: number): number[] {
  const a = Array.from({ length: n }, (_, i) => i);
  do {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
  } while (a.every((x, i) => x === i));
  return a;
}

function ChainCard({ chain, onDone }: { chain: Chain; onDone: (correct: boolean) => void }) {
  const [pool] = useState(() => shuffled(chain.steps.length));
  const [picked, setPicked] = useState<number[]>([]);
  const [checked, setChecked] = useState(false);
  const correct = picked.every((s, i) => s === i);
  const full = picked.length === chain.steps.length;

  return (
    <article className="rounded-xl border border-line bg-surface p-5 md:p-6">
      <p className="text-xs text-ink-3">
        {loLabel[chain.lo]}
        {chain.topic !== loLabel[chain.lo] && ` · ${chain.topic}`}
      </p>
      <h2 className="mt-2 text-lg font-semibold leading-snug text-ink">{chain.question}</h2>
      <p className="mt-1 text-sm text-ink-3">원인에서 결과로 이어지도록 단계를 순서대로 누르세요. 놓은 단계를 다시 누르면 빠집니다.</p>

      <ol className="mt-5 space-y-1" aria-label="내가 만든 순서">
        {chain.steps.map((_, slot) => {
          const s = picked[slot];
          const state = checked ? (s === slot ? "ok" : "bad") : undefined;
          return (
            <li key={slot}>
              {slot > 0 && <ArrowDown size={14} className="mx-auto my-0.5 text-ink-3" aria-hidden />}
              {s === undefined ? (
                <div className="flex min-h-12 items-center rounded-xl border border-dashed border-line-strong px-4 text-sm text-ink-3">
                  <span className="mr-3 font-bold tabular-nums">{slot + 1}</span>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={checked}
                  onClick={() => setPicked(picked.filter((x) => x !== s))}
                  className={`flex min-h-12 w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left text-sm ${
                    state === "ok" ? "border-ok bg-ok-soft text-ink" : state === "bad" ? "border-bad bg-bad-soft text-ink" : "border-ink bg-sunken text-ink hover:border-bad"
                  }`}
                >
                  <span className="font-bold tabular-nums text-ink-3">{slot + 1}</span>
                  <span className="flex-1">{chain.steps[s]}</span>
                  {state === "ok" && <CheckCircle size={18} weight="fill" className="shrink-0 text-ok" aria-label="맞는 위치" />}
                  {state === "bad" && <XCircle size={18} weight="fill" className="shrink-0 text-bad" aria-label="틀린 위치" />}
                </button>
              )}
            </li>
          );
        })}
      </ol>

      {!checked && (
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="남은 단계">
          {pool
            .filter((s) => !picked.includes(s))
            .map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setPicked([...picked, s])}
                className="min-h-11 rounded-xl border border-line-strong bg-paper px-3 py-2 text-left text-sm text-ink-2 hover:border-ink hover:text-ink active:scale-[0.98]"
              >
                {chain.steps[s]}
              </button>
            ))}
        </div>
      )}

      {!checked ? (
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            type="button"
            disabled={!full}
            onClick={() => {
              setChecked(true);
              recordDrill(chainKey(chain.id), correct);
            }}
            className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 text-sm font-semibold text-paper disabled:opacity-40 active:scale-[0.98]"
          >
            확인
          </button>
          {picked.length > 0 && (
            <button type="button" onClick={() => setPicked([])} className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-line-strong px-4 text-sm text-ink-2 hover:border-ink hover:text-ink">
              <ArrowCounterClockwise size={14} aria-hidden /> 다시 놓기
            </button>
          )}
        </div>
      ) : (
        <div className="rise mt-5 space-y-3" aria-live="polite">
          <p className={`font-semibold ${correct ? "text-ok" : "text-bad"}`}>{correct ? "정답입니다." : "순서가 다릅니다. 올바른 인과 사슬:"}</p>
          {!correct && (
            <p className="rounded-xl bg-sunken p-4 text-sm leading-relaxed text-ink-2">
              {chain.steps.map((st, i) => (
                <span key={i}>
                  {i > 0 && <ArrowRight size={12} className="mx-1.5 inline text-ink-3" aria-label="그래서" />}
                  {st}
                </span>
              ))}
            </p>
          )}
          {chain.tip && <p className="rounded-xl bg-accent-soft p-4 text-sm leading-relaxed text-ink">{chain.tip}</p>}
          <p className="text-sm text-ink-3">서술형에서는 이 사슬을 &lsquo;~해서 ~하므로 ~한 와인이 된다&rsquo;처럼 한 문장으로 이어 쓰면 원인과 결과를 모두 인정받습니다.</p>
          <button type="button" onClick={() => onDone(correct)} className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-hover">
            다음 <ArrowRight size={14} aria-hidden />
          </button>
        </div>
      )}
    </article>
  );
}

/** "왜?" drill: put cause-and-effect steps in order. Weak and unseen chains come first. */
export default function ChainDrill() {
  const [lo, setLo] = useState<LearningOutcome | "all">("all");
  const [round, setRound] = useState<Chain[] | null>(null);
  const [i, setI] = useState(0);
  const [right, setRight] = useState(0);

  const start = (which: LearningOutcome | "all" = lo) => {
    const items = chains.filter((c) => which === "all" || c.lo === which);
    setRound(pickRound(items, (c) => chainKey(c.id), loadDrills(), ROUND));
    setI(0);
    setRight(0);
    window.scrollTo({ top: 0 });
  };
  useEffect(() => start(), []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[60ch] text-ink-2">
          서술형 점수는 &lsquo;무엇이&rsquo;가 아니라 &lsquo;왜&rsquo;에서 나옵니다. 인과 사슬 {chains.length}개 중 약한 것부터 {ROUND}개씩 냅니다.
        </p>
        <div role="radiogroup" aria-label="범위" className="flex flex-wrap gap-1.5">
          {(["all", ...LOS] as const).map((x) => (
            <button
              key={x}
              role="radio"
              aria-checked={lo === x}
              onClick={() => {
                setLo(x);
                start(x);
              }}
              className={`min-h-10 rounded-full border px-3 text-sm ${lo === x ? "border-accent bg-accent font-semibold text-on-accent" : "border-line-strong text-ink-2 hover:border-ink hover:text-ink"}`}
            >
              {x === "all" ? "전체" : loLabel[x]}
            </button>
          ))}
        </div>
      </div>

      {!round ? (
        <div className="h-64 animate-pulse rounded-xl border border-line bg-surface" aria-busy />
      ) : i < round.length ? (
        <>
          <p className="text-sm text-ink-3">
            <span className="font-semibold tabular-nums text-ink">{i + 1}</span> / {round.length} · 맞힘 {right}
          </p>
          <ChainCard
            key={round[i].id}
            chain={round[i]}
            onDone={(ok) => {
              if (ok) setRight((r) => r + 1);
              setI((n) => n + 1);
              window.scrollTo({ top: 0 });
            }}
          />
        </>
      ) : (
        <section className="rise rounded-xl border border-line bg-surface p-6 md:p-8">
          <p className="text-sm text-ink-3">결과</p>
          <p className="mt-1 text-4xl font-bold tabular-nums tracking-tight text-ink">
            {right} <span className="text-2xl text-ink-3">/ {round.length}</span>
          </p>
          <p className="mt-2 text-ink-2">틀린 사슬은 다음 라운드에 먼저 나옵니다.</p>
          <button onClick={() => start()} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-hover">
            <ArrowClockwise size={16} aria-hidden /> 다음 라운드
          </button>
        </section>
      )}
    </div>
  );
}
