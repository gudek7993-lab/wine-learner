// Self-checks for study-data logic (run: npm test). Fails loudly if the rules break.
import assert from "node:assert/strict";
import { next, dueIds, mergeDecks, INTERVAL_DAYS } from "../src/lib/srs";
import { merge } from "../src/lib/sync";

const DAY = 86_400_000;
const now = new Date(2026, 9, 20, 15, 0).getTime();
const today = new Date(2026, 9, 20).getTime();

// Spaced repetition
let c = next(undefined, true, now);
assert.equal(c.box, 1);
assert.equal(c.due, today + DAY, "first correct answer -> tomorrow");
c = next(c, true, now);
assert.equal(c.due, today + 3 * DAY);
for (let i = 0; i < 10; i++) c = next(c, true, now);
assert.equal(c.box, 5, "box caps at 5");
assert.equal(c.due, today + INTERVAL_DAYS[5] * DAY);
c = next(c, false, now);
assert.deepEqual([c.box, c.due], [1, today + DAY], "wrong answer resets to box 1, due tomorrow");
assert.deepEqual(
  dueIds({ a: { box: 1, due: today - DAY, last: 1 }, b: { box: 2, due: today + 2 * DAY, last: 1 }, c: { box: 1, due: today + 3600e3, last: 1 } }, now),
  ["a", "c"],
);
const decks = mergeDecks({ x: { box: 3, due: 0, last: 5 } }, { x: { box: 1, due: 0, last: 9 }, y: { box: 2, due: 0, last: 1 } });
assert.equal(decks.x.box, 1, "latest answer wins");
assert.ok(decks.y);

// First-seen date survives later answers (it caps new cards per day)
assert.equal(next(next(undefined, true, now), false, now + DAY).first, now);

// Device merge: nothing is lost, finished attempts don't come back
const r = (id: string, date: number) => ({ id, date }) as never;
const m = merge(
  { mockHistory: [r("a", 1), r("c", 3)], mockCurrent: null, written: { q1: "local" } as never, srs: {}, settings: { examDate: "2027-02-01" } },
  { mockHistory: [r("a", 1), r("b", 2)], mockCurrent: { id: "c" } as never, written: { q1: "remote", q2: "remote" } as never, srs: {}, settings: { examDate: "2027-01-15" } },
);
assert.deepEqual(m.mockHistory!.map((x) => x.id), ["a", "b", "c"], "history is a union in date order");
assert.equal(m.mockCurrent, null, "a finished attempt is not resurrected from the other device");
assert.deepEqual(m.written, { q1: "local", q2: "remote" });
assert.equal((m.settings as { examDate: string }).examDate, "2027-02-01", "this device's settings win");

console.log("checks passed");

