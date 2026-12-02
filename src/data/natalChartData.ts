export type ElementKey = "fire" | "earth" | "air" | "water";

export type ZodiacId =
  | "aries"
  | "taurus"
  | "gemini"
  | "cancer"
  | "leo"
  | "virgo"
  | "libra"
  | "scorpio"
  | "sagittarius"
  | "capricorn"
  | "aquarius"
  | "pisces";

export type PlanetId =
  | "sun"
  | "moon"
  | "mercury"
  | "venus"
  | "mars"
  | "jupiter"
  | "saturn"
  | "uranus"
  | "neptune"
  | "pluto";

export type AxisId = "ASC" | "DSC" | "MC" | "IC";

export type AspectType =
  | "conjunction"
  | "sextile"
  | "square"
  | "trine"
  | "opposition";

export interface StageDefinition {
  step: number;
  code: string;
  titleZh: string;
  titleEn: string;
  durationMs: number;
  summary: string;
  conceptNote: string;
  visualCue: string;
}

export interface ZodiacSign {
  id: ZodiacId;
  index: number;
  startLongitude: number;
  nameZh: string;
  nameEn: string;
  element: ElementKey;
  elementZh: string;
  modalityZh: string;
  rulerZh: string;
  keywords: string;
}

export interface HouseCusp {
  number: number;
  roman: string;
  cuspLongitude: number;
  spanDegrees: number;
  typeZh: "角宫" | "续宫" | "果宫";
  themeZh: string;
  detailZh: string;
}

export interface PlanetPosition {
  id: PlanetId;
  nameZh: string;
  nameEn: string;
  longitude: number;
  categoryZh: "个人行星" | "社会行星" | "时代行星";
  roleZh: string;
  detailZh: string;
}

export interface CardinalAxis {
  id: AxisId;
  longitude: number;
  nameZh: string;
  nameEn: string;
  pairedWith: AxisId;
  axisGroupZh: string;
  detailZh: string;
}

export interface AspectConnection {
  id: string;
  from: PlanetId;
  to: PlanetId;
  type: AspectType;
  exactAngle: number;
  actualAngle: number;
  orb: number;
  harmony: "harmonious" | "challenging" | "neutral";
  labelZh: string;
  symbol: string;
  meaningZh: string;
}

export type SelectedChartElement =
  | { kind: "zodiac"; data: ZodiacSign }
  | { kind: "house"; data: HouseCusp }
  | { kind: "planet"; data: PlanetPosition }
  | { kind: "axis"; data: CardinalAxis }
  | { kind: "aspect"; data: AspectConnection };

export const DEFAULT_VIDEO_PROMPT =
  "A top-down 2D educational motion graphics animation of an astrological natal chart wheel on a deep midnight blue background. Starting from a blank glowing golden circle, concentric rings assemble step by step: first a 360-degree outer ruler, followed by twelve 30-degree zodiac sign segments, then twelve unequal house sectors lighting up sequentially. Planetary glyphs drop onto their ecliptic positions, four cardinal axis lines labeled ASC, DSC, MC, and IC snap into place, and glowing geometric aspect lines connect the planets across the center. Clean minimalist vector aesthetic, smooth sequential transitions, 4k resolution.";

