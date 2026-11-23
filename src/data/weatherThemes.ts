import { WeatherMood } from "../types/weather";

export interface WeatherTheme {
  mood: WeatherMood;
  label: string;
  shortLabel: string;
  isDark: boolean;
  cardBg: string;
  cardBorder: string;
  cardShadow: string;
  textPrimary: string;
  textSecondary: string;
  pillBg: string;
  pillText: string;
  panelBg: string;
  panelBorder: string;
  accent: string;
  tempBarGrad: string;
  tips: string[];
  pokeReactions: string[];
}

export const WEATHER_THEMES: Record<WeatherMood, WeatherTheme> = {
  sunny: {
    mood: "sunny",
    label: "晴朗暖阳",
    shortLabel: "晴天",
    isDark: false,
    cardBg:
      "linear-gradient(145deg, rgba(255, 249, 224, 0.96) 0%, rgba(255, 232, 189, 0.94) 55%, rgba(255, 213, 173, 0.94) 100%)",
    cardBorder: "rgba(255, 255, 255, 0.85)",
    cardShadow: "0 12px 28px rgba(217, 140, 62, 0.24), 0 3px 10px rgba(180, 110, 40, 0.12)",
    textPrimary: "#4A3222",
    textSecondary: "rgba(92, 62, 42, 0.74)",
    pillBg: "rgba(255, 255, 255, 0.68)",
    pillText: "#B45B18",
    panelBg: "rgba(255, 255, 255, 0.56)",
    panelBorder: "rgba(255, 255, 255, 0.76)",
    accent: "#F59E0B",
    tempBarGrad: "linear-gradient(90deg, #FCD34D, #FB923C)",
    tips: [
      "阳光暖呼呼的，出门记得涂防晒呀 ☀️",
      "今天适合晒晒太阳，心情也会亮晶晶 ✨",
      "小云宝被晒得蓬松松的，记得多喝水哟",
      "微风和晴天最配啦，伸个懒腰吧～",
    ],
    pokeReactions: [
      "嘿嘿，太阳照得肚皮暖洋洋的！",
      "别戳啦，小云宝要融化成棉花糖啦～",
      "啾咪！今天也要元气满满哦 ✨",
    ],
  },
  "clear-night": {
    mood: "clear-night",
    label: "星月晴夜",
    shortLabel: "晴夜",
    isDark: true,
    cardBg:
      "linear-gradient(145deg, rgba(38, 45, 92, 0.95) 0%, rgba(56, 56, 118, 0.94) 55%, rgba(84, 72, 138, 0.94) 100%)",
    cardBorder: "rgba(220, 224, 255, 0.28)",
    cardShadow: "0 14px 30px rgba(24, 26, 68, 0.42), 0 4px 12px rgba(18, 20, 54, 0.24)",
    textPrimary: "#F8F7FF",
    textSecondary: "rgba(224, 226, 255, 0.78)",
    pillBg: "rgba(255, 255, 255, 0.15)",
    pillText: "#FFE89E",
    panelBg: "rgba(255, 255, 255, 0.11)",
    panelBorder: "rgba(255, 255, 255, 0.18)",
    accent: "#FDE68A",
    tempBarGrad: "linear-gradient(90deg, #93C5FD, #FDE68A)",
    tips: [
      "星星眨眼睛啦，早点休息别熬夜哦 🌙",
      "夜风有点温柔，盖好小被子呀",
      "小云宝抱着月亮陪你一起发呆 ✨",
      "晚安宇宙，今天也辛苦你啦～",
    ],
    pokeReactions: [
      "唔…zzZ 小云宝快睡着啦…",
      "摘一颗小星星送给你 ⭐",
      "夜深啦，记得让眼睛歇一歇呀",
    ],
  },
  "partly-cloudy": {
    mood: "partly-cloudy",
    label: "温柔多云",
    shortLabel: "多云",
    isDark: false,
    cardBg:
      "linear-gradient(145deg, rgba(235, 247, 255, 0.96) 0%, rgba(215, 237, 255, 0.94) 55%, rgba(236, 233, 255, 0.94) 100%)",
    cardBorder: "rgba(255, 255, 255, 0.86)",
    cardShadow: "0 12px 28px rgba(82, 146, 206, 0.22), 0 3px 10px rgba(70, 120, 180, 0.12)",
    textPrimary: "#2B3E56",
    textSecondary: "rgba(56, 82, 114, 0.74)",
    pillBg: "rgba(255, 255, 255, 0.72)",
    pillText: "#2F72B8",
    panelBg: "rgba(255, 255, 255, 0.6)",
    panelBorder: "rgba(255, 255, 255, 0.8)",
    accent: "#38BDF8",
    tempBarGrad: "linear-gradient(90deg, #7DD3FC, #FBBF24)",
    tips: [
      "云朵和小太阳在捉迷藏，不晒刚刚好 ⛅",
      "软绵绵的多云天，适合出门散步呀",
      "抬头看看，天上有好多棉花糖云呢",
      "温度舒服，给今天点个赞 ☁️",
    ],
    pokeReactions: [
      "软乎乎弹回去～ boing!",
      "小云宝和云伙伴在一起很开心！",
      "今天的光线超温柔哒～",
    ],
  },
  cloudy: {
    mood: "cloudy",
    label: "软绵阴天",
    shortLabel: "阴天",
    isDark: false,
    cardBg:
      "linear-gradient(145deg, rgba(238, 241, 248, 0.96) 0%, rgba(220, 226, 240, 0.95) 55%, rgba(226, 221, 242, 0.94) 100%)",
    cardBorder: "rgba(255, 255, 255, 0.82)",
    cardShadow: "0 12px 26px rgba(95, 108, 140, 0.22), 0 3px 10px rgba(80, 92, 120, 0.12)",
    textPrimary: "#353C52",
    textSecondary: "rgba(68, 76, 102, 0.74)",
    pillBg: "rgba(255, 255, 255, 0.7)",
    pillText: "#5B6488",
    panelBg: "rgba(255, 255, 255, 0.56)",
    panelBorder: "rgba(255, 255, 255, 0.78)",
    accent: "#818CF8",
    tempBarGrad: "linear-gradient(90deg, #94A3B8, #A5B4FC)",
    tips: [
      "云层厚厚的，适合泡一杯热奶茶 ☕",
      "阴天也很治愈，安心做自己的事吧",
      "天空盖上了灰白小毛毯，注意保暖哦",
      "静静听会儿歌，小云宝陪着你 ☁️",
    ],
    pokeReactions: [
      "揉一揉云朵，烦恼飞走啦～",
      "阴天的小云宝胖乎乎的，很好捏吧！",
      "来一口热乎乎的云朵拿铁吗？",
    ],
  },
  rain: {
    mood: "rain",
    label: "嘀嗒小雨",
    shortLabel: "雨天",
    isDark: false,
    cardBg:
      "linear-gradient(145deg, rgba(217, 236, 252, 0.96) 0%, rgba(189, 219, 246, 0.95) 55%, rgba(196, 212, 245, 0.95) 100%)",
    cardBorder: "rgba(255, 255, 255, 0.78)",
    cardShadow: "0 12px 28px rgba(62, 112, 178, 0.25), 0 3px 10px rgba(52, 95, 152, 0.14)",
    textPrimary: "#233954",
    textSecondary: "rgba(44, 72, 106, 0.76)",
    pillBg: "rgba(255, 255, 255, 0.68)",
    pillText: "#2663A8",
    panelBg: "rgba(255, 255, 255, 0.54)",
    panelBorder: "rgba(255, 255, 255, 0.74)",
    accent: "#3B82F6",
    tempBarGrad: "linear-gradient(90deg, #60A5FA, #818CF8)",
    tips: [
      "外面在下雨啦，出门千万别忘带伞 ☂️",
      "雨滴嘀嗒嘀嗒，小云宝帮你撑小黄伞～",
      "路滑慢点走，别弄湿鞋袜呀",
      "下雨天听雨声白噪音最舒服啦 🌧️",
    ],
    pokeReactions: [
      "伞下还有空位，快进来躲雨呀 ☂️",
      "抖抖水珠～ 甩你一脸小彩虹！",
      "记得穿防水一点的鞋子哦！",
    ],
  },
  storm: {
    mood: "storm",
    label: "轰隆雷雨",
    shortLabel: "雷雨",
    isDark: true,
    cardBg:
      "linear-gradient(145deg, rgba(58, 56, 98, 0.96) 0%, rgba(74, 66, 122, 0.95) 55%, rgba(56, 70, 112, 0.95) 100%)",
    cardBorder: "rgba(220, 215, 255, 0.28)",
    cardShadow: "0 14px 30px rgba(34, 30, 74, 0.42), 0 4px 12px rgba(24, 20, 56, 0.24)",
    textPrimary: "#F8F7FF",
    textSecondary: "rgba(225, 224, 255, 0.78)",
    pillBg: "rgba(255, 255, 255, 0.16)",
    pillText: "#FDE047",
    panelBg: "rgba(255, 255, 255, 0.11)",
    panelBorder: "rgba(255, 255, 255, 0.2)",
    accent: "#FACC15",
    tempBarGrad: "linear-gradient(90deg, #818CF8, #FACC15)",
    tips: [
      "打雷下雨啦，尽量待在室内更安全哦 ⚡",
      "关好门窗，小云宝给你加油打气！",
      "雷公公在敲大鼓，别怕，很快就会放晴",
      "雷雨天记得远离大树和积水路段呀",
    ],
    pokeReactions: [
      "哇呀！吓得小云宝炸毛啦 ⚡",
      "抱紧小云宝，就不怕打雷啦！",
      "等雨停了我们一起看彩虹吧 🌈",
    ],
  },
  snow: {
    mood: "snow",
    label: "飘雪软冬",
    shortLabel: "下雪",
    isDark: false,
    cardBg:
      "linear-gradient(145deg, rgba(244, 250, 255, 0.97) 0%, rgba(224, 241, 255, 0.95) 55%, rgba(235, 243, 255, 0.95) 100%)",
    cardBorder: "rgba(255, 255, 255, 0.92)",
    cardShadow: "0 12px 28px rgba(108, 158, 210, 0.22), 0 3px 10px rgba(90, 136, 188, 0.12)",
    textPrimary: "#28405C",
    textSecondary: "rgba(56, 86, 118, 0.74)",
    pillBg: "rgba(255, 255, 255, 0.78)",
    pillText: "#2F78B8",
    panelBg: "rgba(255, 255, 255, 0.64)",
    panelBorder: "rgba(255, 255, 255, 0.88)",
    accent: "#60A5FA",
    tempBarGrad: "linear-gradient(90deg, #93C5FD, #C4B5FD)",
    tips: [
      "下雪啦！戴好围巾手套，暖暖和和的 ❄️",
      "天空撒下了糖霜雪花，注意脚下防滑哦",
      "小云宝系好小红围巾啦，一起堆雪人吗？",
      "这么冷的天，奖励自己吃顿热乎的吧 🍲",
    ],
    pokeReactions: [
      "阿嚏～ 冻得脸颊红扑扑的！",
      "接住一片雪花送给你 ❄️",
      "小红围巾超暖和，分你一半呀～",
    ],
  },
  fog: {
    mood: "fog",
    label: "轻雾朦胧",
    shortLabel: "雾天",
    isDark: false,
    cardBg:
      "linear-gradient(145deg, rgba(239, 244, 244, 0.96) 0%, rgba(221, 232, 234, 0.95) 55%, rgba(228, 235, 240, 0.95) 100%)",
    cardBorder: "rgba(255, 255, 255, 0.84)",
    cardShadow: "0 12px 26px rgba(102, 124, 134, 0.2), 0 3px 10px rgba(84, 102, 112, 0.12)",
    textPrimary: "#2F424A",
    textSecondary: "rgba(62, 86, 94, 0.75)",
    pillBg: "rgba(255, 255, 255, 0.72)",
    pillText: "#3C7A78",
    panelBg: "rgba(255, 255, 255, 0.58)",
    panelBorder: "rgba(255, 255, 255, 0.8)",
    accent: "#2DD4BF",
    tempBarGrad: "linear-gradient(90deg, #99F6E4, #93C5FD)",
    tips: [
      "外面雾蒙蒙的，出行注意能见度哦 🌫️",
      "小云宝戴好口罩啦，空气不好要做好防护",
      "像走进云朵仙境一样，慢一点看清路呀",
      "回到室内记得多通风喝温水哟",
    ],
    pokeReactions: [
      "呜呜，雾太大差点看不见你啦～",
      "戴好口罩也要元气满满呀！",
      "呼——帮你把雾吹散一点！",
    ],
  },
};

