import QuizTabs from "@/components/quiz/QuizTabs";
import { countryMaps } from "@/components/map/country-maps";
import { allRegions } from "@/lib/data-loader";

export const metadata = { title: "연습 문제 - 와인 러너" };

// Place names for the map quiz, resolved here so the client bundle ships no region data.
const regionName = new Map(allRegions.map((r) => [r.id, r.nameKo]));
const names = Object.fromEntries(
  Object.values(countryMaps)
    .flatMap((m) => [...m.pins, ...m.insets.flatMap((i) => i.pins)])
    .map((p) => [p.id, p.nameKo ?? regionName.get(p.id) ?? p.id]),
);
const countries = Object.fromEntries(Object.keys(countryMaps).map((id) => [id, regionName.get(id) ?? id]));

export default function QuizPage() {
  return <QuizTabs names={names} countries={countries} />;
}