export const CHART_STAGES: StageDefinition[] = [
  {
    step: 1,
    code: "01",
    titleZh: "空白圆盘",
    titleEn: "Blank Celestial Disc",
    durationMs: 2400,
    summary: "以地球为观测中心建立天球投影平面，定义整张星盘的几何基准。",
    conceptNote:
      "本命星盘（Natal Chart）本质上是出生瞬间，从地球视角向黄道平面投影所得的 360° 天球截面图。",
    visualCue: "金色主基准圆环缓缓闭合，形成星盘宇宙坐标系。",
  },
  {
    step: 2,
    code: "02",
    titleZh: "360° 黄道刻度",
    titleEn: "360° Ecliptic Ruler",
    durationMs: 2600,
    summary: "外环刻画精确的 1° / 5° / 10° / 30° 黄道经度标尺，标定太阳周年视运动轨道。",
    conceptNote:
      "回归黄道以春分点为 0° 起点，沿逆时针方向将完整圆周精确均分为 360 度，用于定位每一颗天体的经度坐标。",
    visualCue: "外圈刻度线呈放射状展开，精确标示每 30° 主分界。",
  },
  {
    step: 3,
    code: "03",
    titleZh: "十二星座符号",
    titleEn: "Twelve Zodiac Signs",
    durationMs: 2800,
    summary: "将 360° 黄道等分为 12 个 30° 扇区，依次排布白羊至双鱼十二星座符号。",
    conceptNote:
      "十二星座是等距的能量滤镜（各占 30°），按火、土、风、水四元素循环排列，回答行星能量“以何种风格表达”。",
    visualCue: "十二星座等分环带与极简矢量星徽沿逆时针方向点亮。",
  },
  {
    step: 4,
    code: "04",
    titleZh: "十二宫位扇区",
    titleEn: "Twelve Unequal House Sectors",
    durationMs: 3200,
    summary: "依据出生经纬度采用普拉西德制划分十二个不等宽宫位扇区（I–XII）。",
    conceptNote:
      "宫位由地球自转与出生地纬度决定，因此在常见分宫制中呈现不等宽扇区，回答行星能量“落在生命的哪个生活领域”。",
    visualCue: "第一宫至第十二宫的不等宽扇区按逆时针顺序依次点亮。",
  },
  {
    step: 5,
    code: "05",
    titleZh: "星体落入",
    titleEn: "Planetary Placements",
    durationMs: 3000,
    summary: "太阳、月亮及八大行星依精确黄道经度落入对应星座与宫位轨道。",
    conceptNote:
      "行星是星盘中的核心行为主体（Who / What）：太阳代表核心意志，月亮代表情绪本能，外行星则映射世代潜流。",
    visualCue: "十颗主要星体符号从外轨垂直落定至精确经度刻度并标示度数。",
  },
  {
    step: 6,
    code: "06",
    titleZh: "四轴（ASC / DSC / MC / IC）出现",
    titleEn: "Four Cardinal Axes",
    durationMs: 2800,
    summary: "地平轴（ASC–DSC）与子午轴（MC–IC）精准嵌入，锁定星盘的时空骨架。",
    conceptNote:
      "上升点（ASC）锁定左侧水平线，与下降点（DSC）构成人际地平轴；天顶（MC）与天底（IC）构成事业与根基的子午轴。",
    visualCue: "四轴指针线利落定格，标注 ASC、DSC、MC 与 IC 锚点。",
  },
  {
    step: 7,
    code: "07",
    titleZh: "内部相位连线",
    titleEn: "Geometric Aspect Web",
    durationMs: 3400,
    summary: "中心区域绘出星体间的几何夹角连线，揭示能量之间的协作与张力。",
    conceptNote:
      "主要托勒密相位包括 60° 六分、120° 三分（和谐流动）与 90° 四分、180° 对分（催化张力），构成星盘内部动力学网络。",
    visualCue: "和谐金蓝弧线与张力琥珀红线在盘心交织成完整几何相位网。",
  },
];

// Ascendant at 14° Libra (194°), MC at 18° Cancer (108°) — authentic mid-latitude Placidus geometry
export const ASC_LONGITUDE = 194;
export const DSC_LONGITUDE = 14;
export const MC_LONGITUDE = 108;
export const IC_LONGITUDE = 288;

