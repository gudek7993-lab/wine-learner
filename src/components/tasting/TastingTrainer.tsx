"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, Plus, Trash, Sparkle } from "@phosphor-icons/react";
import { getReference } from "@/data/tasting/reference-wines";
import { COLOUR_LABEL, STYLE_LABEL } from "@/data/tasting/sat-spec";
import { compare, deleteNote, liveNotes, loadNotes, missing, newNote, saveNote, type TastingNote } from "@/lib/tasting";
import NoteEditor from "./NoteEditor";
import NoteCheck from "./NoteCheck";

const fmt = (t: number) => new Date(t).toLocaleDateString("ko-KR", { year: "numeric", month: "short", day: "numeric" });

/** Tasting log: list of notes, the SAT form, and the check after "채점하기". */
export default function TastingTrainer() {
  const [notes, setNotes] = useState<TastingNote[] | null>(null);
  const [open, setOpen] = useState<TastingNote | null>(null);
  const [checked, setChecked] = useState(false);
  const checkRef = useRef<HTMLDivElement>(null);
  const latest = useRef<TastingNote | null>(null);
  latest.current = open;

  useEffect(() => setNotes(liveNotes(loadNotes())), []);
  // The sticky "채점하기" bar covers the bottom of the screen: keep focused and scrolled-to
  // controls above it.
  const editing = open !== null;
  useEffect(() => {
    if (!editing) return;
    const root = document.documentElement;
    root.style.scrollPaddingBottom = "6rem";
    return () => {
      root.style.scrollPaddingBottom = "";
    };
  }, [editing]);
  useEffect(() => {
    if (checked) checkRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [checked]);

  /** Apply an edit to the newest copy of the open note (not the one from the last render) and save it. */
  const update = (fn: (n: TastingNote) => TastingNote) => {
    if (!latest.current) return;
    const n = fn(latest.current);
    latest.current = n;
    setOpen(n);
    saveNote(n);
  };
  const close = () => {
    setOpen(null);
    setChecked(false);
    setNotes(liveNotes(loadNotes()));
    window.scrollTo({ top: 0 });
  };

  if (!notes) return <div className="h-40 animate-pulse rounded-xl border border-line bg-surface" aria-busy />;

  if (open) {
    const left = missing(open).length;
    return (
      <div className="space-y-6">
        <button onClick={close} className="inline-flex min-h-11 items-center gap-1.5 text-sm font-medium text-ink-2 hover:text-ink">
          <ArrowLeft size={16} aria-hidden /> 노트 목록
        </button>
        <NoteEditor
          note={open}
          update={(fn) => {
            update(fn);
            setChecked(false);
          }}
        />
        <div className="sticky bottom-3 z-10 flex items-center justify-between gap-3 rounded-full border border-line bg-paper/90 py-2 pl-5 pr-2 shadow-soft backdrop-blur-md">
          <span className="text-sm text-ink-3">{left ? `빈 항목 ${left}개` : "모든 항목 작성"} · 자동 저장</span>
          <button onClick={() => setChecked(true)} className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-hover active:scale-[0.98]">
            채점하기
          </button>
        </div>
        {checked && (
          <div ref={checkRef} className="scroll-mt-24">
            <NoteCheck note={open} onAiSaved={(ai) => update((n) => ({ ...n, ai }))} />
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="max-w-[60ch] text-ink-2">
          와인을 마실 때 SAT 답안지 순서대로 노트를 쓰세요. 채점하면 빈 항목, 관찰과 결론의 모순, 기준 와인과의 차이를 알려 줍니다.
        </p>
        <button
          onClick={() => setOpen(newNote())} // saved on the first edit, so an untouched note leaves nothing behind
          className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-sm font-semibold text-on-accent hover:bg-accent-hover active:scale-[0.98]"
        >
          <Plus size={16} weight="bold" aria-hidden /> 새 노트
        </button>
      </div>

      {notes.length === 0 ? (
        <p className="rounded-xl border border-dashed border-line-strong p-6 text-ink-2">
          아직 노트가 없습니다. 처음이라면 &lsquo;기준 와인과 비교&rsquo;에서 말버러 소비뇽 블랑이나 바로사 쉬라즈처럼 특징이 뚜렷한 와인부터 시작하세요.
        </p>
      ) : (
        <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-surface">
          {notes.map((n) => {
            const ref = getReference(n.refId);
            const pct = ref ? compare(n, ref).pct : null;
            return (
              <li key={n.id} className="flex items-center gap-2 pr-2">
                <button onClick={() => setOpen(n)} className="flex min-w-0 flex-1 flex-col items-start gap-0.5 p-4 text-left hover:bg-sunken">
                  <span className="truncate font-semibold text-ink">{n.wine || "이름 없는 와인"}</span>
                  <span className="text-xs text-ink-3">
                    {fmt(n.createdAt)} · {COLOUR_LABEL[n.colour]} {STYLE_LABEL[n.style]}
                    {ref && ` · 기준 ${ref.name}`}
                  </span>
                </button>
                {pct !== null && (
                  <span className="shrink-0 text-sm tabular-nums text-ink-2" title="기준 노트 일치도">
                    {pct}%
                  </span>
                )}
                {n.ai && (
                  <span className="flex shrink-0 items-center gap-1 text-sm tabular-nums text-ink-2" title="AI 결론 채점">
                    <Sparkle size={14} weight="fill" className="text-accent" aria-hidden />
                    {n.ai.score}/{n.ai.max}
                  </span>
                )}
                <button
                  onClick={() => {
                    if (!window.confirm(`'${n.wine || "이름 없는 와인"}' 노트를 지울까요?`)) return;
                    deleteNote(n.id);
                    setNotes(liveNotes(loadNotes()));
                  }}
                  aria-label={`${n.wine || "이름 없는 와인"} 노트 삭제`}
                  className="flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-full text-ink-3 hover:bg-bad-soft hover:text-bad"
                >
                  <Trash size={18} aria-hidden />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