export const PREVIEW_MOOD_ORDER: WeatherMood[] = [
  "sunny",
  "clear-night",
  "partly-cloudy",
  "cloudy",
  "rain",
  "storm",
  "snow",
  "fog",
];

/**
 * Map Open-Meteo WMO weather interpretation codes to Cloudie mood + Chinese description.
 */
export function mapWmoCode(
  code: number,
  isDay: boolean
): { mood: WeatherMood; description: string } {
  if (code === 0) {
    return isDay
      ? { mood: "sunny", description: "晴朗" }
      : { mood: "clear-night", description: "晴夜" };
  }
  if (code === 1) {
    return isDay
      ? { mood: "sunny", description: "大部晴朗" }
      : { mood: "clear-night", description: "星夜清朗" };
  }
  if (code === 2) {
    return { mood: "partly-cloudy", description: "多云" };
  }
  if (code === 3) {
    return { mood: "cloudy", description: "阴天" };
  }
  if (code === 45 || code === 48) {
    return { mood: "fog", description: code === 48 ? "冻雾" : "有雾" };
  }
  if (code >= 51 && code <= 57) {
    return { mood: "rain", description: code >= 55 ? "细雨" : "毛毛雨" };
  }
  if (code >= 61 && code <= 67) {
    const desc =
      code === 61 ? "小雨" : code === 63 ? "中雨" : code === 65 ? "大雨" : "冻雨";
    return { mood: "rain", description: desc };
  }
  if (code >= 71 && code <= 77) {
    const desc =
      code === 71 ? "小雪" : code === 73 ? "中雪" : code === 75 ? "大雪" : "雪粒";
    return { mood: "snow", description: desc };
  }
  if (code >= 80 && code <= 82) {
    const desc = code === 80 ? "小阵雨" : code === 81 ? "阵雨" : "强阵雨";
    return { mood: "rain", description: desc };
  }
  if (code === 85 || code === 86) {
    return { mood: "snow", description: code === 85 ? "小阵雪" : "强阵雪" };
  }
  if (code >= 95 && code <= 99) {
    return { mood: "storm", description: code >= 96 ? "雷暴冰雹" : "雷阵雨" };
  }
  return isDay
    ? { mood: "partly-cloudy", description: "多云" }
    : { mood: "clear-night", description: "夜间多云" };
}