export const ZODIAC_SIGNS: ZodiacSign[] = [
  {
    id: "aries",
    index: 0,
    startLongitude: 0,
    nameZh: "白羊座",
    nameEn: "Aries",
    element: "fire",
    elementZh: "火象",
    modalityZh: "开创",
    rulerZh: "火星",
    keywords: "开创力、直觉行动、先驱意识",
  },
  {
    id: "taurus",
    index: 1,
    startLongitude: 30,
    nameZh: "金牛座",
    nameEn: "Taurus",
    element: "earth",
    elementZh: "土象",
    modalityZh: "固定",
    rulerZh: "金星",
    keywords: "稳固建构、感官美学、持续积累",
  },
  {
    id: "gemini",
    index: 2,
    startLongitude: 60,
    nameZh: "双子座",
    nameEn: "Gemini",
    element: "air",
    elementZh: "风象",
    modalityZh: "变动",
    rulerZh: "水星",
    keywords: "信息连接、多元思维、语言表达",
  },
  {
    id: "cancer",
    index: 3,
    startLongitude: 90,
    nameZh: "巨蟹座",
    nameEn: "Cancer",
    element: "water",
    elementZh: "水象",
    modalityZh: "开创",
    rulerZh: "月亮",
    keywords: "情感滋养、归属根基、直觉守护",
  },
  {
    id: "leo",
    index: 4,
    startLongitude: 120,
    nameZh: "狮子座",
    nameEn: "Leo",
    element: "fire",
    elementZh: "火象",
    modalityZh: "固定",
    rulerZh: "太阳",
    keywords: "自我创造、舞台辐射、赤诚意志",
  },
  {
    id: "virgo",
    index: 5,
    startLongitude: 150,
    nameZh: "处女座",
    nameEn: "Virgo",
    element: "earth",
    elementZh: "土象",
    modalityZh: "变动",
    rulerZh: "水星",
    keywords: "精密分析、秩序雕琢、务实服务",
  },
  {
    id: "libra",
    index: 6,
    startLongitude: 180,
    nameZh: "天秤座",
    nameEn: "Libra",
    element: "air",
    elementZh: "风象",
    modalityZh: "开创",
    rulerZh: "金星",
    keywords: "关系平衡、审美协奏、公正视角",
  },
  {
    id: "scorpio",
    index: 7,
    startLongitude: 210,
    nameZh: "天蝎座",
    nameEn: "Scorpio",
    element: "water",
    elementZh: "水象",
    modalityZh: "固定",
    rulerZh: "冥王星",
    keywords: "深度洞察、蜕变重生、专注意志",
  },
  {
    id: "sagittarius",
    index: 8,
    startLongitude: 240,
    nameZh: "射手座",
    nameEn: "Sagittarius",
    element: "fire",
    elementZh: "火象",
    modalityZh: "变动",
    rulerZh: "木星",
    keywords: "远景探索、哲学视野、信念拓展",
  },
  {
    id: "capricorn",
    index: 9,
    startLongitude: 270,
    nameZh: "摩羯座",
    nameEn: "Capricorn",
    element: "earth",
    elementZh: "土象",
    modalityZh: "开创",
    rulerZh: "土星",
    keywords: "结构担当、长期目标、现实成就",
  },
  {
    id: "aquarius",
    index: 10,
    startLongitude: 300,
    nameZh: "水瓶座",
    nameEn: "Aquarius",
    element: "air",
    elementZh: "风象",
    modalityZh: "固定",
    rulerZh: "天王星",
    keywords: "前瞻革新、系统思维、独立社群",
  },
  {
    id: "pisces",
    index: 11,
    startLongitude: 330,
    nameZh: "双鱼座",
    nameEn: "Pisces",
    element: "water",
    elementZh: "水象",
    modalityZh: "变动",
    rulerZh: "海王星",
    keywords: "边界消融、艺术共情、灵性想象",
  },
];

