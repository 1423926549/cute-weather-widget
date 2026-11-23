import React from "react";
import { WeatherMood } from "../types/weather";

interface CloudieMascotProps {
  mood: WeatherMood;
  isPoked: boolean;
  onPoke: () => void;
}

const BODY_COLORS: Record<
  WeatherMood,
  { top: string; bottom: string; stroke: string; cheek: string; shadow: string }
> = {
  sunny: {
    top: "#FFFFFF",
    bottom: "#FFF3DC",
    stroke: "#F4D6B0",
    cheek: "#FF98A8",
    shadow: "rgba(232, 152, 74, 0.22)",
  },
  "clear-night": {
    top: "#F6F3FF",
    bottom: "#DDD9FA",
    stroke: "#C3BCEE",
    cheek: "#FFA1C4",
    shadow: "rgba(18, 19, 58, 0.34)",
  },
  "partly-cloudy": {
    top: "#FFFFFF",
    bottom: "#E7F4FF",
    stroke: "#C7E2FA",
    cheek: "#FF9EB5",
    shadow: "rgba(86, 150, 212, 0.2)",
  },
  cloudy: {
    top: "#FAFBFD",
    bottom: "#E2E7F4",
    stroke: "#C8D0E4",
    cheek: "#F8A2B8",
    shadow: "rgba(102, 114, 146, 0.22)",
  },
  rain: {
    top: "#F8FCFF",
    bottom: "#D9ECFC",
    stroke: "#B8D7F4",
    cheek: "#FF9CB5",
    shadow: "rgba(62, 112, 174, 0.24)",
  },
  storm: {
    top: "#EAE8FA",
    bottom: "#C9C6EA",
    stroke: "#ABA6DA",
    cheek: "#FF96B8",
    shadow: "rgba(24, 22, 62, 0.36)",
  },
  snow: {
    top: "#FFFFFF",
    bottom: "#E9F5FF",
    stroke: "#CBE3FA",
    cheek: "#FF96AD",
    shadow: "rgba(104, 154, 206, 0.22)",
  },
  fog: {
    top: "#FBFEFE",
    bottom: "#E1EEEF",
    stroke: "#C2D8DA",
    cheek: "#FF9FB3",
    shadow: "rgba(96, 124, 130, 0.2)",
  },
};