// Site-wide search: index covers every content area, hrefs point at real routes/anchors, queries rank sensibly
import { buildIndex } from "../src/lib/search-index";
import { searchDocs, norm } from "../src/lib/search";
import { topicAnchor } from "../src/lib/anchors";
{
  const docs = buildIndex();
  const types = new Set(docs.map((d) => d.type));
  for (const t of ["region", "grape", "technique", "service", "sparkling", "fortified", "tasting", "quiz"])
    assert.ok(types.has(t as never), `search index has ${t} docs`);
  assert.equal(new Set(docs.map((d) => d.id)).size, docs.length, "search doc ids are unique");
  const routes = /^\/(regions\/[^/#?]+|grapes\/[^/#?]+|techniques\/|service\/|sparkling\/|fortified\/|tasting\/|quiz\/)/;
  for (const d of docs) {
    assert.ok(d.title && d.href.startsWith("/") && routes.test(d.href), `bad search doc: ${d.id} ${d.href}`);
  }
  assert.equal(topicAnchor(" 기후 유형 "), "t-기후-유형");
  assert.equal(norm("Pinot-Noir"), norm("pinot noir"));
  const top = (q: string) => searchDocs(docs, q)[0]?.doc;
  assert.equal(top("플로르")?.type, "fortified", "플로르 -> fortified");
  assert.ok(searchDocs(docs, "pinot noir").some((h) => h.doc.type === "grape"), "english grape name found");
  assert.ok(searchDocs(docs, "mlf").length > 0, "body-text term found");
  assert.equal(searchDocs(docs, "zzzzqq").length, 0);
}
console.log("search ok");

// Answer counts on review cards (feed the weakness dashboard)
{
  const c1 = next(next(next(undefined, true, now), false, now), true, now);
  assert.deepEqual([c1.n, c1.ok], [3, 2], "cards count answers and correct answers");
}

// Tasting notes: blanks, contradictions, reference comparison, merge
import { REFERENCE_WINES } from "../src/data/tasting/reference-wines";
import { AROMA_CLUSTERS } from "../src/data/tasting/sat-spec";
import { compare, consistency, fieldsFor, missing, mergeNotes, newNote, optionsOf, type TastingNote } from "../src/lib/tasting";
{
  const clusterIds = new Set(AROMA_CLUSTERS.map((c) => c.id));
  assert.equal(new Set(REFERENCE_WINES.map((w) => w.id)).size, REFERENCE_WINES.length, "reference ids unique");
  for (const w of REFERENCE_WINES) {
    const fields = fieldsFor(w.colour, w.style);
    for (const f of fields) assert.ok(w.v[f.id], `${w.id} has a value for ${f.id}`);
    for (const [id, val] of Object.entries(w.v)) {
      const f = fields.find((x) => x.id === id);
      assert.ok(f, `${w.id}: ${id} does not apply to this wine`);
      for (const one of Array.isArray(val) ? val : [val]) assert.ok(optionsOf(f!, w.colour).includes(one!), `${w.id}: '${one}' is not an option of ${id}`);
    }
    for (const a of w.aromas) assert.ok(clusterIds.has(a), `${w.id}: unknown aroma ${a}`);
  }

  // A note written exactly like the reference scores 100% and has no contradictions.
  const ref = REFERENCE_WINES.find((w) => w.id === "medoc-cab")!;
  const perfect: TastingNote = {
    ...newNote(1),
    colour: ref.colour,
    style: ref.style,
    refId: ref.id,
    v: Object.fromEntries(Object.entries(ref.v).map(([k, v]) => [k, Array.isArray(v) ? v[0] : v])),
    nose: [...ref.aromas, "bottle-age"],
    palate: [...ref.aromas],
    qualityWhy: "높은 타닌과 산도가 농축된 과일과 균형을 이루고, 피니시가 길며, 강도가 뚜렷하고 오크와 숙성 향으로 복합적이다.",
    readinessWhy: "높은 타닌과 산도, 농축된 과일로 병에서 더 발전할 수 있다.",
  };
  perfect.v.development = "발달 중";
  assert.equal(compare(perfect, ref).pct, 100);
  assert.deepEqual(missing(perfect), []);
  assert.deepEqual(consistency(perfect).filter((i) => i.level === "warn"), [], "consistent note has no warnings");

  const oneOff = { ...perfect, v: { ...perfect.v, acidity: "중간" } }; // reference: 중간(+) / 높음
  assert.equal(compare(oneOff, ref).rows.find((r) => r.id === "acidity")!.verdict, "close");
  const farOff = { ...perfect, v: { ...perfect.v, tannin: "낮음" } };
  assert.equal(compare(farOff, ref).rows.find((r) => r.id === "tannin")!.verdict, "off");

  const contradictory = { ...perfect, v: { ...perfect.v, development: "어림", quality: "뛰어남", finish: "짧음" } };
  const warns = consistency(contradictory).filter((i) => i.level === "warn").map((i) => i.text);
  assert.ok(warns.some((t) => t.includes("3차 아로마")), "youthful + tertiary aromas flagged");
  assert.ok(warns.some((t) => t.includes("피니시")), "high quality + short finish flagged");

  assert.ok(missing({ ...newNote(1), colour: "red" }).includes("타닌"));
  assert.ok(!missing({ ...newNote(1), colour: "white" }).includes("타닌"));
  assert.ok(missing({ ...newNote(1), colour: "white", style: "sparkling" }).includes("무스"));

  const a = { ...newNote(1), wine: "a", updatedAt: 5 };
  const merged = mergeNotes({ [a.id]: a }, { [a.id]: { ...a, deleted: true, updatedAt: 9 } });
  assert.equal(merged[a.id].deleted, true, "a newer deletion wins");
  assert.equal(mergeNotes({ [a.id]: { ...a, updatedAt: 10 } }, { [a.id]: { ...a, deleted: true, updatedAt: 9 } })[a.id].deleted, undefined, "a newer edit wins");
}

// Drill stats (map quiz, chain drill)
import { bump, mergeDrills, pickRound } from "../src/lib/drills";
{
  const s = bump(bump(undefined, true, 1), false, 2);
  assert.deepEqual(s, { n: 2, ok: 1, last: 2, lastOk: false });
  assert.equal(mergeDrills({ k: { n: 5, ok: 5, last: 1, lastOk: true } }, { k: s }).k.last, 2, "latest attempt wins");
  const items = ["known", "missed", "new"];
  const stats = { known: { n: 4, ok: 4, last: 1, lastOk: true }, missed: { n: 2, ok: 1, last: 1, lastOk: false } };
  const round = pickRound(items, (x) => x, stats, 2, () => 0.5);
  assert.deepEqual(round, ["new", "missed"], "unseen and last-missed items come first");
}

// Sync carries the new records
{
  const m2 = merge({ tasting: { x: { ...newNote(1), id: "x", updatedAt: 3 } }, drills: {} }, { tasting: {}, drills: { "map:a": { n: 1, ok: 1, last: 1, lastOk: true } } });
  assert.ok(m2.tasting!.x && m2.drills!["map:a"], "tasting notes and drill stats sync");
}
console.log("tasting and drills ok");

// Chain drill data and map quiz pins
import { chains } from "../src/data/quiz/chains";
import { countryMaps } from "../src/components/map/country-maps";
import { allRegions } from "../src/lib/data-loader";
{
  assert.equal(new Set(chains.map((c) => c.id)).size, chains.length, "chain ids unique");
  for (const c of chains) {
    assert.ok(c.steps.length >= 3 && c.steps.length <= 6, `${c.id}: 3-6 steps`);
    assert.equal(new Set(c.steps).size, c.steps.length, `${c.id}: steps are distinct`);
  }
  const regionIds = new Set(allRegions.map((r) => r.id));
  const pins = Object.values(countryMaps).flatMap((m) => [...m.pins, ...m.insets.flatMap((i) => i.pins)]);
  assert.equal(new Set(pins.map((p) => p.id)).size, pins.length, "each region is pinned once");
  for (const p of pins) assert.ok(p.nameKo || regionIds.has(p.id), `map pin ${p.id} has a name`);
  for (const id of Object.keys(countryMaps)) assert.ok(regionIds.has(id), `country ${id} has a name`);
}
console.log("drill data ok");

// Weakness dashboard
import { accuracy, drillProgress, mcqProgress, weakest } from "../src/lib/progress";
{
  const q = (id: string, category: string, outOfScope = false) => ({ id, category, outOfScope }) as never;
  const qs = [q("a1", "A"), q("a2", "A"), q("b1", "B"), q("b2", "B"), q("c1", "C"), q("c2", "C"), q("c3", "C"), q("x", "A", true)];
  const card = (n: number, ok: number, box = 1) => ({ box, due: 0, last: 1, n, ok });
  const p = mcqProgress(qs, () => 2, { a1: card(4, 1), a2: card(2, 1), b1: card(5, 5, 4), b2: card(3, 3, 3), x: card(9, 0) });
  const A = p.categories.find((r) => r.category === "A")!;
  assert.deepEqual([A.total, A.seen, A.n, A.ok], [2, 2, 6, 2], "out-of-scope questions are left out");
  assert.equal(p.overall.mastered, 2);
  assert.equal(accuracy(p.los.get(2)!), 10 / 14);
  const w = weakest(p.categories);
  assert.deepEqual(w.map((r) => [r.category, r.reason]), [["A", "accuracy"], ["C", "coverage"]], "weak accuracy first, then untouched topics; strong B left out");
  const legacy = mcqProgress(qs, () => 2, { a1: { box: 2, due: 0, last: 1 } });
  assert.equal(legacy.overall.seen, 1);
  assert.equal(accuracy(legacy.overall), null, "cards from before counting add progress but no accuracy");
  const d = drillProgress([{ key: "m1", group: "fr" }, { key: "m2", group: "fr" }, { key: "m3", group: "it" }], { m1: { n: 2, ok: 1, last: 1, lastOk: true } });
  assert.deepEqual([d.groups.get("fr")!.seen, d.overall.total, d.overall.n], [1, 3, 2]);
}
console.log("progress ok");
