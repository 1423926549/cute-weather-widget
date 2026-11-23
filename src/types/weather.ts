export type WeatherMood =
  | "sunny"
  | "clear-night"
  | "partly-cloudy"
  | "cloudy"
  | "rain"
  | "storm"
  | "snow"
  | "fog";

export type PinMode = "desktop" | "top" | "normal";

export interface SavedCity {
  name: string;
  latitude: number;
  longitude: number;
  admin1?: string | null;
  country?: string | null;
}

export interface WidgetSettings {
  x: number | null;
  y: number | null;
  pinMode: PinMode;
  locked: boolean;
  opacity: number;
  city: SavedCity | null;
}

export interface HourlyItem {
  time: string; // ISO
  hourLabel: string;
  temp: number;
  weatherCode: number;
  isDay: boolean;
  precipProb: number;
  mood: WeatherMood;
}

export interface DailyItem {
  date: string;
  dayLabel: string;
  weatherCode: number;
  tempMin: number;
  tempMax: number;
  precipProb: number;
  mood: WeatherMood;
}

export interface WeatherData {
  city: SavedCity;
  current: {
    temp: number;
    apparentTemp: number;
    humidity: number;
    windSpeed: number;
    weatherCode: number;
    isDay: boolean;
    mood: WeatherMood;
    description: string;
  };
  todayMin: number;
  todayMax: number;
  hourly: HourlyItem[];
  daily: DailyItem[];
  updatedAt: number;
}