export const HOUSE_CUSPS: HouseCusp[] = [
  {
    number: 1,
    roman: "I",
    cuspLongitude: 194,
    spanDegrees: 27,
    typeZh: "角宫",
    themeZh: "自我与外在人格",
    detailZh: "由上升点（ASC）开启，象征个体迎向世界的第一道窗口、气质与生命开端。",
  },
  {
    number: 2,
    roman: "II",
    cuspLongitude: 221,
    spanDegrees: 32,
    typeZh: "续宫",
    themeZh: "资源与价值感",
    detailZh: "关注个人拥有的物质资源、财务习惯、天赋资本与内在自我价值评估。",
  },
  {
    number: 3,
    roman: "III",
    cuspLongitude: 253,
    spanDegrees: 35,
    typeZh: "果宫",
    themeZh: "沟通与日常学习",
    detailZh: "掌管信息交换、语言逻辑、基础教育、短途出行与手足邻里互动。",
  },
  {
    number: 4,
    roman: "IV",
    cuspLongitude: 288,
    spanDegrees: 34,
    typeZh: "角宫",
    themeZh: "家庭与心理根基",
    detailZh: "由天底（IC）开启，代表原生家庭、私人领地、安全感来源与潜意识底色。",
  },
  {
    number: 5,
    roman: "V",
    cuspLongitude: 322,
    spanDegrees: 28,
    typeZh: "续宫",
    themeZh: "创造力与欢愉",
    detailZh: "聚焦艺术创作、浪漫恋爱、子女缘分、游戏精神与纯粹的自我表达。",
  },
  {
    number: 6,
    roman: "VI",
    cuspLongitude: 350,
    spanDegrees: 24,
    typeZh: "果宫",
    themeZh: "日常秩序与身心健康",
    detailZh: "反映工作流程、技能精进、作息规律、服务意识与身体机能调养。",
  },
  {
    number: 7,
    roman: "VII",
    cuspLongitude: 14,
    spanDegrees: 27,
    typeZh: "角宫",
    themeZh: "伴侣与一对一契约",
    detailZh: "由下降点（DSC）开启，指向亲密伴侣、合作搭档以及我们在他人身上投射的特质。",
  },
  {
    number: 8,
    roman: "VIII",
    cuspLongitude: 41,
    spanDegrees: 32,
    typeZh: "续宫",
    themeZh: "深度连结与转化",
    detailZh: "涉及共享资源、心理深层议题、危机穿越以及内在力量的重塑。",
  },
  {
    number: 9,
    roman: "IX",
    cuspLongitude: 73,
    spanDegrees: 35,
    typeZh: "果宫",
    themeZh: "远方视野与高等哲学",
    detailZh: "拓展至高等教育、异域文化、人生信念体系、出版传播与宏观真理探索。",
  },
  {
    number: 10,
    roman: "X",
    cuspLongitude: 108,
    spanDegrees: 34,
    typeZh: "角宫",
    themeZh: "事业天职与社会声望",
    detailZh: "由中天（MC）开启，象征公众角色、职业成就高峰、社会贡献与人生志向。",
  },
  {
    number: 11,
    roman: "XI",
    cuspLongitude: 142,
    spanDegrees: 28,
    typeZh: "续宫",
    themeZh: "社群同盟与未来愿景",
    detailZh: "代表志同道合的团体、社会网络、人道主义理想以及面向未来的共同愿景。",
  },
  {
    number: 12,
    roman: "XII",
    cuspLongitude: 170,
    spanDegrees: 24,
    typeZh: "果宫",
    themeZh: "潜意识与灵性沉淀",
    detailZh: "连接集体无意识、独处休整、梦境直觉与超越世俗边界的内在整合。",
  },
];

export const PLANETS: PlanetPosition[] = [
  {
    id: "sun",
    nameZh: "太阳",
    nameEn: "Sun",
    longitude: 134,
    categoryZh: "个人行星",
    roleZh: "核心自我与生命意志",
    detailZh: "落于狮子座 14°（第十宫），赋予鲜明的创造自信与在公共舞台发光的目标感。",
  },
  {
    id: "moon",
    nameZh: "月亮",
    nameEn: "Moon",
    longitude: 254,
    categoryZh: "个人行星",
    roleZh: "情绪本能与安全需求",
    detailZh: "落于射手座 14°（第三宫），情绪节奏开朗跃动，透过学习探索与思想交流获得滋养。",
  },
  {
    id: "mercury",
    nameZh: "水星",
    nameEn: "Mercury",
    longitude: 148,
    categoryZh: "个人行星",
    roleZh: "心智逻辑与沟通方式",
    detailZh: "落于狮子座 28°（第十一宫），表达富有感染力与宏观叙事感，善于在社群中凝聚共识。",
  },
  {
    id: "venus",
    nameZh: "金星",
    nameEn: "Venus",
    longitude: 96,
    categoryZh: "个人行星",
    roleZh: "审美偏好与情感吸引",
    detailZh: "落于巨蟹座 6°（第九宫），重视温润真诚的情感归属，喜爱富有故事感与文化温度的事物。",
  },
  {
    id: "mars",
    nameZh: "火星",
    nameEn: "Mars",
    longitude: 15,
    categoryZh: "个人行星",
    roleZh: "行动力与驱动能量",
    detailZh: "落于白羊座 15°（第七宫紧合 DSC），行动果敢直率，在合作与竞争关系中充满冲劲。",
  },
  {
    id: "jupiter",
    nameZh: "木星",
    nameEn: "Jupiter",
    longitude: 314,
    categoryZh: "社会行星",
    roleZh: "扩张机会与信念格局",
    detailZh: "落于水瓶座 14°（第四宫），以开放包容与前瞻视野拓展内在安全感与家庭文化格局。",
  },
  {
    id: "saturn",
    nameZh: "土星",
    nameEn: "Saturn",
    longitude: 44,
    categoryZh: "社会行星",
    roleZh: "结构秩序与现实淬炼",
    detailZh: "落于金牛座 14°（第八宫），强调耐心沉淀、稳健风控与穿越周期后的深层笃定。",
  },
  {
    id: "uranus",
    nameZh: "天王星",
    nameEn: "Uranus",
    longitude: 292,
    categoryZh: "时代行星",
    roleZh: "突破革新与独特频率",
    detailZh: "落于摩羯座 22°（第四宫），推动传统架构与家庭模式向更具独立性的现代秩序演进。",
  },
  {
    id: "neptune",
    nameZh: "海王星",
    nameEn: "Neptune",
    longitude: 356,
    categoryZh: "时代行星",
    roleZh: "直觉灵感与共情边界",
    detailZh: "落于双鱼座 26°（第六宫），为日常工作与艺术感知注入细腻想象力与疗愈氛围。",
  },
  {
    id: "pluto",
    nameZh: "冥王星",
    nameEn: "Pluto",
    longitude: 226,
    categoryZh: "时代行星",
    roleZh: "深层转化与核心力量",
    detailZh: "落于天蝎座 16°（第二宫），对内在价值与资源掌控抱有极深洞察力，擅长破旧立新。",
  },
];

