import { mapWmoCode } from "../data/weatherThemes";
import { DailyItem, HourlyItem, SavedCity, WeatherData } from "../types/weather";

const WEATHER_CACHE_KEY = "cloudie_weather_cache_v1";

export const DEFAULT_CITY: SavedCity = {
  name: "上海",
  latitude: 31.2304,
  longitude: 121.4737,
  admin1: "上海市",
  country: "中国",
};

export function loadCachedWeather(): WeatherData | null {
  try {
    const raw = localStorage.getItem(WEATHER_CACHE_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as WeatherData;
  } catch {
    return null;
  }
}

export function saveCachedWeather(data: WeatherData): void {
  try {
    localStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(data));
  } catch {
    // ignore quota errors
  }
}

export async function searchCities(query: string): Promise<SavedCity[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
    trimmed
  )}&count=6&language=zh&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("城市搜索服务暂不可用");
  const json = (await res.json()) as {
    results?: Array<{
      name: string;
      latitude: number;
      longitude: number;
      admin1?: string;
      country?: string;
    }>;
  };
  if (!json.results) return [];
  return json.results.map((item) => ({
    name: item.name,
    latitude: item.latitude,
    longitude: item.longitude,
    admin1: item.admin1 ?? null,
    country: item.country ?? null,
  }));
}

export async function detectCityByIp(): Promise<SavedCity> {
  // Primary: GeoJS (fast, CORS-friendly, no key)
  try {
    const res = await fetch("https://get.geojs.io/v1/ip/geo.json", {
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        city?: string;
        region?: string;
        country?: string;
        latitude?: string;
        longitude?: string;
      };
      const lat = Number(data.latitude);
      const lon = Number(data.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lon)) {
        // Try resolving Chinese city name via Open-Meteo geocoding
        if (data.city) {
          try {
            const matched = await searchCities(data.city);
            if (matched.length > 0) {
              return matched[0];
            }
          } catch {
            // fallback to raw GeoJS city name
          }
        }
        return {
          name: data.city || data.region || DEFAULT_CITY.name,
          latitude: lat,
          longitude: lon,
          admin1: data.region ?? null,
          country: data.country ?? null,
        };
      }
    }
  } catch {
    // try secondary provider
  }

  // Secondary: ipwho.is
  try {
    const res = await fetch("https://ipwho.is/", {
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const data = (await res.json()) as {
        success?: boolean;
        city?: string;
        region?: string;
        country?: string;
        latitude?: number;
        longitude?: number;
      };
      if (data.success && typeof data.latitude === "number" && typeof data.longitude === "number") {
        if (data.city) {
          try {
            const matched = await searchCities(data.city);
            if (matched.length > 0) return matched[0];
          } catch {
            // ignore
          }
        }
        return {
          name: data.city || data.region || DEFAULT_CITY.name,
          latitude: data.latitude,
          longitude: data.longitude,
          admin1: data.region ?? null,
          country: data.country ?? null,
        };
      }
    }
  } catch {
    // fallback
  }

  return DEFAULT_CITY;
}

const WEEKDAYS = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];

function formatDayLabel(dateStr: string, index: number): string {
  if (index === 0) return "今天";
  if (index === 1) return "明天";
  const parts = dateStr.split("-").map(Number);
  if (parts.length === 3) {
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    return WEEKDAYS[d.getDay()] ?? dateStr.slice(5);
  }
  return dateStr.slice(5);
}

function formatHourLabel(iso: string, index: number): string {
  if (index === 0) return "现在";
  const idx = iso.indexOf("T");
  if (idx !== -1) {
    return iso.slice(idx + 1, idx + 6);
  }
  return iso;
}

export async function fetchWeather(city: SavedCity): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: city.latitude.toFixed(4),
    longitude: city.longitude.toFixed(4),
    current:
      "temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m",
    hourly: "temperature_2m,weather_code,is_day,precipitation_probability",
    daily: "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max",
    forecast_hours: "10",
    forecast_days: "5",
    timezone: "auto",
  });

  const url = `https://api.open-meteo.com/v1/forecast?${params.toString()}`;
  const res = await fetch(url, { signal: AbortSignal.timeout(9000) });
  if (!res.ok) {
    throw new Error(`获取天气失败 (${res.status})`);
  }

  const raw = (await res.json()) as {
    current: {
      temperature_2m: number;
      relative_humidity_2m: number;
      apparent_temperature: number;
      is_day: number;
      weather_code: number;
      wind_speed_10m: number;
    };
    hourly: {
      time: string[];
      temperature_2m: number[];
      weather_code: number[];
      is_day: number[];
      precipitation_probability: number[];
    };
    daily: {
      time: string[];
      weather_code: number[];
      temperature_2m_max: number[];
      temperature_2m_min: number[];
      precipitation_probability_max: number[];
    };
  };

  const isDay = raw.current.is_day === 1;
  const currentMapped = mapWmoCode(raw.current.weather_code, isDay);

  const hourly: HourlyItem[] = raw.hourly.time.slice(0, 8).map((time, idx) => {
    const hIsDay = (raw.hourly.is_day?.[idx] ?? 1) === 1;
    const code = raw.hourly.weather_code[idx] ?? 0;
    const mapped = mapWmoCode(code, hIsDay);
    return {
      time,
      hourLabel: formatHourLabel(time, idx),
      temp: Math.round(raw.hourly.temperature_2m[idx] ?? raw.current.temperature_2m),
      weatherCode: code,
      isDay: hIsDay,
      precipProb: Math.round(raw.hourly.precipitation_probability?.[idx] ?? 0),
      mood: mapped.mood,
    };
  });

  const daily: DailyItem[] = raw.daily.time.slice(0, 5).map((date, idx) => {
    const code = raw.daily.weather_code[idx] ?? 0;
    const mapped = mapWmoCode(code, true);
    return {
      date,
      dayLabel: formatDayLabel(date, idx),
      weatherCode: code,
      tempMin: Math.round(raw.daily.temperature_2m_min[idx] ?? 0),
      tempMax: Math.round(raw.daily.temperature_2m_max[idx] ?? 0),
      precipProb: Math.round(raw.daily.precipitation_probability_max?.[idx] ?? 0),
      mood: mapped.mood,
    };
  });

  const result: WeatherData = {
    city,
    current: {
      temp: Math.round(raw.current.temperature_2m),
      apparentTemp: Math.round(raw.current.apparent_temperature),
      humidity: Math.round(raw.current.relative_humidity_2m),
      windSpeed: Math.round(raw.current.wind_speed_10m),
      weatherCode: raw.current.weather_code,
      isDay,
      mood: currentMapped.mood,
      description: currentMapped.description,
    },
    todayMin: daily[0]?.tempMin ?? Math.round(raw.current.temperature_2m - 3),
    todayMax: daily[0]?.tempMax ?? Math.round(raw.current.temperature_2m + 3),
    hourly,
    daily,
    updatedAt: Date.now(),
  };

  saveCachedWeather(result);
  return result;
}
