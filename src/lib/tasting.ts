import { KEYS, read, write } from "@/lib/store";
import { AROMA_CLUSTERS, SAT_FIELDS, type FieldId, type SatField, type WineColour, type WineStyle } from "@/data/tasting/sat-spec";
import type { ReferenceWine } from "@/data/tasting/reference-wines";

export interface TastingNote {
  id: string;
  createdAt: number;
  updatedAt: number;
  /** Deleted notes stay as tombstones so the other device doesn't bring them back. */
  deleted?: boolean;
  wine: string;
  colour: WineColour;
  style: WineStyle;
  refId?: string;
  v: Partial<Record<FieldId, string>>;
  nose: string[]; // aroma cluster ids
  palate: string[];
  noseText: string; // free descriptors
  palateText: string;
  qualityWhy: string;
  readinessWhy: string;
  /** Latest AI feedback, kept so it shows again when the note is reopened. */
  ai?: { score: number; max: number; feedback: string[]; at: number };
}

export type Notes = Record<string, TastingNote>;

export function newNote(now = Date.now()): TastingNote {
  return {
    id: `note-${now}`,
    createdAt: now,
    updatedAt: now,
    wine: "",
    colour: "red",
    style: "still",
    v: { clarity: "맑음", condition: "깨끗함" },
    nose: [],
    palate: [],
    noseText: "",
    palateText: "",
    qualityWhy: "",
    readinessWhy: "",
  };
}

// ---------- form helpers ----------
export function fieldsFor(colour: WineColour, style: WineStyle): SatField[] {
  return SAT_FIELDS.filter((f) => (!f.only?.colour || f.only.colour.includes(colour)) && (!f.only?.style || f.only.style.includes(style)));
}

export function optionsOf(f: SatField, colour: WineColour): string[] {
  return Array.isArray(f.options) ? f.options : f.options[colour];
}

/** Position on the field's scale, or -1 when unset / not an option. */
export function rank(f: SatField, colour: WineColour, value: string | undefined): number {
  return value ? optionsOf(f, colour).indexOf(value) : -1;
}

const field = (id: FieldId) => SAT_FIELDS.find((f) => f.id === id)!;

/** Pure: labels of everything the answer sheet still needs. Blank sections score zero. */
export function missing(n: TastingNote): string[] {
  const out = fieldsFor(n.colour, n.style)
    .filter((f) => rank(f, n.colour, n.v[f.id]) < 0)
    .map((f) => f.label);
  if (n.nose.length === 0 && !n.noseText.trim()) out.push("향의 특성");
  if (n.palate.length === 0 && !n.palateText.trim()) out.push("풍미 특성");
  if (!n.qualityWhy.trim()) out.push("품질 근거");
  if (!n.readinessWhy.trim()) out.push("음용 적기 근거");
  return out;
}

// ---------- consistency ----------
export interface Issue {
  level: "warn" | "tip";
  text: string;
}

const kinds = (ids: string[]) => new Set(ids.map((id) => AROMA_CLUSTERS.find((c) => c.id === id)?.kind).filter(Boolean));

/**
 * Pure: places where the note contradicts itself. WSET markers expect the conclusion
 * to follow from the observations, so each rule names the observation to recheck.
 */