export const CloudieMascot: React.FC<CloudieMascotProps> = ({ mood, isPoked, onPoke }) => {
  const palette = BODY_COLORS[mood];
  const gradId = `cloudie-body-${mood}`;
  const sunGradId = `cloudie-sun-${mood}`;

  const renderEyes = () => {
    if (isPoked) {
      return (
        <g stroke="#4B384C" strokeWidth="2.7" strokeLinecap="round" fill="none">
          <path d="M40 60 Q45 54 50 60" />
          <path d="M68 60 Q73 54 78 60" />
          <path d="M55 64 Q59 69 63 64" strokeWidth="2.3" />
        </g>
      );
    }

    if (mood === "clear-night") {
      return (
        <g stroke="#4B384C" strokeWidth="2.4" strokeLinecap="round" fill="none">
          <path d="M41 59 Q45 63.5 49 59" />
          <path d="M69 59 Q73 63.5 77 59" />
          <circle cx="59" cy="65.5" r="2" fill="#E88AA8" stroke="none" />
        </g>
      );
    }

    if (mood === "storm") {
      return (
        <g>
          {/* Cute determined eyebrows */}
          <path
            d="M40 53 L50 56"
            stroke="#4B384C"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <path
            d="M78 53 L68 56"
            stroke="#4B384C"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <g className="cloudie-eyes-blink">
            <circle cx="45" cy="60" r="3.8" fill="#4B384C" />
            <circle cx="43.8" cy="58.6" r="1.4" fill="#FFFFFF" />
            <circle cx="73" cy="60" r="3.8" fill="#4B384C" />
            <circle cx="71.8" cy="58.6" r="1.4" fill="#FFFFFF" />
          </g>
          {/* Puffed cute 'w' mouth */}
          <path
            d="M54 66 Q56.5 63.5 59 66 Q61.5 63.5 64 66"
            stroke="#4B384C"
            strokeWidth="2.1"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      );
    }

    if (mood === "fog") {
      return (
        <g>
          <g className="cloudie-eyes-blink">
            <circle cx="45" cy="56" r="4.1" fill="#4B384C" />
            <circle cx="43.6" cy="54.4" r="1.5" fill="#FFFFFF" />
            <circle cx="73" cy="56" r="4.1" fill="#4B384C" />
            <circle cx="71.6" cy="54.4" r="1.5" fill="#FFFFFF" />
          </g>
          {/* Pastel mint cute face mask */}
          <path
            d="M35 61 L44 63 M83 61 L74 63"
            stroke="#A5DDD2"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <rect
            x="43"
            y="60"
            width="32"
            height="16"
            rx="7"
            fill="#E3FAF5"
            stroke="#93D9CA"
            strokeWidth="1.6"
          />
          {/* Tiny bear paw print on mask */}
          <circle cx="59" cy="69.5" r="2.3" fill="#6AC4B2" />
          <circle cx="55.3" cy="66.2" r="1.15" fill="#6AC4B2" />
          <circle cx="59" cy="65.2" r="1.15" fill="#6AC4B2" />
          <circle cx="62.7" cy="66.2" r="1.15" fill="#6AC4B2" />
        </g>
      );
    }

    return (
      <g>
        <g className="cloudie-eyes-blink">
          <ellipse cx="45" cy="59" rx="3.9" ry="4.2" fill="#4B384C" />
          <circle cx="43.7" cy="57.4" r="1.45" fill="#FFFFFF" />
          <circle cx="46.3" cy="60.4" r="0.7" fill="#FFFFFF" />

          <ellipse cx="73" cy="59" rx="3.9" ry="4.2" fill="#4B384C" />
          <circle cx="71.7" cy="57.4" r="1.45" fill="#FFFFFF" />
          <circle cx="74.3" cy="60.4" r="0.7" fill="#FFFFFF" />
        </g>

        {mood === "sunny" ? (
          <path
            d="M54 63.5 Q59 69.5 64 63.5"
            stroke="#4B384C"
            strokeWidth="2.3"
            strokeLinecap="round"
            fill="none"
          />
        ) : (
          <path
            d="M55 64.5 Q59 68 63 64.5"
            stroke="#4B384C"
            strokeWidth="2.2"
            strokeLinecap="round"
            fill="none"
          />
        )}
      </g>
    );
  };

  return (
    <button
      type="button"
      className={`cloudie-stage ${isPoked ? "is-poked" : ""}`}
      onClick={(e) => {
        e.stopPropagation();
        onPoke();
      }}
      onPointerDown={(e) => e.stopPropagation()}
      title="戳一戳小云宝～"
      aria-label="戳一戳小云宝"
    >
      {isPoked && (
        <span className="cloudie-poke-heart" aria-hidden="true">
          {mood === "clear-night" ? "⭐" : mood === "snow" ? "❄️" : "💖"}
        </span>
      )}

      <svg
        viewBox="0 0 120 108"
        className="cloudie-svg"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={gradId} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor={palette.top} />
            <stop offset="100%" stopColor={palette.bottom} />
          </linearGradient>
          <radialGradient id={sunGradId} cx="40%" cy="35%" r="65%">
            <stop offset="0%" stopColor="#FFF099" />
            <stop offset="65%" stopColor="#FFC847" />
            <stop offset="100%" stopColor="#FFA93B" />
          </radialGradient>
        </defs>

        {/* Ground soft float shadow */}
        <ellipse
          cx="59"
          cy="97"
          rx="32"
          ry="6"
          fill={palette.shadow}
          className="cloudie-shadow"
        />

        {/* Back layer weather props */}
        {(mood === "sunny" || mood === "partly-cloudy") && (
          <g
            transform={mood === "sunny" ? "translate(83, 28)" : "translate(32, 31) scale(0.84)"}
            className="cloudie-sun-group"
          >
            <g className="cloudie-sun-rays" stroke="#FFB830" strokeWidth="3" strokeLinecap="round">
              <line x1="0" y1="-22" x2="0" y2="-17" />
              <line x1="0" y1="17" x2="0" y2="22" />
              <line x1="-22" y1="0" x2="-17" y2="0" />
              <line x1="17" y1="0" x2="22" y2="0" />
              <line x1="-15.5" y1="-15.5" x2="-12" y2="-12" />
              <line x1="12" y1="12" x2="15.5" y2="15.5" />
              <line x1="15.5" y1="-15.5" x2="12" y2="-12" />
              <line x1="-12" y1="12" x2="-15.5" y2="15.5" />
            </g>
            <circle cx="0" cy="0" r="13.5" fill={`url(#${sunGradId})`} />
            <circle cx="-4" cy="-4" r="3.5" fill="rgba(255,255,255,0.45)" />
          </g>
        )}

        {mood === "partly-cloudy" && (
          <g className="cloudie-mini-buddy" transform="translate(88, 66)">
            <path
              d="M-12 6 C-15 6 -17 3 -15 0 C-14 -3 -10 -4 -8 -2 C-6 -7 2 -8 5 -3 C9 -3 12 0 11 4 C10 6 8 6 5 6 Z"
              fill="#FFFFFF"
              stroke="#CBE4FA"
              strokeWidth="1.4"
            />
            <circle cx="-4" cy="1.5" r="1.1" fill="#4B384C" />
            <circle cx="2" cy="1.5" r="1.1" fill="#4B384C" />
          </g>
        )}

        {/* Main floating Cloudie group */}
        <g className="cloudie-float">
          {/* Rain umbrella behind/above head */}
          {mood === "rain" && (
            <g transform="translate(64, 11) rotate(10)">
              {/* Handle */}
              <path
                d="M0 16 L0 44 Q0 49 -5 49 Q-9 49 -9 45"
                stroke="#8D6346"
                strokeWidth="2.8"
                strokeLinecap="round"
                fill="none"
              />
              {/* Yellow umbrella dome */}
              <path
                d="M-28 19 C-27 1 -13 -5 0 -5 C13 -5 27 1 28 19 Q19 14 10 19 Q0 14 -10 19 Q-19 14 -28 19 Z"
                fill="#FFD54F"
                stroke="#F4B223"
                strokeWidth="1.8"
              />
              {/* Umbrella top nub & white highlight */}
              <circle cx="0" cy="-7" r="2.6" fill="#F4B223" />
              <path
                d="M-15 5 Q-8 -1 0 1"
                stroke="rgba(255,255,255,0.65)"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            </g>
          )}

          {/* Storm lightning hairpin */}
          {mood === "storm" && (
            <g className="cloudie-bolt-glow" transform="translate(68, 12) rotate(8)">
              <polygon
                points="4,0 -5,14 2,14 -2,27 11,11 4,11"
                fill="#FFE14D"
                stroke="#F59E0B"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
            </g>
          )}

          {/* Fluffy Cloudie Silhouette */}
          <path
            d="
              M 32 81
              C 19 81, 14 70, 18 60
              C 15 50, 23 39, 34 40
              C 38 26, 56 21, 68 30
              C 78 24, 93 32, 92 45
              C 103 48, 106 61, 100 71
              C 96 78, 88 81, 79 81
              Z
            "
            fill={`url(#${gradId})`}
            stroke={palette.stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />

          {/* Soft glossy top highlight */}
          <path
            d="M 41 37 C 46 30, 58 29, 64 34"
            stroke="rgba(255, 255, 255, 0.9)"
            strokeWidth="4"
            strokeLinecap="round"
            fill="none"
          />
          <circle cx="33" cy="45" r="2.4" fill="rgba(255,255,255,0.8)" />

          {/* Cute tiny paws */}
          <ellipse
            cx="37"
            cy="77"
            rx="6.2"
            ry="4.2"
            fill={palette.top}
            stroke={palette.stroke}
            strokeWidth="1.8"
          />
          <ellipse
            cx="81"
            cy="77"
            rx="6.2"
            ry="4.2"
            fill={palette.top}
            stroke={palette.stroke}
            strokeWidth="1.8"
          />

          {/* Rosy blush cheeks */}
          <ellipse
            cx="35"
            cy="64.5"
            rx={isPoked ? 6.4 : 5.4}
            ry={isPoked ? 4.2 : 3.5}
            fill={palette.cheek}
            opacity={isPoked ? 0.85 : 0.62}
          />
          <ellipse
            cx="83"
            cy="64.5"
            rx={isPoked ? 6.4 : 5.4}
            ry={isPoked ? 4.2 : 3.5}
            fill={palette.cheek}
            opacity={isPoked ? 0.85 : 0.62}
          />

          {/* Expressive face */}
          {renderEyes()}

          {/* Nightcap & cuddling crescent moon */}
          {mood === "clear-night" && (
            <g>
              {/* Starry nightcap */}
              <path
                d="M42 33 C46 15, 68 12, 82 24 C73 25, 67 28, 66 34 Z"
                fill="#5E6AD2"
                stroke="#3E49A8"
                strokeWidth="1.6"
                strokeLinejoin="round"
              />
              <path
                d="M39 34 Q55 29 70 35"
                stroke="#FFF7D6"
                strokeWidth="5.2"
                strokeLinecap="round"
                fill="none"
              />
              <circle cx="83" cy="24" r="4.5" fill="#FFF2B2" stroke="#EAB308" strokeWidth="1.2" />
              {/* Tiny glowing crescent moon */}
              <path
                d="M84 68 A9.5 9.5 0 1 0 94 79 A7.2 7.2 0 1 1 84 68 Z"
                fill="#FFE57F"
                stroke="#F5B727"
                strokeWidth="1.2"
              />
              {/* Floating zZ */}
              <text
                x="88"
                y="40"
                fontSize="10"
                fontWeight="700"
                fill="#FFEAA7"
                className="cloudie-zzz"
              >
                z
              </text>
              <text
                x="96"
                y="31"
                fontSize="12"
                fontWeight="700"
                fill="#FFF4C7"
                className="cloudie-zzz-2"
              >
                Z
              </text>
            </g>
          )}

          {/* Cozy red knit scarf for Snow */}
          {mood === "snow" && (
            <g>
              {/* Scarf dangling tail */}
              <path
                d="M66 74 L76 89 L67 92 L59 77 Z"
                fill="#F05A72"
                stroke="#D43F59"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <line x1="65" y1="84" x2="73" y2="82" stroke="#FFE6EA" strokeWidth="2" />
              {/* Scarf wrap */}
              <path
                d="M32 72 Q59 81 86 72 Q88 79 83 82 Q59 89 35 82 Q30 79 32 72 Z"
                fill="#FF6B81"
                stroke="#D43F59"
                strokeWidth="1.6"
              />
              <path
                d="M44 76 L43 83 M59 78 L59 85 M74 76 L75 83"
                stroke="#FFE6EA"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </g>
          )}

          {/* Sunny cute tiny sparkle sprout on top */}
          {mood === "sunny" && (
            <g transform="translate(56, 23)">
              <path d="M0 4 Q2 -3 7 -5 Q4 1 0 4 Z" fill="#8CD790" stroke="#5FB765" strokeWidth="1.1" />
              <path d="M0 4 Q-4 -2 -8 -3 Q-4 2 0 4 Z" fill="#A5E5A8" stroke="#5FB765" strokeWidth="1.1" />
            </g>
          )}
        </g>
      </svg>
    </button>
  );
};

interface MiniWeatherIconProps {
  mood: WeatherMood;
  size?: number;
}

export const MiniWeatherIcon: React.FC<MiniWeatherIconProps> = ({ mood, size = 24 }) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      {mood === "sunny" && (
        <g>
          <g stroke="#FFB02E" strokeWidth="2.2" strokeLinecap="round">
            <line x1="16" y1="3" x2="16" y2="6" />
            <line x1="16" y1="26" x2="16" y2="29" />
            <line x1="3" y1="16" x2="6" y2="16" />
            <line x1="26" y1="16" x2="29" y2="16" />
            <line x1="6.8" y1="6.8" x2="9" y2="9" />
            <line x1="23" y1="23" x2="25.2" y2="25.2" />
            <line x1="25.2" y1="6.8" x2="23" y2="9" />
            <line x1="9" y1="23" x2="6.8" y2="25.2" />
          </g>
          <circle cx="16" cy="16" r="7" fill="#FFD152" stroke="#F59E0B" strokeWidth="1.4" />
        </g>
      )}

      {mood === "clear-night" && (
        <g>
          <path
            d="M19.5 7.5 A8.5 8.5 0 1 0 24.5 20.5 A6.6 6.6 0 1 1 19.5 7.5 Z"
            fill="#FFE27A"
            stroke="#F4B63F"
            strokeWidth="1.3"
          />
          <circle cx="24" cy="9" r="1.6" fill="#FFF3B0" />
          <circle cx="26.5" cy="14" r="1.1" fill="#FFF3B0" />
        </g>
      )}

      {mood === "partly-cloudy" && (
        <g>
          <circle cx="11.5" cy="12" r="5.2" fill="#FFD152" stroke="#F59E0B" strokeWidth="1.2" />
          <path
            d="M9 24 C6 24 5 21 6.5 19 C6.5 16.5 9 15 11.2 15.8 C12.5 12.5 17.5 12 19.5 14.8 C22.8 14.5 25.5 17 25 20.2 C24.7 22.5 23 24 20.5 24 Z"
            fill="#FFFFFF"
            stroke="#B6D6F4"
            strokeWidth="1.5"
          />
        </g>
      )}

      {mood === "cloudy" && (
        <g>
          <path
            d="M8 23 C5.2 23 4 20 5.5 17.5 C5.8 15 8.5 13.5 10.8 14.2 C12.4 10.5 18 10 20.5 13.2 C24.2 13 27 15.8 26.4 19.2 C26 21.6 24 23 21.2 23 Z"
            fill="#EFF3FB"
            stroke="#B8C3DC"
            strokeWidth="1.6"
          />
        </g>
      )}

      {mood === "rain" && (
        <g>
          <path
            d="M8 19.5 C5.5 19.5 4.5 16.8 6 14.8 C6.4 12.5 8.8 11.2 11 11.8 C12.5 8.5 17.6 8 20 11 C23.5 10.8 26 13.2 25.5 16.2 C25.1 18.2 23.4 19.5 21 19.5 Z"
            fill="#E8F4FF"
            stroke="#9FC6EC"
            strokeWidth="1.5"
          />
          <line x1="11" y1="22.5" x2="9.5" y2="26.5" stroke="#5AA3F2" strokeWidth="2" strokeLinecap="round" />
          <line x1="16" y1="22.5" x2="14.5" y2="27.2" stroke="#5AA3F2" strokeWidth="2" strokeLinecap="round" />
          <line x1="21" y1="22.5" x2="19.5" y2="26.5" stroke="#5AA3F2" strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {mood === "storm" && (
        <g>
          <path
            d="M8 18.5 C5.5 18.5 4.5 16 6 14 C6.4 11.8 8.8 10.5 11 11 C12.5 7.8 17.6 7.4 20 10.4 C23.5 10.2 26 12.5 25.5 15.5 C25.1 17.4 23.4 18.5 21 18.5 Z"
            fill="#D8D5F2"
            stroke="#9D97D4"
            strokeWidth="1.5"
          />
          <polygon
            points="16.5,18 12.5,24 16,24 14.5,29 20.5,22 17,22"
            fill="#FFE047"
            stroke="#F59E0B"
            strokeWidth="1"
            strokeLinejoin="round"
          />
        </g>
      )}

      {mood === "snow" && (
        <g>
          <path
            d="M8 19 C5.5 19 4.5 16.5 6 14.5 C6.4 12.2 8.8 11 11 11.5 C12.5 8.2 17.6 7.8 20 10.8 C23.5 10.6 26 13 25.5 16 C25.1 17.9 23.4 19 21 19 Z"
            fill="#FFFFFF"
            stroke="#B9D9F7"
            strokeWidth="1.5"
          />
          <circle cx="11" cy="24" r="1.8" fill="#8BC4FA" />
          <circle cx="16" cy="26" r="1.8" fill="#8BC4FA" />
          <circle cx="21" cy="24" r="1.8" fill="#8BC4FA" />
        </g>
      )}

      {mood === "fog" && (
        <g>
          <path
            d="M8.5 17.5 C6 17.5 5 15 6.5 13.2 C6.9 11 9.2 10 11.2 10.5 C12.6 7.5 17.4 7.2 19.6 10 C22.8 9.8 25 12 24.6 14.8 C24.3 16.5 22.8 17.5 20.6 17.5 Z"
            fill="#F2F8F8"
            stroke="#B4D2D4"
            strokeWidth="1.5"
          />
          <line x1="7" y1="21.5" x2="25" y2="21.5" stroke="#98BEC2" strokeWidth="2.1" strokeLinecap="round" />
          <line x1="10" y1="25.5" x2="22" y2="25.5" stroke="#98BEC2" strokeWidth="2.1" strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
};
