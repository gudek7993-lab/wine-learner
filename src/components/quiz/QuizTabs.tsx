"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import PageHeader from "@/components/ui/PageHeader";
import McqPractice from "@/components/quiz/McqPractice";
import WrittenPractice from "@/components/quiz/WrittenPractice";
import ChainDrill from "@/components/quiz/ChainDrill";

// The map data is large: load it only when the map tab is opened.
const MapQuiz = dynamic(() => import("@/components/quiz/MapQuiz"), {
  ssr: false,
  loading: () => <div className="h-96 animate-pulse rounded-xl border border-line bg-surface" aria-busy />,
});

type Mode = "mcq" | "written" | "chain" | "map";

const modes: { id: Mode; label: string }[] = [
  { id: "mcq", label: "객관식" },
  { id: "written", label: "서술형" },
  { id: "chain", label: "왜?" },
  { id: "map", label: "지도" },
];

/** Practice modes. Deep links: /quiz/?mode=written|chain|map, /quiz/?cat=<category> for focused MCQ. */
export default function QuizTabs({ names, countries }: { names: Record<string, string>; countries: Record<string, string> }) {
  const [mode, setMode] = useState<Mode>("mcq");
  const [category, setCategory] = useState<string>();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const m = params.get("mode");
    if (modes.some((x) => x.id === m)) setMode(m as Mode);
    setCategory(params.get("cat") ?? undefined);
  }, []);

  const choose = (m: Mode) => {
    setMode(m);
    // Keep the URL in step so reload and back return to the same tab.
    window.history.replaceState(null, "", m === "mcq" ? window.location.pathname : `?mode=${m}`);
    if (m !== "mcq") setCategory(undefined);
  };

  return (
    <div className="space-y-10">
      <PageHeader
        title="연습 문제"
        subtitle="실제 시험은 객관식 50문항과 서술형 4문항으로 구성됩니다."
        aside={
          <div role="tablist" aria-label="문제 유형" className="flex gap-1 overflow-x-auto rounded-full bg-sunken p-1">
            {modes.map((m) => (
              <button
                key={m.id}
                role="tab"
                aria-selected={mode === m.id}
                onClick={() => choose(m.id)}
                className={`shrink-0 rounded-full min-h-11 px-4 text-sm transition-colors sm:px-5 ${
                  mode === m.id ? "bg-surface font-semibold text-ink shadow-soft" : "text-ink-3 hover:text-ink"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        }
      />
      {mode === "mcq" && (
        <McqPractice
          key={category ?? "all"}
          category={category}
          onClearCategory={() => {
            setCategory(undefined);
            window.history.replaceState(null, "", window.location.pathname);
          }}
        />
      )}
      {mode === "written" && <WrittenPractice />}
      {mode === "chain" && <ChainDrill />}
      {mode === "map" && <MapQuiz names={names} countries={countries} />}
    </div>
  );
}
