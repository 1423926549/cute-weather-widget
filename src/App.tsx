import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronUp,
  Lock,
  MapPin,
  RefreshCw,
  Sparkles,
} from "lucide-react";
import { AmbientEffects } from "./components/AmbientEffects";
import { CloudieMascot } from "./components/CloudieMascot";
import { ExpandedForecast } from "./components/ExpandedForecast";
import { WEATHER_THEMES } from "./data/weatherThemes";
import {
  DEFAULT_SETTINGS,
  getSettings,
  isTauriRuntime,
  resizeWidget,
  startWindowDrag,
  subscribeTrayEvents,
  updateSettings,
} from "./services/tauriBridge";
import {
  DEFAULT_CITY,
  detectCityByIp,
  fetchWeather,
  loadCachedWeather,
} from "./services/weatherApi";
import { PinMode, SavedCity, WeatherData, WeatherMood, WidgetSettings } from "./types/weather";

const REFRESH_INTERVAL_MS = 20 * 60 * 1000; // 20 minutes

export const App: React.FC = () => {
  const [settings, setSettings] = useState<WidgetSettings>(DEFAULT_SETTINGS);
  const [weather, setWeather] = useState<WeatherData | null>(() => loadCachedWeather());
  const [loading, setLoading] = useState<boolean>(!loadCachedWeather());
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<boolean>(false);
  const [showCitySearch, setShowCitySearch] = useState<boolean>(false);
  const [showMoodPicker, setShowMoodPicker] = useState<boolean>(false);
  const [previewMood, setPreviewMood] = useState<WeatherMood | null>(null);
  const [isLocating, setIsLocating] = useState<boolean>(false);

  // Cute Cloudie poke state
  const [isPoked, setIsPoked] = useState<boolean>(false);
  const [tipIndex, setTipIndex] = useState<number>(0);
  const [customBubble, setCustomBubble] = useState<string | null>(null);
  const pokeTimerRef = useRef<number | null>(null);
  const bubbleTimerRef = useRef<number | null>(null);
  const cardRef = useRef<HTMLDivElement | null>(null);
  const activeCityRef = useRef<SavedCity>(DEFAULT_CITY);

  const inTauri = useMemo(() => isTauriRuntime(), []);

  useEffect(() => {
    document.documentElement.classList.toggle("is-tauri", inTauri);
  }, [inTauri]);

  const loadWeatherForCity = useCallback(async (city: SavedCity, persistCity = false) => {
    activeCityRef.current = city;
    setLoading(true);
    setErrorMsg(null);
    try {
      const data = await fetchWeather(city);
      setWeather(data);
      if (persistCity) {
        const next = await updateSettings({ city });
        setSettings(next);
      }
    } catch {
      setErrorMsg("网络开小差啦，稍后再试试～");
    } finally {
      setLoading(false);
    }
  }, []);

  // Initialize settings & initial city weather
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const saved = await getSettings();
      if (cancelled) return;
      setSettings(saved);

      let targetCity = saved.city;
      if (!targetCity) {
        setIsLocating(true);
        targetCity = await detectCityByIp();
        if (cancelled) return;
        setIsLocating(false);
        const updated = await updateSettings({ city: targetCity });
        if (!cancelled) setSettings(updated);
      }
      await loadWeatherForCity(targetCity, false);
    })();

    return () => {
      cancelled = true;
    };
  }, [loadWeatherForCity]);

  // Periodic background refresh
  useEffect(() => {
    const id = window.setInterval(() => {
      void loadWeatherForCity(activeCityRef.current, false);
    }, REFRESH_INTERVAL_MS);
    return () => window.clearInterval(id);
  }, [loadWeatherForCity]);

  const activeMood: WeatherMood = previewMood ?? weather?.current.mood ?? "partly-cloudy";
  const theme = WEATHER_THEMES[activeMood];

  const handlePoke = useCallback(() => {
    setIsPoked(true);
    const reactions = WEATHER_THEMES[activeMood].pokeReactions;
    const pick = reactions[Math.floor(Math.random() * reactions.length)];
    setCustomBubble(pick);
    setTipIndex((prev) => prev + 1);

    if (pokeTimerRef.current) window.clearTimeout(pokeTimerRef.current);
    pokeTimerRef.current = window.setTimeout(() => setIsPoked(false), 780);

    if (bubbleTimerRef.current) window.clearTimeout(bubbleTimerRef.current);
    bubbleTimerRef.current = window.setTimeout(() => setCustomBubble(null), 3200);
  }, [activeMood]);

  // Subscribe to native tray events
  useEffect(() => {
    let unlisten: (() => void) | null = null;
    subscribeTrayEvents({
      onSettingsChanged: (next) => setSettings(next),
      onToggleExpand: () => setExpanded((prev) => !prev),
      onRefresh: () => void loadWeatherForCity(activeCityRef.current, false),
      onPoke: () => handlePoke(),
    }).then((fn) => {
      unlisten = fn;
    });
    return () => {
      unlisten?.();
    };
  }, [handlePoke, loadWeatherForCity]);

  // Automatically keep Tauri transparent window sized tightly to card + shadow padding
  useLayoutEffect(() => {
    if (!inTauri) return;
    const el = cardRef.current;
    if (!el) return;

    const syncSize = () => {
      const targetWidth = expanded ? 316 : 292;
      const measuredHeight = Math.ceil(el.getBoundingClientRect().height) + 24;
      const minHeight = expanded ? 420 : 182;
      void resizeWidget(targetWidth, Math.max(minHeight, measuredHeight));
    };

    syncSize();
    const ro = new ResizeObserver(syncSize);
    ro.observe(el);
    return () => ro.disconnect();
  }, [expanded, showCitySearch, showMoodPicker, weather, inTauri]);

  const handleDragStart = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    if (settings.locked) return;
    void startWindowDrag();
  };

  const handleToggleLock = async () => {
    const next = await updateSettings({ locked: !settings.locked });
    setSettings(next);
  };

  const handleCyclePinMode = async () => {
    const order: PinMode[] = ["desktop", "top", "normal"];
    const nextMode = order[(order.indexOf(settings.pinMode) + 1) % order.length];
    const next = await updateSettings({ pinMode: nextMode });
    setSettings(next);
  };

  const handleAutoLocate = async () => {
    setIsLocating(true);
    try {
      const detected = await detectCityByIp();
      await loadWeatherForCity(detected, true);
      setShowCitySearch(false);
    } finally {
      setIsLocating(false);
    }
  };

  const handleOpenCitySearch = () => {
    if (!expanded) {
      setExpanded(true);
      setShowCitySearch(true);
    } else {
      setShowCitySearch((prev) => !prev);
    }
  };

  const handleToggleMoodPicker = () => {
    if (!expanded) {
      setExpanded(true);
      setShowMoodPicker(true);
    } else {
      setShowMoodPicker((prev) => !prev);
    }
  };

  const tipText =
    customBubble ??
    (errorMsg
      ? errorMsg
      : theme.tips[tipIndex % theme.tips.length]);

  const cardStyle: React.CSSProperties = {
    ["--card-bg" as string]: theme.cardBg,
    ["--card-border" as string]: theme.cardBorder,
    ["--card-shadow" as string]: theme.cardShadow,
    ["--text-primary" as string]: theme.textPrimary,
    ["--text-secondary" as string]: theme.textSecondary,
    ["--pill-bg" as string]: theme.pillBg,
    ["--pill-text" as string]: theme.pillText,
    ["--panel-bg" as string]: theme.panelBg,
    ["--panel-border" as string]: theme.panelBorder,
    ["--accent" as string]: theme.accent,
    ["--temp-bar-grad" as string]: theme.tempBarGrad,
    opacity: settings.opacity,
  };

  return (
    <div className={`widget-viewport ${inTauri ? "in-tauri" : "in-browser"}`}>
      <div
        ref={cardRef}
        className={`weather-card ${expanded ? "is-expanded" : "is-compact"} ${
          theme.isDark ? "is-dark" : "is-light"
        } ${settings.locked ? "is-locked" : ""}`}
        style={cardStyle}
        onPointerDown={handleDragStart}
      >
        <AmbientEffects mood={activeMood} />

        {/* Subtle Top Bar */}
        <div className="card-topbar">
          <button
            type="button"
            className="city-pill"
            onClick={(e) => {
              e.stopPropagation();
              handleOpenCitySearch();
            }}
            onPointerDown={(e) => e.stopPropagation()}
            title="点击切换城市"
          >
            <MapPin size={11} />
            <span>{weather?.city.name ?? settings.city?.name ?? "定位中…"}</span>
            {previewMood && <span className="preview-dot">预览</span>}
          </button>

          <div className="topbar-actions" onPointerDown={(e) => e.stopPropagation()}>
            {settings.locked && (
              <button
                type="button"
                className="icon-btn is-pinned-indicator"
                onClick={() => void handleToggleLock()}
                title="位置已锁定，点击解锁"
              >
                <Lock size={11} />
              </button>
            )}
            <button
              type="button"
              className={`icon-btn ${showMoodPicker || previewMood ? "is-active" : ""}`}
              onClick={handleToggleMoodPicker}
              title="预览不同天气皮肤"
            >
              <Sparkles size={12} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => void loadWeatherForCity(activeCityRef.current, false)}
              title="刷新实时天气"
              disabled={loading}
            >
              <RefreshCw size={12} className={loading ? "spin" : ""} />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={() => {
                setExpanded((prev) => {
                  const next = !prev;
                  if (!next) {
                    setShowCitySearch(false);
                    setShowMoodPicker(false);
                  }
                  return next;
                });
              }}
              title={expanded ? "收起详情" : "展开预报"}
            >
              {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
            </button>
          </div>
        </div>

        {/* Hero Section: Cloudie + Temperature */}
        <div className="card-hero">
          <CloudieMascot mood={activeMood} isPoked={isPoked} onPoke={handlePoke} />

          <div className="hero-info">
            <div className="temp-row">
              <span className="temp-number">
                {weather ? `${weather.current.temp}` : "--"}
              </span>
              <span className="temp-degree">°</span>
            </div>
            <div className="condition-row">
              <span className="condition-pill">
                {previewMood
                  ? WEATHER_THEMES[previewMood].shortLabel
                  : weather?.current.description ?? "加载中"}
              </span>
              {weather && (
                <span className="minmax-text">
                  {weather.todayMin}°/{weather.todayMax}°
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Cute Tip Whisper Pill */}
        <button
          type="button"
          className="tip-pill"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((prev) => !prev);
          }}
          onPointerDown={(e) => e.stopPropagation()}
          title={expanded ? "点击收起预报" : "点击展开未来预报"}
        >
          <span className="tip-text">{tipText}</span>
        </button>

        {/* Expanded Forecast Details */}
        {expanded && weather && (
          <ExpandedForecast
            weather={weather}
            previewMood={previewMood}
            onSelectPreviewMood={setPreviewMood}
            showCitySearch={showCitySearch}
            onToggleCitySearch={setShowCitySearch}
            showMoodPicker={showMoodPicker}
            onSelectCity={(city) => void loadWeatherForCity(city, true)}
            onAutoLocate={() => void handleAutoLocate()}
            isLocating={isLocating}
            locked={settings.locked}
            pinMode={settings.pinMode}
            onToggleLock={() => void handleToggleLock()}
            onCyclePinMode={() => void handleCyclePinMode()}
          />
        )}
      </div>
    </div>
  );
};

export default App;