export const CARDINAL_AXES: CardinalAxis[] = [
  {
    id: "ASC",
    longitude: ASC_LONGITUDE,
    nameZh: "上升点",
    nameEn: "Ascendant",
    pairedWith: "DSC",
    axisGroupZh: "地平轴（自我 ↔ 他人）",
    detailZh:
      "出生时刻东方地平线与黄道的交点，固定位于星盘正左侧（第一宫始点），象征外在人格面具与生命起点。",
  },
  {
    id: "DSC",
    longitude: DSC_LONGITUDE,
    nameZh: "下降点",
    nameEn: "Descendant",
    pairedWith: "ASC",
    axisGroupZh: "地平轴（自我 ↔ 他人）",
    detailZh:
      "西方地平线与黄道的交点，位于上升点正对面 180°（第七宫始点），指向亲密关系、合作契约与镜像特质。",
  },
  {
    id: "MC",
    longitude: MC_LONGITUDE,
    nameZh: "中天",
    nameEn: "Medium Coeli",
    pairedWith: "IC",
    axisGroupZh: "子午轴（社会天职 ↔ 家族根基）",
    detailZh:
      "出生地上子午圈与黄道的交点（第十宫始点），代表社会形象、公众志业与个体在世俗世界的最高可见度。",
  },
  {
    id: "IC",
    longitude: IC_LONGITUDE,
    nameZh: "天底",
    nameEn: "Imum Coeli",
    pairedWith: "MC",
    axisGroupZh: "子午轴（社会天职 ↔ 家族根基）",
    detailZh:
      "下子午圈与黄道的交点（第四宫始点），象征原生家庭、心灵归宿与支撑外在成就的深层根基。",
  },
];

interface AspectRule {
  type: AspectType;
  angle: number;
  maxOrb: number;
  harmony: "harmonious" | "challenging" | "neutral";
  labelZh: string;
  symbol: string;
  meaningZh: string;
}

const ASPECT_RULES: AspectRule[] = [
  {
    type: "conjunction",
    angle: 0,
    maxOrb: 6,
    harmony: "neutral",
    labelZh: "合相 0°",
    symbol: "☌",
    meaningZh: "两颗星体能量高度融合叠加，形成鲜明的聚焦主题。",
  },
  {
    type: "sextile",
    angle: 60,
    maxOrb: 4,
    harmony: "harmonious",
    labelZh: "六分相 60°",
    symbol: "⚹",
    meaningZh: "星体间产生温和启发与机会通道，主动行动即可激活天赋。",
  },
  {
    type: "square",
    angle: 90,
    maxOrb: 5,
    harmony: "challenging",
    labelZh: "四分相 90°",
    symbol: "□",
    meaningZh: "形成 90° 动态摩擦与成长张力，迫使个体在冲突中突破升级。",
  },
  {
    type: "trine",
    angle: 120,
    maxOrb: 5,
    harmony: "harmonious",
    labelZh: "三分相 120°",
    symbol: "△",
    meaningZh: "同元素间的自然共振，能量流动顺畅无阻，象征浑然天成的天赋。",
  },
  {
    type: "opposition",
    angle: 180,
    maxOrb: 5,
    harmony: "challenging",
    labelZh: "对分相 180°",
    symbol: "☍",
    meaningZh: "星盘两端的拉锯与镜像对话，课题在于寻找两极之间的动态平衡。",
  },
];

