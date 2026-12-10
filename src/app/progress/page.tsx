import PageHeader from "@/components/ui/PageHeader";
import ProgressDashboard from "@/components/progress/ProgressDashboard";
import { countryMaps } from "@/components/map/country-maps";
import { allRegions } from "@/lib/data-loader";
import { mapKey } from "@/lib/drills";

export const metadata = { title: "학습 현황 - 와인 러너" };

// Which country each map-quiz region belongs to, resolved here so the page ships no map data.
const pins = Object.entries(countryMaps).flatMap(([country, m]) =>
  [...m.pins, ...m.insets.flatMap((i) => i.pins)].map((p) => ({ key: mapKey(p.id), group: country })),
);
const regionName = new Map(allRegions.map((r) => [r.id, r.nameKo]));
const countries = Object.fromEntries(Object.keys(countryMaps).map((id) => [id, regionName.get(id) ?? id]));

export default function ProgressPage() {
  return (
    <div className="space-y-10">
      <PageHeader
        title="학습 현황"
        lead="복습, 연습 문제, 모의고사, 드릴, 테이스팅 기록을 모아 약한 곳을 찾습니다. 정답률은 이 기능이 생긴 뒤의 답부터 셉니다."
      />
      <ProgressDashboard pins={pins} countries={countries} />
    </div>
  );
}
