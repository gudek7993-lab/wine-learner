import PageHeader from "@/components/ui/PageHeader";
import TastingTrainer from "@/components/tasting/TastingTrainer";

export const metadata = { title: "테이스팅 노트 연습 - 와인 러너" };

export default function TastingPracticePage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="테이스팅 노트 연습"
        crumbs={[{ label: "SAT 테이스팅", href: "/tasting" }, { label: "노트 연습" }]}
        lead="시험의 테이스팅은 와인 두 종류를 블라인드로 맛보고 SAT 답안지를 씁니다. 실제 와인을 마시며 같은 형식으로 연습하세요."
      />
      <TastingTrainer />
    </div>
  );
}
