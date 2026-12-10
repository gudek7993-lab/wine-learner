/**
 * The WSET Level 3 SAT as a form. Scales are ordered low → high so a note can be compared
 * with a reference one step at a time. Terms match the answer sheet wording on /tasting.
 */
export type WineColour = "white" | "rose" | "red";
export type WineStyle = "still" | "sparkling" | "fortified";

export type FieldId =
  | "clarity"
  | "appIntensity"
  | "colour"
  | "condition"
  | "noseIntensity"
  | "development"
  | "sweetness"
  | "acidity"
  | "tannin"
  | "alcohol"
  | "body"
  | "mousse"
  | "flavourIntensity"
  | "finish"
  | "quality"
  | "readiness";

export type Section = "appearance" | "nose" | "palate" | "conclusions";

export interface SatField {
  id: FieldId;
  section: Section;
  label: string;
  /** Ordered low → high. For colour, depends on the wine colour. */
  options: string[] | Record<WineColour, string[]>;
  /** Scales can be compared one step at a time; the rest only match or don't. */
  scale: boolean;
  /** Shown only for these wines. */
  only?: { colour?: WineColour[]; style?: WineStyle[] };
  hint?: string;
}

const FIVE = ["낮음", "중간(-)", "중간", "중간(+)", "높음"];
const INTENSITY = ["약함", "중간(-)", "중간", "중간(+)", "뚜렷함"];

export const SAT_FIELDS: SatField[] = [
  { id: "clarity", section: "appearance", label: "투명도", options: ["맑음", "탁함"], scale: false, hint: "시험 와인은 거의 항상 맑음입니다." },
  { id: "appIntensity", section: "appearance", label: "색의 강도", options: ["옅음", "중간", "진함"], scale: true },
  {
    id: "colour",
    section: "appearance",
    label: "색상",
    options: {
      white: ["레몬 그린", "레몬", "골드", "앰버", "브라운"],
      rose: ["핑크", "살몬", "오렌지"],
      red: ["퍼플", "루비", "가넷", "토니", "브라운"],
    },
    scale: true,
  },
  { id: "condition", section: "nose", label: "상태", options: ["깨끗함", "결함"], scale: false },
  { id: "noseIntensity", section: "nose", label: "향의 강도", options: INTENSITY, scale: true },
  { id: "development", section: "nose", label: "발달 정도", options: ["어림", "발달 중", "완전히 발달", "지남"], scale: true },
  { id: "sweetness", section: "palate", label: "당도", options: ["드라이", "오프 드라이", "미디엄 드라이", "미디엄 스위트", "스위트", "루셔스"], scale: true },
  { id: "acidity", section: "palate", label: "산도", options: FIVE, scale: true },
  { id: "tannin", section: "palate", label: "타닌", options: FIVE, scale: true, only: { colour: ["red"] } },
  {
    id: "alcohol",
    section: "palate",
    label: "알코올",
    options: ["낮음", "중간", "높음"],
    scale: true,
    hint: "스틸·스파클링: 낮음 11% 미만, 중간 11~13.9%, 높음 14% 이상. 강화: 낮음 15~16.4%, 중간 16.5~18.4%, 높음 18.5% 이상.",
  },
  { id: "body", section: "palate", label: "바디", options: ["라이트", "중간(-)", "중간", "중간(+)", "풀"], scale: true },
  { id: "mousse", section: "palate", label: "무스", options: ["섬세함", "크리미", "거침"], scale: true, only: { style: ["sparkling"] } },
  { id: "flavourIntensity", section: "palate", label: "풍미 강도", options: INTENSITY, scale: true },
  { id: "finish", section: "palate", label: "피니시", options: ["짧음", "중간(-)", "중간", "중간(+)", "긺"], scale: true },
  { id: "quality", section: "conclusions", label: "품질 수준", options: ["결함", "낮음", "허용", "좋음", "매우 좋음", "뛰어남"], scale: true },
  {
    id: "readiness",
    section: "conclusions",
    label: "음용 적기",
    options: ["너무 어림", "지금 마실 수 있고 숙성 잠재력 있음", "지금 마실 것, 숙성 부적합", "너무 늙음"],
    scale: true,
  },
];

export const SECTION_TITLES: Record<Section, string> = {
  appearance: "외관",
  nose: "향",
  palate: "맛",
  conclusions: "결론",
};

export type AromaKind = "primary" | "secondary" | "tertiary";

export interface AromaCluster {
  id: string;
  kind: AromaKind;
  label: string;
  examples: string;
}

/** WSET L3 aroma and flavour lexicon, grouped the way the answer sheet asks for it. */
export const AROMA_CLUSTERS: AromaCluster[] = [
  { id: "floral", kind: "primary", label: "꽃", examples: "아카시아, 장미, 제비꽃" },
  { id: "green-fruit", kind: "primary", label: "그린 과일", examples: "사과, 배, 구스베리" },
  { id: "citrus", kind: "primary", label: "시트러스", examples: "레몬, 라임, 자몽" },
  { id: "stone-fruit", kind: "primary", label: "핵과", examples: "복숭아, 살구" },
  { id: "tropical", kind: "primary", label: "열대 과일", examples: "파인애플, 망고, 패션프루트" },
  { id: "red-fruit", kind: "primary", label: "붉은 과일", examples: "딸기, 라즈베리, 체리" },
  { id: "black-fruit", kind: "primary", label: "검은 과일", examples: "블랙커런트, 블랙베리, 블랙체리" },
  { id: "dried-fruit", kind: "primary", label: "말린·조린 과일", examples: "건포도, 잼, 조린 체리" },
  { id: "herbaceous", kind: "primary", label: "풀·채소", examples: "풀, 피망, 아스파라거스" },
  { id: "herbal", kind: "primary", label: "허브", examples: "유칼립투스, 민트, 펜넬" },
  { id: "pungent-spice", kind: "primary", label: "매운 향신료", examples: "흑후추, 감초" },
  { id: "other-primary", kind: "primary", label: "기타", examples: "젖은 돌, 바나나(탄산 침용)" },
  { id: "yeast", kind: "secondary", label: "효모·자가분해", examples: "빵, 비스킷, 브리오슈" },
  { id: "mlf", kind: "secondary", label: "젖산 발효", examples: "버터, 크림" },
  { id: "oak", kind: "secondary", label: "오크", examples: "바닐라, 토스트, 삼나무, 정향, 코코넛" },
  { id: "oxidative", kind: "tertiary", label: "산화 숙성", examples: "아몬드, 헤이즐넛, 캐러멜, 토피" },
  { id: "fruit-development", kind: "tertiary", label: "과일 숙성", examples: "말린 살구, 마멀레이드, 무화과, 자두" },
  { id: "bottle-age", kind: "tertiary", label: "병 숙성", examples: "꿀, 석유, 가죽, 흙, 버섯, 숲 바닥" },
];

export const AROMA_KIND_LABEL: Record<AromaKind, string> = { primary: "1차", secondary: "2차", tertiary: "3차" };

export const COLOUR_LABEL: Record<WineColour, string> = { white: "화이트", rose: "로제", red: "레드" };
export const STYLE_LABEL: Record<WineStyle, string> = { still: "스틸", sparkling: "스파클링", fortified: "강화" };