export function computeAspects(planets: PlanetPosition[]): AspectConnection[] {
  const results: AspectConnection[] = [];
  for (let i = 0; i < planets.length; i++) {
    for (let j = i + 1; j < planets.length; j++) {
      const a = planets[i];
      const b = planets[j];
      const rawDiff = Math.abs(a.longitude - b.longitude);
      const angularDist = rawDiff > 180 ? 360 - rawDiff : rawDiff;

      for (const rule of ASPECT_RULES) {
        const orb = Math.abs(angularDist - rule.angle);
        if (orb <= rule.maxOrb) {
          results.push({
            id: `${a.id}-${b.id}-${rule.type}`,
            from: a.id,
            to: b.id,
            type: rule.type,
            exactAngle: rule.angle,
            actualAngle: Math.round(angularDist * 10) / 10,
            orb: Math.round(orb * 10) / 10,
            harmony: rule.harmony,
            labelZh: rule.labelZh,
            symbol: rule.symbol,
            meaningZh: rule.meaningZh,
          });
          break;
        }
      }
    }
  }
  return results;
}

export const CHART_ASPECTS: AspectConnection[] = computeAspects(PLANETS);

// Geometry helpers — ASC sits at 9 o'clock (180° in SVG space), zodiac advances counter-clockwise
export function longitudeToSvgAngle(longitude: number): number {
  const delta = ((longitude - ASC_LONGITUDE) % 360 + 360) % 360;
  return 180 - delta;
}

export function polarToCartesian(
  cx: number,
  cy: number,
  radius: number,
  svgAngleDeg: number
): { x: number; y: number } {
  const rad = (svgAngleDeg * Math.PI) / 180;
  return {
    x: cx + radius * Math.cos(rad),
    y: cy + radius * Math.sin(rad),
  };
}

export function describeSectorWedge(
  cx: number,
  cy: number,
  innerRadius: number,
  outerRadius: number,
  startLongitude: number,
  spanDegrees: number
): string {
  const startAngle = longitudeToSvgAngle(startLongitude);
  const endAngle = longitudeToSvgAngle(startLongitude + spanDegrees);

  const outerStart = polarToCartesian(cx, cy, outerRadius, startAngle);
  const outerEnd = polarToCartesian(cx, cy, outerRadius, endAngle);
  const innerEnd = polarToCartesian(cx, cy, innerRadius, endAngle);
  const innerStart = polarToCartesian(cx, cy, innerRadius, startAngle);

  const largeArc = spanDegrees > 180 ? 1 : 0;
  // Moving from startAngle to endAngle decreases SVG angle => sweepFlag = 0 (counter-clockwise on screen)
  return [
    `M ${outerStart.x.toFixed(2)} ${outerStart.y.toFixed(2)}`,
    `A ${outerRadius} ${outerRadius} 0 ${largeArc} 0 ${outerEnd.x.toFixed(2)} ${outerEnd.y.toFixed(2)}`,
    `L ${innerEnd.x.toFixed(2)} ${innerEnd.y.toFixed(2)}`,
    `A ${innerRadius} ${innerRadius} 0 ${largeArc} 1 ${innerStart.x.toFixed(2)} ${innerStart.y.toFixed(2)}`,
    "Z",
  ].join(" ");
}

export function getZodiacForLongitude(longitude: number): {
  sign: ZodiacSign;
  degreeInSign: number;
} {
  const normalized = ((longitude % 360) + 360) % 360;
  const idx = Math.floor(normalized / 30);
  return {
    sign: ZODIAC_SIGNS[idx],
    degreeInSign: Math.round((normalized - idx * 30) * 10) / 10,
  };
}

export function getHouseForLongitude(longitude: number): HouseCusp {
  const normalized = ((longitude % 360) + 360) % 360;
  for (let i = 0; i < HOUSE_CUSPS.length; i++) {
    const start = HOUSE_CUSPS[i].cuspLongitude;
    const end = (start + HOUSE_CUSPS[i].spanDegrees) % 360;
    if (start < end) {
      if (normalized >= start && normalized < end) return HOUSE_CUSPS[i];
    } else {
      if (normalized >= start || normalized < end) return HOUSE_CUSPS[i];
    }
  }
  return HOUSE_CUSPS[0];
}

export function formatLongitudeZh(longitude: number): string {
  const { sign, degreeInSign } = getZodiacForLongitude(longitude);
  const deg = Math.floor(degreeInSign);
  return `${sign.nameZh} ${deg}°`;
}
