"use client";

import { useState } from "react";
import { CheckCircle, Warning, Lightbulb, Sparkle, Circle, XCircle } from "@phosphor-icons/react";
import { AROMA_CLUSTERS } from "@/data/tasting/sat-spec";
import { getReference } from "@/data/tasting/reference-wines";
import { aiParts, compare, consistency, missing, noteSummary, QUALITY_POINTS, READINESS_POINTS, type TastingNote } from "@/lib/tasting";
import { aiMark, type AiPart } from "@/lib/ai-mark";

const clusterLabel = (id: string) => AROMA_CLUSTERS.find((c) => c.id === id)?.label ?? id;

function AiFeedback({ note, onSaved }: { note: TastingNote; onSaved: (ai: NonNullable<TastingNote["ai"]>) => void }) {
  const [state, setState] = useState<{ status: "idle" | "loading" | "done" | "error"; result?: AiPart[]; error?: string }>({ status: "idle" });
  const empty = !note.qualityWhy.trim() && !note.readinessWhy.trim();
  const points = [QUALITY_POINTS, READINESS_POINTS];

  const run = async () => {
    setState({ status: "loading" });
    try {
      const result = await aiMark(noteSummary(note), aiParts(note));
      setState({ status: "done", result });
      onSaved({ score: result.reduce((a, p) => a + p.score, 0), max: 6, feedback: result.map((p) => p.feedback).filter(Boolean), at: Date.now() });
    } catch (e) {
      setState({ status: "error", error: (e as Error).message });
    }
  };

  return (
    <section className="rounded-xl border border-line bg-surface p-4 md:p-6" aria-live="polite">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="flex items-center gap-1.5 font-bold text-ink">
          <Sparkle size={18} weight="fill" className="text-accent" aria-hidden /> AI 결론 채점
        </h3>
        {state.status !== "loading" && (
          <button onClick={run} disabled={empty} className="inline-flex min-h-11 items-center rounded-full bg-ink px-4 text-sm font-semibold text-paper disabled:opacity-40 active:scale-[0.98]">
            {state.status === "done" ? "다시 채점" : "AI 채점"}
          </button>
        )}
      </div>
      <p className="mt-1 text-sm text-ink-3">품질 근거(4점)와 음용 적기 근거(2점)가 관찰과 이어지는지 봅니다. 서술형 AI 채점과 같은 하루 한도를 씁니다.</p>
      {empty && <p className="mt-2 text-sm text-ink-3">결론의 근거를 쓰면 채점할 수 있습니다.</p>}
      {state.status === "loading" && <p className="mt-3 animate-pulse text-sm text-ink-2">AI가 채점 중입니다. 10초 정도 걸립니다.</p>}
      {state.status === "error" && <p className="mt-3 text-sm text-bad">{state.error}</p>}
      {state.status === "idle" && note.ai && (
        <div className="mt-3 text-sm text-ink-2">
          지난 채점 <span className="font-bold tabular-nums text-accent">{note.ai.score}</span> / {note.ai.max}
          {note.ai.feedback.map((f, i) => (
            <p key={i} className="mt-2 rounded-lg bg-sunken p-3 leading-relaxed">{f}</p>
          ))}
        </div>
      )}
      {state.status === "done" && state.result && (
        <div className="mt-4 space-y-4">
          {state.result.map((r, i) => (
            <div key={r.label}>
              <p className="text-sm font-semibold text-ink">
                {i === 0 ? "품질 근거" : "음용 적기 근거"} <span className="tabular-nums">{r.score} / {r.marks}</span>
              </p>
              <ul className="mt-1.5 space-y-1.5">
                {points[i].map((pt, k) => {
                  const hit = r.awarded.find((a) => a.index === k);
                  return (
                    <li key={k} className="flex gap-2 text-sm">
                      {hit ? <CheckCircle size={16} weight="fill" className="mt-0.5 shrink-0 text-ok" aria-label="인정" /> : <Circle size={16} className="mt-0.5 shrink-0 text-ink-3" aria-label="미인정" />}
                      <span>
                        <span className={hit ? "text-ink" : "text-ink-3"}>{pt.split(":")[0]}</span>
                        {hit && <span className="mt-0.5 block text-xs text-ink-3">&ldquo;{hit.evidence}&rdquo;</span>}
                      </span>
                    </li>
                  );
                })}
              </ul>
              {r.feedback && <p className="mt-2 rounded-lg bg-sunken p-3 text-sm leading-relaxed text-ink-2">{r.feedback}</p>}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

const verdictStyle = {
  exact: { cls: "text-ok", label: "일치", Icon: CheckCircle },
  close: { cls: "text-tip", label: "1단계 차이", Icon: Circle },
  off: { cls: "text-bad", label: "차이 큼", Icon: XCircle },
  blank: { cls: "text-ink-3", label: "빈칸", Icon: Circle },
} as const;

/** Results after "채점하기": blanks, contradictions, the reference comparison and AI feedback. */
export default function NoteCheck({ note, onAiSaved }: { note: TastingNote; onAiSaved: (ai: NonNullable<TastingNote["ai"]>) => void }) {
  const gaps = missing(note);
  const issues = consistency(note);
  const ref = getReference(note.refId);
  const cmp = ref ? compare(note, ref) : null;

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-line bg-surface p-4 md:p-6">
        <h3 className="font-bold text-ink">답안지 점검</h3>
        {gaps.length === 0 ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ok">
            <CheckCircle size={16} weight="fill" aria-hidden /> 모든 항목을 썼습니다.
          </p>
        ) : (
          <p className="mt-2 text-sm text-bad">빈 항목 {gaps.length}개: {gaps.join(", ")}. 시험에서 빈 항목은 0점입니다.</p>
        )}
        {issues.length === 0 ? (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-ok">
            <CheckCircle size={16} weight="fill" aria-hidden /> 관찰과 결론 사이에 모순이 없습니다.
          </p>
        ) : (
          <ul className="mt-3 space-y-2">
            {issues.map((it, i) => (
              <li key={i} className={`flex gap-2 rounded-lg p-3 text-sm leading-relaxed ${it.level === "warn" ? "bg-bad-soft text-ink" : "bg-tip-soft text-ink"}`}>
                {it.level === "warn" ? <Warning size={16} weight="fill" className="mt-0.5 shrink-0 text-bad" aria-label="모순" /> : <Lightbulb size={16} weight="fill" className="mt-0.5 shrink-0 text-tip" aria-label="팁" />}
                {it.text}
              </li>
            ))}
          </ul>
        )}
      </section>

      {ref && cmp && (
        <section className="rounded-xl border border-line bg-surface p-4 md:p-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h3 className="font-bold text-ink">{ref.name} 기준 노트와 비교</h3>
            <p className="text-sm text-ink-3">
              일치도 <span className="text-xl font-bold tabular-nums text-accent">{cmp.pct}%</span>
            </p>
          </div>
          <p className="mt-1 text-xs text-ink-3">기준은 이 스타일의 전형적인 노트입니다. 생산자와 빈티지에 따라 다를 수 있으니, 차이가 큰 항목을 다시 맛보며 확인하세요.</p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[28rem] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-3">
                  <th className="py-2 pr-3 font-medium">항목</th>
                  <th className="py-2 pr-3 font-medium">내 노트</th>
                  <th className="py-2 pr-3 font-medium">기준</th>
                  <th className="py-2 font-medium">결과</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {cmp.rows.map((r) => {
                  const s = verdictStyle[r.verdict];
                  return (
                    <tr key={r.id}>
                      <td className="py-2 pr-3 font-medium text-ink">{r.label}</td>
                      <td className="py-2 pr-3 text-ink-2">{r.mine ?? "-"}</td>
                      <td className="py-2 pr-3 text-ink-2">{r.expected.join(" / ")}</td>
                      <td className={`py-2 ${s.cls}`}>
                        <span className="inline-flex items-center gap-1">
                          <s.Icon size={14} weight="fill" aria-hidden /> {s.label}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <div className="mt-4 text-sm text-ink-2">
            <p>
              <span className="font-semibold text-ink">기대 아로마</span> {ref.descriptors}
            </p>
            {cmp.aromaHits.length > 0 && <p className="mt-1 text-ok">찾음: {cmp.aromaHits.map(clusterLabel).join(", ")}</p>}
            {cmp.aromaMissed.length > 0 && <p className="mt-1 text-bad">놓침: {cmp.aromaMissed.map(clusterLabel).join(", ")}</p>}
            <p className="mt-3 rounded-lg bg-accent-soft p-3 leading-relaxed text-ink">{ref.tip}</p>
          </div>
        </section>
      )}

      <AiFeedback note={note} onSaved={onAiSaved} />
    </div>
  );
}
