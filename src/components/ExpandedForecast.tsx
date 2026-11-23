import React, { useEffect, useState } from "react";
import {
  Droplets,
  LocateFixed,
  Lock,
  Pin,
  Search,
  Sparkles,
  Thermometer,
  Unlock,
  Wind,
  X,
} from "lucide-react";
import { PREVIEW_MOOD_ORDER, WEATHER_THEMES } from "../data/weatherThemes";
import { searchCities } from "../services/weatherApi";
import { PinMode, SavedCity, WeatherData, WeatherMood } from "../types/weather";
import { MiniWeatherIcon } from "./CloudieMascot";

interface ExpandedForecastProps {
  weather: WeatherData;
  previewMood: WeatherMood | null;
  onSelectPreviewMood: (mood: WeatherMood | null) => void;
  showCitySearch: boolean;
  onToggleCitySearch: (show: boolean) => void;
  showMoodPicker: boolean;
  onSelectCity: (city: SavedCity) => void;
  onAutoLocate: () => void;
  isLocating: boolean;
  locked: boolean;
  pinMode: PinMode;
  onToggleLock: () => void;
  onCyclePinMode: () => void;
}

export const ExpandedForecast: React.FC<ExpandedForecastProps> = ({
  weather,
  previewMood,
  onSelectPreviewMood,
  showCitySearch,
  onToggleCitySearch,
  showMoodPicker,
  onSelectCity,
  onAutoLocate,
  isLocating,
  locked,
  pinMode,
  onToggleLock,
  onCyclePinMode,
}) => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SavedCity[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  useEffect(() => {
    if (!showCitySearch) {
      setQuery("");
      setResults([]);
      setSearchError(null);
      return;
    }
    const trimmed = query.trim();
    if (!trimmed) {
      setResults([]);
      setSearchError(null);
      return;
    }
    const timer = window.setTimeout(async () => {
      setSearching(true);
      setSearchError(null);
      try {
        const list = await searchCities(trimmed);
        setResults(list);
      } catch {
        setSearchError("搜索失败，请检查网络");
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => window.clearTimeout(timer);
  }, [query, showCitySearch]);

  const weekMin = Math.min(...weather.daily.map((d) => d.tempMin));
  const weekMax = Math.max(...weather.daily.map((d) => d.tempMax));
  const tempSpan = Math.max(1, weekMax - weekMin);

  const pinLabel =
    pinMode === "desktop" ? "贴合桌面" : pinMode === "top" ? "始终置顶" : "普通窗口";

  const updatedTimeStr = new Date(weather.updatedAt).toLocaleTimeString("zh-CN", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div
      className="expanded-section"
      onPointerDown={(e) => e.stopPropagation()}
    >
      {/* Inline City Search Panel */}
      {showCitySearch && (
        <div className="sub-panel city-search-panel">
          <div className="search-input-row">
            <Search size={13} className="muted-icon" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="输入城市名（如 北京、成都、东京）"
              className="city-input"
              autoFocus
            />
            <button
              type="button"
              className="mini-chip-btn"
              onClick={onAutoLocate}
              disabled={isLocating}
              title="按 IP 自动定位城市"
            >
              <LocateFixed size={12} className={isLocating ? "spin" : ""} />
            </button>
            <button
              type="button"
              className="mini-chip-btn"
              onClick={() => onToggleCitySearch(false)}
              title="关闭搜索"
            >
              <X size={12} />
            </button>
          </div>

          {searching && <div className="search-hint">正在寻找小云朵…</div>}
          {searchError && <div className="search-hint">{searchError}</div>}
          {!searching && !searchError && query.trim() && results.length === 0 && (
            <div className="search-hint">没有找到匹配的城市</div>
          )}

          {results.length > 0 && (
            <div className="city-results">
              {results.map((c, idx) => (
                <button
                  key={`${c.name}-${c.latitude}-${idx}`}
                  type="button"
                  className="city-result-item"
                  onClick={() => {
                    onSelectCity(c);
                    onToggleCitySearch(false);
                  }}
                >
                  <span className="city-result-name">{c.name}</span>
                  <span className="city-result-meta">
                    {[c.admin1, c.country].filter(Boolean).join(" · ")}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Weather Skin Preview Strip */}
      {showMoodPicker && (
        <div className="sub-panel mood-picker-panel">
          <div className="panel-title-row">
            <span className="panel-title">
              <Sparkles size={11} /> 预览小云宝皮肤
            </span>
            {previewMood && (
              <button
                type="button"
                className="text-link-btn"
                onClick={() => onSelectPreviewMood(null)}
              >
                恢复实时
              </button>
            )}
          </div>
          <div className="mood-chips">
            <button
              type="button"
              className={`mood-chip ${previewMood === null ? "is-active" : ""}`}
              onClick={() => onSelectPreviewMood(null)}
            >
              实时
            </button>
            {PREVIEW_MOOD_ORDER.map((m) => (
              <button
                key={m}
                type="button"
                className={`mood-chip ${previewMood === m ? "is-active" : ""}`}
                onClick={() => onSelectPreviewMood(m)}
              >
                {WEATHER_THEMES[m].shortLabel}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 3-Column Metrics */}
      <div className="metrics-grid">
        <div className="metric-tile">
          <span className="metric-label">
            <Thermometer size={11} /> 体感
          </span>
          <span className="metric-value">{weather.current.apparentTemp}°</span>
        </div>
        <div className="metric-tile">
          <span className="metric-label">
            <Droplets size={11} /> 湿度
          </span>
          <span className="metric-value">{weather.current.humidity}%</span>
        </div>
        <div className="metric-tile">
          <span className="metric-label">
            <Wind size={11} /> 风速
          </span>
          <span className="metric-value">{weather.current.windSpeed} km/h</span>
        </div>
      </div>

      {/* Hourly Forecast Strip */}
      <div className="sub-panel">
        <div className="panel-title-row">
          <span className="panel-title">逐小时预报</span>
        </div>
        <div className="hourly-strip">
          {weather.hourly.slice(0, 6).map((h) => (
            <div key={h.time} className="hourly-item">
              <span className="hourly-time">{h.hourLabel}</span>
              <MiniWeatherIcon mood={h.mood} size={22} />
              <span className="hourly-temp">{h.temp}°</span>
              {h.precipProb >= 20 ? (
                <span className="hourly-rain">{h.precipProb}%</span>
              ) : (
                <span className="hourly-rain placeholder">·</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* 5-Day Forecast */}
      <div className="sub-panel">
        <div className="panel-title-row">
          <span className="panel-title">未来 5 天</span>
        </div>
        <div className="daily-list">
          {weather.daily.map((d) => {
            const leftPct = ((d.tempMin - weekMin) / tempSpan) * 100;
            const widthPct = Math.max(14, ((d.tempMax - d.tempMin) / tempSpan) * 100);
            return (
              <div key={d.date} className="daily-row">
                <span className="daily-day">{d.dayLabel}</span>
                <div className="daily-icon-wrap">
                  <MiniWeatherIcon mood={d.mood} size={20} />
                </div>
                <span className="daily-min">{d.tempMin}°</span>
                <div className="temp-bar-track">
                  <div
                    className="temp-bar-fill"
                    style={{
                      left: `${Math.min(leftPct, 86)}%`,
                      width: `${Math.min(widthPct, 100 - Math.min(leftPct, 86))}%`,
                    }}
                  />
                </div>
                <span className="daily-max">{d.tempMax}°</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer quick controls */}
      <div className="widget-footer">
        <span className="updated-text">更新于 {updatedTimeStr}</span>
        <div className="footer-actions">
          <button
            type="button"
            className="footer-pill-btn"
            onClick={onCyclePinMode}
            title="切换窗口层级（贴合桌面 / 始终置顶 / 普通窗口）"
          >
            <Pin size={10} />
            <span>{pinLabel}</span>
          </button>
          <button
            type="button"
            className={`footer-pill-btn ${locked ? "is-active" : ""}`}
            onClick={onToggleLock}
            title={locked ? "已锁定位置，点击解锁" : "点击锁定桌面位置"}
          >
            {locked ? <Lock size={10} /> : <Unlock size={10} />}
            <span>{locked ? "已锁" : "可拖"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
