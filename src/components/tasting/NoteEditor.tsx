"use client";

import { AROMA_CLUSTERS, AROMA_KIND_LABEL, COLOUR_LABEL, SECTION_TITLES, STYLE_LABEL, type AromaKind, type Section, type WineColour, type WineStyle } from "@/data/tasting/sat-spec";
import { REFERENCE_WINES, getReference } from "@/data/tasting/reference-wines";
import { fieldsFor, optionsOf, type TastingNote } from "@/lib/tasting";
import { ChoiceChips, ToggleChips } from "./Chips";

const KINDS: AromaKind[] = ["primary", "secondary", "tertiary"];
const input = "w-full rounded-lg border border-line-strong bg-surface px-3 py-2.5 text-ink placeholder:text-ink-3 focus:border-ink";

function Segmented<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: Record<T, string>; onChange: (v: T) => void }) {
  return (
    <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-full bg-sunken p-1">
      {(Object.keys(options) as T[]).map((k) => (
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={value === k}
          onClick={() => onChange(k)}
          className={`min-h-10 flex-1 rounded-full px-3 text-sm transition-colors ${value === k ? "bg-surface font-semibold text-ink shadow-soft" : "text-ink-3 hover:text-ink"}`}
        >
          {options[k]}
        </button>
      ))}
    </div>
  );
}

function Aromas({ label, values, text, onValues, onText }: { label: string; values: string[]; text: string; onValues: (fn: (cur: string[]) => string[]) => void; onText: (t: string) => void }) {
  return (
    <div className="space-y-3 py-3">
      <p className="text-sm font-semibold text-ink">{label}</p>
      {KINDS.map((kind) => (
        <div key={kind} className="grid gap-2 md:grid-cols-[8.5rem_1fr] md:gap-5">
          <p className="text-xs font-semibold text-ink-3 md:pt-3">{AROMA_KIND_LABEL[kind]} 아로마</p>
          <ToggleChips
            label={`${label} ${AROMA_KIND_LABEL[kind]}`}
            options={AROMA_CLUSTERS.filter((c) => c.kind === kind).map((c) => ({ id: c.id, label: c.label, title: c.examples }))}
            values={values}
            onChange={onValues}
          />
        </div>
      ))}
      <input className={input} value={text} onChange={(e) => onText(e.target.value)} placeholder="구체적인 표현 (예: 청사과, 레몬, 바닐라)" aria-label={`${label} 구체적 표현`} />
    </div>
  );
}

/**
 * The SAT answer sheet as a form. Edits are functions of the latest note, so quick
 * taps in a row never overwrite each other; the parent saves every change.
 */