export function consistency(n: TastingNote): Issue[] {
  const r = (id: FieldId) => rank(field(id), n.colour, n.v[id]);
  const issues: Issue[] = [];
  const allKinds = kinds([...n.nose, ...n.palate]);
  const dev = r("development");
  const quality = r("quality"); // 0 결함 .. 5 뛰어남
  const finish = r("finish"); // 0 짧음 .. 4 긺
  const intensity = Math.max(r("noseIntensity"), r("flavourIntensity")); // 0 약함 .. 4 뚜렷함
  const readiness = r("readiness"); // 0 너무 어림, 1 잠재력, 2 지금, 3 너무 늙음

  if (dev === 0 && allKinds.has("tertiary"))
    issues.push({ level: "warn", text: "발달 정도를 '어림'으로 썼는데 3차 아로마를 골랐습니다. 3차 아로마가 있으면 '발달 중' 이상입니다." });
  if (dev >= 1 && dev <= 2 && !allKinds.has("tertiary"))
    issues.push({ level: "warn", text: "'발달 중' 이상이라면 근거가 되는 3차 아로마(가죽, 버섯, 꿀, 견과 등)를 적어야 합니다." });

  const colour = r("colour");
  if (n.colour === "red" && colour === 0 && dev >= 2)
    issues.push({ level: "warn", text: "퍼플 색은 어린 와인의 신호입니다. '완전히 발달'과 맞지 않습니다." });
  if (n.colour === "red" && colour >= 3 && dev === 0)
    issues.push({ level: "warn", text: "토니·브라운 색은 숙성의 신호입니다. 발달 정도를 다시 보세요." });
  if (n.colour === "white" && colour >= 3 && dev === 0)
    issues.push({ level: "warn", text: "앰버·브라운 색은 산화나 숙성의 신호입니다. 발달 정도를 다시 보세요." });

  if (quality >= 4 && finish >= 0 && finish <= 1)
    issues.push({ level: "warn", text: "'매우 좋음' 이상인데 피니시가 짧습니다. 높은 품질의 근거(길이)와 맞지 않습니다." });
  if (quality >= 4 && intensity >= 0 && intensity <= 1)
    issues.push({ level: "warn", text: "'매우 좋음' 이상인데 강도가 약합니다. 높은 품질의 근거(강도)와 맞지 않습니다." });
  if (quality === 5 && allKinds.size < 2)
    issues.push({ level: "warn", text: "'뛰어남'이라면 복합성이 필요합니다. 1차 외에 2차나 3차 아로마가 있는지 보세요." });
  if (quality >= 0 && quality <= 2 && finish === 4 && intensity === 4)
    issues.push({ level: "tip", text: "피니시가 길고 강도가 뚜렷한데 '허용' 이하입니다. 균형에 문제가 있었다면 품질 근거에 그 이유를 쓰세요." });

  if (readiness === 1 && quality >= 0 && quality <= 2)
    issues.push({ level: "tip", text: "숙성 잠재력이 있다고 했지만 품질이 '허용' 이하입니다. 숙성할 만한 구조와 농축도가 있는지 근거를 쓰세요." });
  if (readiness === 0 && dev >= 2)
    issues.push({ level: "warn", text: "'너무 어림'과 '완전히 발달'은 함께 쓸 수 없습니다." });
  if (readiness === 3 && dev >= 0 && dev <= 1)
    issues.push({ level: "warn", text: "'너무 늙음'이면 발달 정도는 보통 '지남'입니다." });

  if (r("alcohol") === 2 && r("body") === 0)
    issues.push({ level: "tip", text: "알코올이 높으면 바디가 무거워집니다. 높은 알코올에 라이트 바디는 드문 조합입니다." });
  const ni = r("noseIntensity");
  const fi = r("flavourIntensity");
  if (ni >= 0 && fi >= 0 && Math.abs(ni - fi) >= 3)
    issues.push({ level: "tip", text: "향의 강도와 풍미 강도가 3단계 이상 다릅니다. 보통 비슷하게 나옵니다." });
  if (n.style === "sparkling" && n.colour === "red")
    issues.push({ level: "tip", text: "레드 스파클링은 시험 범위에서 드뭅니다. 색 선택을 확인하세요." });

  const why = n.qualityWhy;
  const blic = [
    [/균형|밸런스|balance/i, "균형"],
    [/길이|피니시|여운|length|finish/i, "길이"],
    [/강도|농축|집중|intensity/i, "강도"],
    [/복합|다양한|complex/i, "복합성"],
  ] as const;
  const absent = why.trim() ? blic.filter(([re]) => !re.test(why)).map(([, label]) => label) : [];
  if (absent.length)
    issues.push({ level: "tip", text: `품질 근거에 ${absent.join(", ")}이(가) 없습니다. BLIC 네 가지를 모두 관찰과 연결해 쓰면 점수를 더 받습니다.` });
  return issues;
}

// ---------- reference comparison ----------
export type Verdict = "exact" | "close" | "off" | "blank";
export interface CompareRow {
  id: FieldId;
  label: string;
  mine?: string;
  expected: string[];
  verdict: Verdict;
}

