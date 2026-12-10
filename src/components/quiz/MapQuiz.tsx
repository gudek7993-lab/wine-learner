"use client";

import { useEffect, useState } from "react";
import { ArrowRight, ArrowClockwise } from "@phosphor-icons/react";
import { countryMaps, type MapFrame, type RegionPin } from "@/components/map/country-maps";
import { loadDrills, pickRound, recordDrill } from "@/lib/drills";

const ROUND = 10;
export const mapKey = (id: string) => `map:${id}`;

export interface QuizPin {
  id: string;
  country: string;
}
/** Every pin on the country maps, insets included. */
export const allPins: QuizPin[] = Object.entries(countryMaps).flatMap(([country, m]) =>
  [...m.pins, ...m.insets.flatMap((i) => i.pins)].map((p) => ({ id: p.id, country })),
);

type Answer = { picked: string; correct: boolean };

function Frame({
  frame,
  label,
  target,
  answer,
  onPick,
  boxes = [],
}: {
  frame: MapFrame;
  label: string;
  target: string;
  answer?: Answer;
  onPick: (id: string) => void;
  boxes?: [number, number, number, number][];
}) {
  const fill = (p: RegionPin) => {
    if (!answer) return "var(--style-medium-red)";
    if (p.id === target) return "var(--ok)";
    if (p.id === answer.picked) return "var(--bad)";
    return "var(--line-strong)";
  };
  return (
    <svg viewBox={frame.viewBox} className="block h-auto max-h-[560px] w-full" role="group" aria-label={label}>
      <path d={frame.neighbours} fill="var(--paper)" stroke="var(--line)" strokeWidth="0.8" />
      <path d={frame.outline} fill="var(--sunken)" stroke="var(--line-strong)" strokeWidth="1" />
      {boxes.map(([x, y, w, h], i) => (
        <rect key={i} x={x - 3} y={y - 3} width={w + 6} height={h + 6} fill="none" stroke="var(--ink-3)" strokeWidth="1.2" strokeDasharray="4 3" rx="3" />
      ))}
      {frame.pins.map((p) => {
        const big = answer && (p.id === target || p.id === answer.picked);
        return (
          <g
            key={p.id}
            role="button"
            tabIndex={answer ? -1 : 0}
            aria-label={`${p.n}번 위치`}
            onClick={() => !answer && onPick(p.id)}
            onKeyDown={(e) => {
              if (!answer && (e.key === "Enter" || e.key === " ")) {
                e.preventDefault();
                onPick(p.id);
              }
            }}
            className={answer ? "" : "cursor-pointer focus:outline-none [&:focus-visible>circle:nth-child(2)]:stroke-[var(--ink)]"}
          >
            <circle cx={p.x} cy={p.y} r="20" fill="transparent" />
            <circle cx={p.x} cy={p.y} r={big ? 13 : 10} fill={fill(p)} stroke="var(--surface)" strokeWidth="2.5" className="transition-all duration-200" />
          </g>
        );
      })}
    </svg>
  );
}

/** "Where is X?": tap the right pin on the country map. Missed and unseen regions come first. */
export default function MapQuiz({ names, countries }: { names: Record<string, string>; countries: Record<string, string> }) {
  const [country, setCountry] = useState<string>("all");
  const [round, setRound] = useState<QuizPin[] | null>(null);
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<Answer>();
  const [right, setRight] = useState(0);

  const start = (which = country) => {
    const pool = allPins.filter((p) => which === "all" || p.country === which);
    setRound(pickRound(pool, (p) => mapKey(p.id), loadDrills(), Math.min(ROUND, pool.length)));
    setI(0);
    setRight(0);
    setAnswer(undefined);
  };
  useEffect(() => start(), []); // eslint-disable-line react-hooks/exhaustive-deps

  const q = round?.[i];
  const map = q ? countryMaps[q.country] : undefined;
  const pick = (id: string) => {
    if (!q) return;
    const correct = id === q.id;
    setAnswer({ picked: id, correct });
    if (correct) setRight((r) => r + 1);
    recordDrill(mapKey(q.id), correct);
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="max-w-[60ch] text-ink-2">산지 이름을 보고 지도에서 위치를 누르세요. 시험에는 위치와 기후를 함께 묻는 문제가 자주 나옵니다.</p>
        <div role="radiogroup" aria-label="나라" className="flex flex-wrap gap-1.5">
          {["all", ...Object.keys(countryMaps)].map((c) => (
            <button
              key={c}
              role="radio"
              aria-checked={country === c}
              onClick={() => {
                setCountry(c);
                start(c);
              }}
              className={`min-h-10 rounded-full border px-3 text-sm ${country === c ? "border-accent bg-accent font-semibold text-on-accent" : "border-line-strong text-ink-2 hover:border-ink hover:text-ink"}`}
            >
              {c === "all" ? "전체" : countries[c] ?? c}
            </button>
          ))}
        </div>
      </div>

      {!round || !q || !map ? (
        round && i >= round.length ? (
          <section className="rise rounded-xl border border-line bg-surface p-6 md:p-8">
            <p className="text-sm text-ink-3">결과</p>
            <p className="mt-1 text-4xl font-bold tabular-nums tracking-tight text-ink">
              {right} <span className="text-2xl text-ink-3">/ {round.length}</span>
            </p>
            <p className="mt-2 text-ink-2">틀린 산지는 다음 라운드에 먼저 나옵니다.</p>
            <button onClick={() => start()} className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-hover">
              <ArrowClockwise size={16} aria-hidden /> 다음 라운드
            </button>
          </section>
        ) : (
          <div className="h-96 animate-pulse rounded-xl border border-line bg-surface" aria-busy />
        )
      ) : (
        <section className="overflow-hidden rounded-xl border border-line bg-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4 md:px-6">
            <h2 className="text-lg font-semibold text-ink">
              <span className="text-ink-3">{countries[q.country]} · </span>
              {names[q.id] ?? q.id}은(는) 어디일까요?
            </h2>
            <span className="text-sm tabular-nums text-ink-3">
              {i + 1} / {round.length} · 맞힘 {right}
            </span>
          </div>
          <Frame frame={map} label={`${countries[q.country]} 지도`} target={q.id} answer={answer} onPick={pick} boxes={map.insets.map((x) => x.box)} />
          {map.insets.length > 0 && (
            <div className="grid gap-3 border-t border-line p-3 sm:grid-cols-2">
              {map.insets.map((ins) => (
                <figure key={ins.title} className="overflow-hidden rounded-lg border border-dashed border-line-strong">
                  <Frame frame={ins} label={`${ins.title} 확대 지도`} target={q.id} answer={answer} onPick={pick} />
                  <figcaption className="border-t border-line px-3 py-1.5 text-xs text-ink-3">{ins.title} 확대</figcaption>
                </figure>
              ))}
            </div>
          )}
          <div className="min-h-16 border-t border-line p-4 md:px-6" aria-live="polite">
            {answer ? (
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className={`font-semibold ${answer.correct ? "text-ok" : "text-bad"}`}>
                  {answer.correct ? "정답입니다." : `그곳은 ${names[answer.picked] ?? answer.picked}입니다. 초록색 핀이 ${names[q.id]}입니다.`}
                </p>
                <button
                  onClick={() => {
                    setI((n) => n + 1);
                    setAnswer(undefined);
                  }}
                  autoFocus
                  className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-ink px-5 text-sm font-semibold text-paper"
                >
                  {i + 1 < round.length ? "다음" : "결과 보기"} <ArrowRight size={14} aria-hidden />
                </button>
              </div>
            ) : (
              <p className="text-sm text-ink-3">핀을 누르세요.</p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