export default function NoteEditor({ note, update }: { note: TastingNote; update: (fn: (n: TastingNote) => TastingNote) => void }) {
  const set = (patch: Partial<TastingNote>) => update((n) => ({ ...n, ...patch }));
  const setV = (id: string, value: string | undefined) => update((n) => ({ ...n, v: { ...n.v, [id]: value } }));
  const fields = fieldsFor(note.colour, note.style);

  // Changing colour or style changes which answers apply: drop the ones that no longer fit.
  const reshape = (colour: WineColour, style: WineStyle, extra: Partial<TastingNote> = {}) =>
    update((n) => {
      const keep = new Set(fieldsFor(colour, style).map((f) => f.id));
      const v = Object.fromEntries(Object.entries(n.v).filter(([k]) => keep.has(k as never) && (k !== "colour" || colour === n.colour)));
      return { ...n, colour, style, v, ...extra };
    });

  const section = (s: Section) => (
    <section key={s} className="rounded-xl border border-line bg-surface px-4 py-2 md:px-6">
      <h3 className="border-b border-line py-3 font-bold text-ink">{SECTION_TITLES[s]}</h3>
      <div className="divide-y divide-line">
        {fields
          .filter((f) => f.section === s)
          .map((f) => (
            <ChoiceChips key={f.id} label={f.label} hint={f.hint} options={optionsOf(f, note.colour)} value={note.v[f.id]} onChange={(v) => setV(f.id, v)} />
          ))}
        {s === "nose" && (
          <Aromas label="향의 특성" values={note.nose} text={note.noseText} onValues={(fn) => update((n) => ({ ...n, nose: fn(n.nose) }))} onText={(noseText) => set({ noseText })} />
        )}
        {s === "palate" && (
          <div>
            <Aromas label="풍미 특성" values={note.palate} text={note.palateText} onValues={(fn) => update((n) => ({ ...n, palate: fn(n.palate) }))} onText={(palateText) => set({ palateText })} />
            <button
              type="button"
              onClick={() => update((n) => ({ ...n, palate: [...n.nose], palateText: n.palateText || n.noseText }))}
              className="mb-3 inline-flex min-h-10 items-center rounded-full border border-line-strong px-3 text-sm text-ink-2 hover:border-ink hover:text-ink"
            >
              향의 특성과 같게
            </button>
          </div>
        )}
        {s === "conclusions" && (
          <>
            <label className="block py-3">
              <span className="text-sm font-semibold text-ink">품질 근거</span>
              <span className="mt-0.5 block text-xs text-ink-3">균형, 길이, 강도, 복합성(BLIC)을 위의 관찰과 연결해 쓰세요.</span>
              <textarea
                className={`${input} mt-2 min-h-28`}
                value={note.qualityWhy}
                onChange={(e) => set({ qualityWhy: e.target.value })}
                placeholder="예: 높은 산도가 잘 익은 과일과 균형을 이루고, 피니시가 길며, 1차 과일에 오크의 바닐라가 더해져 복합적이라 매우 좋음."
              />
            </label>
            <label className="block py-3">
              <span className="text-sm font-semibold text-ink">음용 적기 근거</span>
              <textarea
                className={`${input} mt-2 min-h-20`}
                value={note.readinessWhy}
                onChange={(e) => set({ readinessWhy: e.target.value })}
                placeholder="예: 높은 타닌과 산도, 농축된 과일이 있어 병에서 더 발전할 수 있다."
              />
            </label>
          </>
        )}
      </div>
    </section>
  );

  const ref = getReference(note.refId);
  return (
    <div className="space-y-4">
      <section className="space-y-4 rounded-xl border border-line bg-surface p-4 md:p-6">
        <label className="block">
          <span className="text-sm font-semibold text-ink">와인</span>
          <input className={`${input} mt-2`} value={note.wine} onChange={(e) => set({ wine: e.target.value })} placeholder="예: 2022 클라우디 베이 소비뇽 블랑" />
        </label>
        <label className="block">
          <span className="text-sm font-semibold text-ink">기준 와인과 비교 (선택)</span>
          <span className="mt-0.5 block text-xs text-ink-3">고르면 채점할 때 이 스타일의 전형적인 노트와 항목별로 비교합니다. 기준 노트는 채점 전까지 보이지 않습니다.</span>
          <select
            className={`${input} mt-2`}
            value={note.refId ?? ""}
            onChange={(e) => {
              const r = getReference(e.target.value || undefined);
              if (!r) return set({ refId: undefined });
              reshape(r.colour, r.style, { refId: r.id, wine: note.wine || r.name });
            }}
          >
            <option value="">기준 와인 없이 연습</option>
            {REFERENCE_WINES.map((w) => (
              <option key={w.id} value={w.id}>
                {w.name}
              </option>
            ))}
          </select>
          {ref && <span className="mt-1.5 block text-xs text-ink-3">살 것: {ref.what}</span>}
        </label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Segmented label="와인 색" value={note.colour} options={COLOUR_LABEL} onChange={(c) => reshape(c, note.style)} />
          <Segmented label="와인 종류" value={note.style} options={STYLE_LABEL} onChange={(s) => reshape(note.colour, s)} />
        </div>
      </section>
      {(["appearance", "nose", "palate", "conclusions"] as Section[]).map(section)}
    </div>
  );
}