/** Pure: field by field against a reference. One step off counts as close, as examiners allow some latitude. */
export function compare(n: TastingNote, ref: ReferenceWine): { rows: CompareRow[]; aromaHits: string[]; aromaMissed: string[]; pct: number } {
  const rows: CompareRow[] = [];
  for (const f of fieldsFor(ref.colour, ref.style)) {
    const exp = ref.v[f.id];
    if (!exp) continue;
    const expected = Array.isArray(exp) ? exp : [exp];
    const mine = n.v[f.id];
    let verdict: Verdict = "blank";
    if (mine) {
      if (expected.includes(mine)) verdict = "exact";
      else if (f.scale) {
        const m = rank(f, ref.colour, mine);
        const d = Math.min(...expected.map((e) => Math.abs(rank(f, ref.colour, e) - m)));
        verdict = m >= 0 && d === 1 ? "close" : "off";
      } else verdict = "off";
    }
    rows.push({ id: f.id, label: f.label, mine, expected, verdict });
  }
  const chosen = new Set([...n.nose, ...n.palate]);
  const aromaHits = ref.aromas.filter((a) => chosen.has(a));
  const aromaMissed = ref.aromas.filter((a) => !chosen.has(a));
  const points = rows.reduce((a, r) => a + (r.verdict === "exact" ? 1 : r.verdict === "close" ? 0.5 : 0), 0) + aromaHits.length;
  const pct = Math.round((points / (rows.length + ref.aromas.length)) * 100);
  return { rows, aromaHits, aromaMissed, pct };
}

// ---------- AI feedback (reuses the `mark` Edge Function) ----------
const clusterLabel = (id: string) => AROMA_CLUSTERS.find((c) => c.id === id)?.label ?? id;

/** Compact summary of the observations; the marker needs it to judge whether reasons fit the note. */
export function noteSummary(n: TastingNote): string {
  const fs = fieldsFor(n.colour, n.style)
    .filter((f) => n.v[f.id] && f.section !== "conclusions")
    .map((f) => `${f.label} ${n.v[f.id]}`);
  const aromas = [...n.nose.map(clusterLabel), n.noseText.trim()].filter(Boolean).join(", ");
  return `와인: ${n.wine || "이름 없음"} (${n.colour}, ${n.style}). 관찰: ${fs.join(", ")}. 향: ${aromas || "없음"}. 품질 ${n.v.quality ?? "?"}, 음용 적기 ${n.v.readiness ?? "?"}.`.slice(0, 600);
}

export const QUALITY_POINTS = [
  "균형: 산도·타닌·알코올·당도·과일 농축도가 서로 어떻게 균형을 이루는지(또는 이루지 못하는지) 관찰과 연결해 설명함",
  "길이: 피니시의 길이를 품질의 근거로 씀",
  "강도: 향이나 풍미의 강도(농축도)를 품질의 근거로 씀",
  "복합성: 여러 종류의 향(1차, 2차, 3차)이 있는지를 품질의 근거로 씀",
];
export const READINESS_POINTS = [
  "숙성 잠재력을 구조(산도, 타닌, 당도)나 과일 농축도와 연결해 설명함",
  "현재 발달 정도(1차 과일의 신선함 또는 3차 아로마의 유무)를 근거로 음용 시기를 설명함",
];

export function aiParts(n: TastingNote) {
  return [
    { label: "a", prompt: `이 와인의 품질 수준(${n.v.quality ?? "미선택"})을 균형, 길이, 강도, 복합성으로 뒷받침하시오.`, marks: 4, markingPoints: QUALITY_POINTS, answer: n.qualityWhy.slice(0, 4000) },
    { label: "b", prompt: `이 와인의 음용 적기(${n.v.readiness ?? "미선택"})를 근거와 함께 설명하시오.`, marks: 2, markingPoints: READINESS_POINTS, answer: n.readinessWhy.slice(0, 4000) },
  ];
}

// ---------- storage ----------
export const loadNotes = () => read<Notes>(KEYS.tasting, {});

export function saveNote(n: TastingNote) {
  const all = loadNotes();
  all[n.id] = { ...n, updatedAt: Date.now() };
  write(KEYS.tasting, all);
}

export function deleteNote(id: string) {
  const all = loadNotes();
  if (!all[id]) return;
  all[id] = { ...all[id], deleted: true, updatedAt: Date.now() };
  write(KEYS.tasting, all);
}

/** Pure: per note, keep the most recently edited copy (deletions included). */
export function mergeNotes(a: Notes, b: Notes): Notes {
  const out: Notes = { ...a };
  for (const [id, n] of Object.entries(b)) if (!out[id] || n.updatedAt > out[id].updatedAt) out[id] = n;
  return out;
}

export const liveNotes = (all: Notes) => Object.values(all).filter((n) => !n.deleted).sort((a, b) => b.createdAt - a.createdAt);
