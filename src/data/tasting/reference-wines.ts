import type { FieldId, WineColour, WineStyle } from "./sat-spec";

/**
 * Typical SAT profiles of classic, easy-to-buy examples of the styles WSET L3 tastings use.
 * A list means any of those values is typical for the style (producers and vintages vary).
 * These are textbook profiles for practice, not the note for one particular bottle.
 */
export interface ReferenceWine {
  id: string;
  name: string;
  what: string; // what to buy
  colour: WineColour;
  style: WineStyle;
  v: Partial<Record<FieldId, string | string[]>>;
  /** Aroma clusters a marker would expect (ids from AROMA_CLUSTERS). */
  aromas: string[];
  descriptors: string;
  tip: string;
}

export const REFERENCE_WINES: ReferenceWine[] = [
  {
    id: "marlborough-sb",
    name: "말버러 소비뇽 블랑",
    what: "뉴질랜드 말버러, 최근 2년 빈티지",
    colour: "white",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: "옅음", colour: ["레몬 그린", "레몬"], condition: "깨끗함",
      noseIntensity: "뚜렷함", development: "어림", sweetness: "드라이", acidity: "높음",
      alcohol: "중간", body: ["중간(-)", "중간"], flavourIntensity: "뚜렷함", finish: ["중간(+)", "중간"],
      quality: ["좋음", "매우 좋음"], readiness: "지금 마실 것, 숙성 부적합",
    },
    aromas: ["green-fruit", "citrus", "tropical", "herbaceous"],
    descriptors: "구스베리, 라임, 패션프루트, 풀, 피망",
    tip: "강한 1차 아로마와 높은 산도가 핵심입니다. 오크와 숙성 향이 없으니 발달 정도는 '어림'.",
  },
  {
    id: "chablis",
    name: "샤블리",
    what: "샤블리 AOC(프리미에 크뤼 아님), 오크 없는 샤르도네",
    colour: "white",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: "옅음", colour: ["레몬", "레몬 그린"], condition: "깨끗함",
      noseIntensity: ["중간(-)", "중간"], development: "어림", sweetness: "드라이", acidity: "높음",
      alcohol: "중간", body: ["중간(-)", "중간"], flavourIntensity: ["중간", "중간(-)"], finish: ["중간", "중간(+)"],
      quality: ["좋음", "허용"], readiness: "지금 마실 것, 숙성 부적합",
    },
    aromas: ["green-fruit", "citrus", "other-primary"],
    descriptors: "청사과, 레몬, 젖은 돌",
    tip: "향이 절제된 와인입니다. 강도를 과장하지 말고, 높은 산도와 가벼운 바디로 서늘한 기후를 읽으세요.",
  },
  {
    id: "mosel-kabinett",
    name: "모젤 리슬링 카비네트",
    what: "독일 모젤, 리슬링 카비네트(트로켄 아님)",
    colour: "white",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: "옅음", colour: ["레몬 그린", "레몬"], condition: "깨끗함",
      noseIntensity: ["중간(+)", "중간"], development: "어림", sweetness: ["미디엄 드라이", "오프 드라이", "미디엄 스위트"], acidity: "높음",
      alcohol: "낮음", body: ["라이트", "중간(-)"], flavourIntensity: ["중간(+)", "중간"], finish: ["중간(+)", "중간"],
      quality: ["매우 좋음", "좋음"], readiness: "지금 마실 수 있고 숙성 잠재력 있음",
    },
    aromas: ["floral", "green-fruit", "citrus", "stone-fruit"],
    descriptors: "사과, 라임, 복숭아, 꽃",
    tip: "알코올이 낮은(8~9%) 와인입니다. 높은 산도가 단맛과 균형을 이루는 점을 품질 근거로 쓰세요.",
  },
  {
    id: "oaked-chardonnay",
    name: "오크 숙성 신대륙 샤르도네",
    what: "캘리포니아 또는 호주의 오크 숙성 샤르도네",
    colour: "white",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: "중간", colour: ["레몬", "골드"], condition: "깨끗함",
      noseIntensity: ["중간(+)", "뚜렷함"], development: ["어림", "발달 중"], sweetness: "드라이", acidity: ["중간", "중간(+)"],
      alcohol: ["높음", "중간"], body: ["풀", "중간(+)"], flavourIntensity: ["중간(+)", "뚜렷함"], finish: ["중간(+)", "긺"],
      quality: ["매우 좋음", "좋음"], readiness: "지금 마실 수 있고 숙성 잠재력 있음",
    },
    aromas: ["stone-fruit", "tropical", "mlf", "oak"],
    descriptors: "복숭아, 파인애플, 버터, 바닐라, 토스트",
    tip: "2차 아로마(젖산 발효의 버터, 오크의 바닐라·토스트)를 빠뜨리지 마세요. 복합성 근거가 됩니다.",
  },
  {
    id: "provence-rose",
    name: "프로방스 로제",
    what: "프랑스 프로방스 로제, 최근 빈티지",
    colour: "rose",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: "옅음", colour: ["살몬", "핑크"], condition: "깨끗함",
      noseIntensity: ["중간(-)", "중간"], development: "어림", sweetness: "드라이", acidity: ["중간(+)", "중간"],
      alcohol: "중간", body: ["중간(-)", "라이트"], flavourIntensity: ["중간(-)", "중간"], finish: ["중간(-)", "중간"],
      quality: ["좋음", "허용"], readiness: "지금 마실 것, 숙성 부적합",
    },
    aromas: ["red-fruit", "citrus"],
    descriptors: "딸기, 라즈베리, 자몽",
    tip: "섬세한 와인입니다. 신선함(산도)과 1차 과일을 근거로 '지금 마실 것'을 설명하세요.",
  },
  {
    id: "beaujolais",
    name: "보졸레",
    what: "보졸레 또는 보졸레 빌라주(가메)",
    colour: "red",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: ["옅음", "중간"], colour: ["퍼플", "루비"], condition: "깨끗함",
      noseIntensity: ["중간", "중간(+)"], development: "어림", sweetness: "드라이", acidity: ["중간(+)", "높음"],
      tannin: ["낮음", "중간(-)"], alcohol: "중간", body: ["라이트", "중간(-)"], flavourIntensity: ["중간", "중간(-)"],
      finish: ["중간(-)", "중간"], quality: ["좋음", "허용"], readiness: "지금 마실 것, 숙성 부적합",
    },
    aromas: ["red-fruit", "other-primary"],
    descriptors: "체리, 라즈베리, 바나나(탄산 침용)",
    tip: "낮은 타닌과 붉은 과일, 탄산 침용의 바나나 향이 특징입니다. 숙성 잠재력이 낮은 이유로 낮은 타닌을 쓰세요.",
  },
  {
    id: "burgundy-pinot",
    name: "부르고뉴 피노 누아",
    what: "부르고뉴 루주 또는 마을 단위(빌라주) 피노 누아",
    colour: "red",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: "옅음", colour: ["루비", "가넷"], condition: "깨끗함",
      noseIntensity: ["중간", "중간(+)"], development: ["어림", "발달 중"], sweetness: "드라이", acidity: ["높음", "중간(+)"],
      tannin: ["중간(-)", "중간"], alcohol: "중간", body: ["중간", "중간(-)"], flavourIntensity: ["중간", "중간(+)"],
      finish: ["중간(+)", "중간"], quality: ["좋음", "매우 좋음"], readiness: "지금 마실 수 있고 숙성 잠재력 있음",
    },
    aromas: ["red-fruit", "oak", "bottle-age"],
    descriptors: "체리, 라즈베리, 딸기, 은은한 오크, 버섯·흙(발달 중일 때)",
    tip: "색은 옅어도 산도가 높습니다. 색의 강도로 타닌과 바디를 짐작하지 마세요.",
  },
  {
    id: "chianti-classico",
    name: "키안티 클라시코",
    what: "이탈리아 키안티 클라시코(산지오베제)",
    colour: "red",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: "중간", colour: ["루비", "가넷"], condition: "깨끗함",
      noseIntensity: ["중간", "중간(+)"], development: ["어림", "발달 중"], sweetness: "드라이", acidity: "높음",
      tannin: ["중간(+)", "높음"], alcohol: "중간", body: ["중간", "중간(+)"], flavourIntensity: ["중간(+)", "중간"],
      finish: ["중간(+)", "중간"], quality: ["좋음", "매우 좋음"], readiness: "지금 마실 수 있고 숙성 잠재력 있음",
    },
    aromas: ["red-fruit", "herbal", "oak"],
    descriptors: "붉은 체리, 자두, 말린 허브, 토마토 잎",
    tip: "높은 산도와 높은 타닌이 함께 있는 구조가 숙성 잠재력의 근거입니다.",
  },
  {
    id: "medoc-cab",
    name: "메독 카베르네 블렌드",
    what: "보르도 좌안(오메독, 마고, 생쥘리앵 등) 레드, 5~10년 이내 빈티지",
    colour: "red",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: "진함", colour: ["루비", "가넷"], condition: "깨끗함",
      noseIntensity: ["중간(+)", "중간"], development: ["어림", "발달 중"], sweetness: "드라이", acidity: ["중간(+)", "높음"],
      tannin: ["높음", "중간(+)"], alcohol: "중간", body: ["풀", "중간(+)"], flavourIntensity: ["중간(+)", "뚜렷함"],
      finish: ["긺", "중간(+)"], quality: ["매우 좋음", "좋음"], readiness: "지금 마실 수 있고 숙성 잠재력 있음",
    },
    aromas: ["black-fruit", "herbaceous", "oak"],
    descriptors: "블랙커런트, 블랙체리, 피망, 삼나무, 바닐라",
    tip: "높은 타닌·산도와 긴 피니시는 숙성 잠재력의 근거입니다. 오크(삼나무, 바닐라)를 꼭 쓰세요.",
  },
  {
    id: "barossa-shiraz",
    name: "바로사 쉬라즈",
    what: "호주 바로사 밸리 쉬라즈",
    colour: "red",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: "진함", colour: ["루비", "퍼플"], condition: "깨끗함",
      noseIntensity: ["뚜렷함", "중간(+)"], development: ["어림", "발달 중"], sweetness: "드라이", acidity: ["중간", "중간(-)"],
      tannin: ["중간(+)", "높음"], alcohol: "높음", body: "풀", flavourIntensity: ["뚜렷함", "중간(+)"],
      finish: ["긺", "중간(+)"], quality: ["매우 좋음", "좋음"], readiness: "지금 마실 수 있고 숙성 잠재력 있음",
    },
    aromas: ["black-fruit", "dried-fruit", "pungent-spice", "oak"],
    descriptors: "블랙베리, 자두, 감초, 초콜릿, 바닐라, 코코넛(미국 오크)",
    tip: "더운 기후: 잘 익은 검은 과일, 높은 알코올, 풀 바디. 산도가 상대적으로 낮다는 점을 놓치지 마세요.",
  },
  {
    id: "mendoza-malbec",
    name: "멘도사 말벡",
    what: "아르헨티나 멘도사 말벡",
    colour: "red",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: "진함", colour: ["퍼플", "루비"], condition: "깨끗함",
      noseIntensity: ["중간(+)", "중간"], development: "어림", sweetness: "드라이", acidity: ["중간", "중간(+)"],
      tannin: ["중간(+)", "중간"], alcohol: ["높음", "중간"], body: ["풀", "중간(+)"], flavourIntensity: ["중간(+)", "중간"],
      finish: ["중간(+)", "중간"], quality: ["좋음", "매우 좋음"], readiness: ["지금 마실 수 있고 숙성 잠재력 있음", "지금 마실 것, 숙성 부적합"],
    },
    aromas: ["black-fruit", "floral", "oak"],
    descriptors: "블랙베리, 자두, 제비꽃, 바닐라",
    tip: "진한 퍼플 색과 제비꽃 향이 단서입니다. 고지대라 잘 익었지만 산도가 유지됩니다.",
  },
  {
    id: "rioja-reserva",
    name: "리오하 레세르바",
    what: "스페인 리오하 레세르바(템프라니요)",
    colour: "red",
    style: "still",
    v: {
      clarity: "맑음", appIntensity: "중간", colour: ["가넷", "루비"], condition: "깨끗함",
      noseIntensity: ["중간(+)", "중간"], development: "발달 중", sweetness: "드라이", acidity: ["중간(+)", "중간"],
      tannin: ["중간", "중간(+)"], alcohol: ["중간", "높음"], body: ["중간(+)", "중간"], flavourIntensity: ["중간(+)", "중간"],
      finish: ["중간(+)", "긺"], quality: ["매우 좋음", "좋음"], readiness: ["지금 마실 수 있고 숙성 잠재력 있음", "지금 마실 것, 숙성 부적합"],
    },
    aromas: ["red-fruit", "dried-fruit", "oak", "bottle-age"],
    descriptors: "딸기, 말린 체리, 바닐라, 코코넛, 가죽",
    tip: "가넷 색과 3차 아로마(가죽)로 '발달 중'을 근거 있게 쓰세요. 미국 오크의 바닐라·코코넛이 단서입니다.",
  },
  {
    id: "champagne-nv",
    name: "샹파뉴 NV 브뤼",
    what: "샹파뉴 논빈티지 브뤼",
    colour: "white",
    style: "sparkling",
    v: {
      clarity: "맑음", appIntensity: "옅음", colour: ["레몬", "레몬 그린"], condition: "깨끗함",
      noseIntensity: ["중간", "중간(+)"], development: ["어림", "발달 중"], sweetness: "드라이", acidity: "높음",
      alcohol: "중간", body: ["중간(-)", "중간"], mousse: ["크리미", "섬세함"], flavourIntensity: ["중간", "중간(+)"],
      finish: ["중간(+)", "중간"], quality: ["매우 좋음", "좋음"], readiness: "지금 마실 것, 숙성 부적합",
    },
    aromas: ["green-fruit", "citrus", "yeast"],
    descriptors: "청사과, 레몬, 브리오슈, 비스킷",
    tip: "효모 자가분해 향(브리오슈, 비스킷)이 전통 방식의 증거입니다. 무스를 반드시 쓰세요.",
  },
  {
    id: "prosecco",
    name: "프로세코",
    what: "이탈리아 프로세코 DOC 브뤼 또는 엑스트라 드라이",
    colour: "white",
    style: "sparkling",
    v: {
      clarity: "맑음", appIntensity: "옅음", colour: ["레몬", "레몬 그린"], condition: "깨끗함",
      noseIntensity: ["중간", "중간(-)"], development: "어림", sweetness: ["드라이", "오프 드라이"], acidity: ["중간", "중간(+)"],
      alcohol: "중간", body: ["라이트", "중간(-)"], mousse: ["거침", "크리미"], flavourIntensity: ["중간", "중간(-)"],
      finish: ["중간(-)", "짧음"], quality: ["허용", "좋음"], readiness: "지금 마실 것, 숙성 부적합",
    },
    aromas: ["green-fruit", "floral"],
    descriptors: "배, 청사과, 흰 꽃",
    tip: "탱크 방식이라 효모 향이 없고 1차 과일과 꽃 향이 중심입니다. 샹파뉴와 비교해 보세요.",
  },
  {
    id: "tawny-port",
    name: "10년 토니 포트",
    what: "포르투갈 10년 토니 포트",
    colour: "red",
    style: "fortified",
    v: {
      clarity: "맑음", appIntensity: "중간", colour: ["토니", "가넷"], condition: "깨끗함",
      noseIntensity: ["중간(+)", "뚜렷함"], development: ["완전히 발달", "발달 중"], sweetness: ["스위트", "미디엄 스위트"], acidity: ["중간", "중간(+)"],
      tannin: ["중간(-)", "낮음"], alcohol: ["높음", "중간"], body: ["풀", "중간(+)"], flavourIntensity: ["중간(+)", "뚜렷함"],
      finish: ["긺", "중간(+)"], quality: ["매우 좋음", "좋음"], readiness: "지금 마실 것, 숙성 부적합",
    },
    aromas: ["dried-fruit", "oxidative", "fruit-development"],
    descriptors: "건포도, 무화과, 헤이즐넛, 캐러멜, 토피",
    tip: "작은 오크통에서 오래 산화 숙성해 색이 토니로 변했습니다. 병에서 더 나아지지 않으니 '지금 마실 것'.",
  },
  {
    id: "fino-sherry",
    name: "피노 셰리",
    what: "스페인 피노 셰리(개봉 직후, 차갑게)",
    colour: "white",
    style: "fortified",
    v: {
      clarity: "맑음", appIntensity: "옅음", colour: "레몬", condition: "깨끗함",
      noseIntensity: ["중간(+)", "중간"], development: ["발달 중", "완전히 발달"], sweetness: "드라이", acidity: ["중간", "중간(+)"],
      alcohol: ["낮음", "중간"], body: ["중간(-)", "중간"], flavourIntensity: ["중간(+)", "중간"],
      finish: ["중간(+)", "중간"], quality: ["좋음", "매우 좋음"], readiness: "지금 마실 것, 숙성 부적합",
    },
    aromas: ["yeast", "oxidative"],
    descriptors: "빵 반죽, 아몬드, 사과 껍질, 짠맛",
    tip: "플로르 아래 생물학적 숙성: 옅은 색, 빵·아몬드 향. 강화 와인 기준으로 알코올 15%는 '낮음'입니다.",
  },
];

export const getReference = (id?: string) => REFERENCE_WINES.find((w) => w.id === id);
