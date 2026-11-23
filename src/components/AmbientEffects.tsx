import React from "react";
import { WeatherMood } from "../types/weather";

interface AmbientEffectsProps {
  mood: WeatherMood;
}

const RAIN_DROPS = [
  { left: "10%", delay: "0s", duration: "1.1s" },
  { left: "22%", delay: "0.35s", duration: "0.95s" },
  { left: "36%", delay: "0.7s", duration: "1.15s" },
  { left: "50%", delay: "0.2s", duration: "1.0s" },
  { left: "64%", delay: "0.55s", duration: "0.9s" },
  { left: "78%", delay: "0.15s", duration: "1.08s" },
  { left: "90%", delay: "0.65s", duration: "0.96s" },
];

const SNOW_FLAKES = [
  { left: "8%", delay: "0s", duration: "4.6s", size: 6 },
  { left: "21%", delay: "1.2s", duration: "5.2s", size: 5 },
  { left: "34%", delay: "0.5s", duration: "4.2s", size: 7 },
  { left: "48%", delay: "2.1s", duration: "5.5s", size: 5 },
  { left: "63%", delay: "0.9s", duration: "4.8s", size: 6 },
  { left: "76%", delay: "1.8s", duration: "5.0s", size: 4 },
  { left: "89%", delay: "0.3s", duration: "4.4s", size: 6 },
];

const STARS = [
  { top: "14%", left: "14%", delay: "0s", size: 5 },
  { top: "24%", left: "78%", delay: "0.8s", size: 6 },
  { top: "12%", left: "56%", delay: "1.5s", size: 4 },
  { top: "38%", left: "90%", delay: "0.4s", size: 5 },
  { top: "62%", left: "10%", delay: "1.9s", size: 4 },
  { top: "52%", left: "84%", delay: "1.1s", size: 4 },
];

export const AmbientEffects: React.FC<AmbientEffectsProps> = ({ mood }) => {
  return (
    <div className="ambient-layer" aria-hidden="true">
      {mood === "sunny" && (
        <>
          <div className="ambient-sun-glow" />
          <span className="ambient-sparkle s1" />
          <span className="ambient-sparkle s2" />
          <span className="ambient-sparkle s3" />
        </>
      )}

      {mood === "clear-night" && (
        <>
          {STARS.map((st, idx) => (
            <span
              key={idx}
              className="ambient-star"
              style={{
                top: st.top,
                left: st.left,
                width: st.size,
                height: st.size,
                animationDelay: st.delay,
              }}
            />
          ))}
        </>
      )}

      {(mood === "partly-cloudy" || mood === "cloudy") && (
        <>
          <div className="ambient-puff p1" />
          <div className="ambient-puff p2" />
        </>
      )}

      {(mood === "rain" || mood === "storm") && (
        <>
          {mood === "storm" && <div className="ambient-lightning-flash" />}
          {RAIN_DROPS.map((drop, idx) => (
            <span
              key={idx}
              className={`ambient-raindrop ${mood === "storm" ? "is-storm" : ""}`}
              style={{
                left: drop.left,
                animationDelay: drop.delay,
                animationDuration: drop.duration,
              }}
            />
          ))}
        </>
      )}

      {mood === "snow" && (
        <>
          {SNOW_FLAKES.map((flake, idx) => (
            <span
              key={idx}
              className="ambient-snowflake"
              style={{
                left: flake.left,
                width: flake.size,
                height: flake.size,
                animationDelay: flake.delay,
                animationDuration: flake.duration,
              }}
            />
          ))}
        </>
      )}

      {mood === "fog" && (
        <>
          <div className="ambient-mist m1" />
          <div className="ambient-mist m2" />
        </>
      )}
    </div>
  );
};
