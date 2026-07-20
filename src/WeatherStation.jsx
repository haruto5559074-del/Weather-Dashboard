import React, { useState, useEffect, useRef, useCallback } from "react";

/* ---------------------------------------------------------
   STATION READOUT — a weather dashboard styled like an
   analog meteorological instrument panel / ship's log.
--------------------------------------------------------- */

const INK = "#eef1f4";
const INK_DIM = "#8b96a3";
const BG = "#10151c";
const PANEL = "#161d26";
const GRID = "#28323e";
const WARM = "#e6a445";
const COOL = "#5fb0c7";
const RED = "#d9694f";

const WMO = {
  0: { label: "Clear sky", icon: "sun", warm: true },
  1: { label: "Mostly clear", icon: "partly", warm: true },
  2: { label: "Partly cloudy", icon: "partly", warm: true },
  3: { label: "Overcast", icon: "cloud", warm: false },
  45: { label: "Fog", icon: "fog", warm: false },
  48: { label: "Rime fog", icon: "fog", warm: false },
  51: { label: "Light drizzle", icon: "drizzle", warm: false },
  53: { label: "Drizzle", icon: "drizzle", warm: false },
  55: { label: "Dense drizzle", icon: "drizzle", warm: false },
  56: { label: "Freezing drizzle", icon: "drizzle", warm: false },
  57: { label: "Freezing drizzle", icon: "drizzle", warm: false },
  61: { label: "Light rain", icon: "rain", warm: false },
  63: { label: "Rain", icon: "rain", warm: false },
  65: { label: "Heavy rain", icon: "rain", warm: false },
  66: { label: "Freezing rain", icon: "rain", warm: false },
  67: { label: "Freezing rain", icon: "rain", warm: false },
  71: { label: "Light snow", icon: "snow", warm: false },
  73: { label: "Snow", icon: "snow", warm: false },
  75: { label: "Heavy snow", icon: "snow", warm: false },
  77: { label: "Snow grains", icon: "snow", warm: false },
  80: { label: "Rain showers", icon: "rain", warm: false },
  81: { label: "Rain showers", icon: "rain", warm: false },
  82: { label: "Violent showers", icon: "rain", warm: false },
  85: { label: "Snow showers", icon: "snow", warm: false },
  86: { label: "Snow showers", icon: "snow", warm: false },
  95: { label: "Thunderstorm", icon: "storm", warm: false },
  96: { label: "Thunderstorm, hail", icon: "storm", warm: false },
  99: { label: "Thunderstorm, hail", icon: "storm", warm: false },
};
const codeInfo = (c) => WMO[c] || { label: "Unknown", icon: "cloud", warm: false };

function Icon({ type, size = 40, color = INK }) {
  const s = { stroke: color, strokeWidth: 1.4, fill: "none", strokeLinecap: "round", strokeLinejoin: "round" };
  const rays = (
    <g {...s}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <line
          key={deg}
          x1={12 + Math.cos((deg * Math.PI) / 180) * 7.5}
          y1={12 + Math.sin((deg * Math.PI) / 180) * 7.5}
          x2={12 + Math.cos((deg * Math.PI) / 180) * 9.8}
          y2={12 + Math.sin((deg * Math.PI) / 180) * 9.8}
        />
      ))}
    </g>
  );
  const body = (() => {
    switch (type) {
      case "sun":
        return (
          <>
            {rays}
            <circle cx="12" cy="12" r="5" {...s} />
          </>
        );
      case "partly":
        return (
          <>
            <circle cx="9" cy="9" r="3.6" {...s} />
            <path d="M6 18.5h11.5a3.5 3.5 0 0 0 .4-6.98A5 5 0 0 0 8.6 13" {...s} />
          </>
        );
      case "cloud":
        return <path d="M4.5 18.5h13.2a3.6 3.6 0 0 0 .5-7.16A5.6 5.6 0 0 0 7.4 12.9a3.8 3.8 0 0 0-2.9 5.6" {...s} />;
      case "fog":
        return (
          <g {...s}>
            <path d="M4.5 15h13.2a3.6 3.6 0 0 0 .5-7.16A5.6 5.6 0 0 0 7.4 9.4" />
            <line x1="4" y1="19" x2="20" y2="19" />
            <line x1="6" y1="21.5" x2="18" y2="21.5" />
          </g>
        );
      case "drizzle":
        return (
          <g {...s}>
            <path d="M4.5 13h13.2a3.6 3.6 0 0 0 .5-7.16A5.6 5.6 0 0 0 7.4 6.9a3.8 3.8 0 0 0-2.9 5.6" />
            <line x1="8" y1="18" x2="7" y2="20.2" />
            <line x1="12" y1="18" x2="11" y2="20.2" />
            <line x1="16" y1="18" x2="15" y2="20.2" />
          </g>
        );
      case "rain":
        return (
          <g {...s}>
            <path d="M4.5 12.5h13.2a3.6 3.6 0 0 0 .5-7.16A5.6 5.6 0 0 0 7.4 6.4a3.8 3.8 0 0 0-2.9 5.6" />
            <line x1="7.5" y1="17.5" x2="6" y2="21.5" />
            <line x1="12" y1="17.5" x2="10.5" y2="21.5" />
            <line x1="16.5" y1="17.5" x2="15" y2="21.5" />
          </g>
        );
      case "snow":
        return (
          <g {...s}>
            <path d="M4.5 12.5h13.2a3.6 3.6 0 0 0 .5-7.16A5.6 5.6 0 0 0 7.4 6.4a3.8 3.8 0 0 0-2.9 5.6" />
            {[7, 12, 17].map((x) => (
              <g key={x} transform={`translate(${x} 20)`}>
                <line x1="-1.8" y1="0" x2="1.8" y2="0" />
                <line x1="-0.9" y1="-1.6" x2="0.9" y2="1.6" />
                <line x1="0.9" y1="-1.6" x2="-0.9" y2="1.6" />
              </g>
            ))}
          </g>
        );
      case "storm":
        return (
          <g {...s}>
            <path d="M4.5 11.5h13.2a3.6 3.6 0 0 0 .5-7.16A5.6 5.6 0 0 0 7.4 5.4a3.8 3.8 0 0 0-2.9 5.6" />
            <path d="M13 15.5 9.5 20h3l-1.2 3.2 4.7-5.7h-3.2Z" fill={color} stroke="none" />
          </g>
        );
      default:
        return null;
    }
  })();
  return (
    <svg width={size} height={size} viewBox="0 0 24 24">
      {body}
    </svg>
  );
}

function pad(n) {
  return String(n).padStart(2, "0");
}

async function geocode(name) {
  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1&language=en&format=json`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("network");
  const data = await res.json();
  if (!data.results || data.results.length === 0) throw new Error("notfound");
  return data.results[0];
}

async function getForecast(lat, lon) {
  const url =
    `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}` +
    `&current=temperature_2m,relative_humidity_2m,weathercode,wind_speed_10m` +
    `&daily=weathercode,temperature_2m_max,temperature_2m_min` +
    `&timezone=auto&forecast_days=3`;
  const res = await fetch(url);
  if (!res.ok) throw new Error("network");
  return res.json();
}

export default function WeatherStation() {
  const [query, setQuery] = useState("Tokyo");
  const [status, setStatus] = useState("idle"); // idle | loading | error | ready
  const [errMsg, setErrMsg] = useState("");
  const [place, setPlace] = useState(null);
  const [weather, setWeather] = useState(null);
  const [clock, setClock] = useState(new Date());
  const inputRef = useRef(null);

  const run = useCallback(async (name) => {
    if (!name || !name.trim()) return;
    setStatus("loading");
    setErrMsg("");
    try {
      const geo = await geocode(name.trim());
      const fc = await getForecast(geo.latitude, geo.longitude);
      setPlace(geo);
      setWeather(fc);
      setStatus("ready");
    } catch (e) {
      setWeather(null);
      setPlace(null);
      if (e.message === "notfound") {
        setErrMsg(`No station matches "${name.trim()}". Check the spelling, or try a nearby larger city.`);
      } else {
        setErrMsg("Couldn't reach the weather network. Check your connection and try again.");
      }
      setStatus("error");
    }
  }, []);

  useEffect(() => {
    run("Tokyo");
  }, [run]);

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000 * 30);
    return () => clearInterval(t);
  }, []);

  const onSubmit = (e) => {
    e.preventDefault();
    run(query);
  };

  const current = weather?.current;
  const daily = weather?.daily;
  const info = current ? codeInfo(current.weathercode) : null;

  // build a barograph-style trace from the 3-day highs/lows
  const trace = (() => {
    if (!daily) return null;
    const highs = daily.temperature_2m_max;
    const lows = daily.temperature_2m_min;
    const all = [...highs, ...lows];
    const min = Math.min(...all) - 2;
    const max = Math.max(...all) + 2;
    const W = 280,
      H = 90,
      pad = 18;
    const xFor = (i) => pad + (i * (W - pad * 2)) / 2;
    const yFor = (v) => H - 14 - ((v - min) / (max - min || 1)) * (H - 30);
    const highPts = highs.map((v, i) => [xFor(i), yFor(v)]);
    const lowPts = lows.map((v, i) => [xFor(i), yFor(v)]);
    const toPath = (pts) => pts.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
    return { W, H, pad, highPts, lowPts, pathHigh: toPath(highPts), pathLow: toPath(lowPts) };
  })();

  const dayLabel = (iso, i) => {
    if (i === 0) return "TODAY";
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("en-US", { weekday: "short" }).toUpperCase();
  };

  return (
    <div
      style={{
        fontFamily: "'Inter', system-ui, sans-serif",
        background: BG,
        color: INK,
        minHeight: 560,
        padding: "28px 22px 34px",
        borderRadius: 4,
        position: "relative",
        overflow: "hidden",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;500;700&family=Inter:wght@400;500;600&display=swap');
        .ws-input::placeholder { color: #5b6572; }
        .ws-input:focus { outline: none; border-color: ${WARM}; }
        .ws-btn:focus-visible, .ws-input:focus-visible { outline: 2px solid ${WARM}; outline-offset: 2px; }
        @keyframes ws-scan { 0% { transform: translateX(-100%); } 100% { transform: translateX(340%); } }
        .ws-scanbar { animation: ws-scan 1.4s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .ws-scanbar { animation: none; } }
        .ws-grid-bg {
          background-image: linear-gradient(${GRID} 1px, transparent 1px), linear-gradient(90deg, ${GRID} 1px, transparent 1px);
          background-size: 22px 22px;
        }
      `}</style>

      {/* faint instrument grid backdrop */}
      <div className="ws-grid-bg" style={{ position: "absolute", inset: 0, opacity: 0.35, pointerEvents: "none" }} />

      <div style={{ position: "relative", maxWidth: 480, margin: "0 auto" }}>
        {/* header / station id */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 20 }}>
          <div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, letterSpacing: 2, color: INK_DIM }}>
              STATION READOUT
            </div>
            <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 22, letterSpacing: 0.3 }}>
              Weather Dashboard
            </div>
          </div>
          <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: INK_DIM, textAlign: "right" }}>
            {pad(clock.getHours())}:{pad(clock.getMinutes())} LOCAL
          </div>
        </div>

        {/* search */}
        <form onSubmit={onSubmit} style={{ display: "flex", gap: 8, marginBottom: 22 }}>
          <input
            ref={inputRef}
            className="ws-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a city — e.g. Nairobi"
            style={{
              flex: 1,
              background: PANEL,
              border: `1px solid ${GRID}`,
              borderRadius: 3,
              color: INK,
              padding: "11px 12px",
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 13.5,
            }}
          />
          <button
            className="ws-btn"
            type="submit"
            style={{
              background: WARM,
              color: "#1a1207",
              border: "none",
              borderRadius: 3,
              padding: "0 18px",
              fontFamily: "'Space Grotesk', sans-serif",
              fontWeight: 700,
              fontSize: 13,
              letterSpacing: 0.3,
              cursor: "pointer",
            }}
          >
            LOCATE
          </button>
        </form>

        {/* ---- LOADING ---- */}
        {status === "loading" && (
          <div
            style={{
              border: `1px solid ${GRID}`,
              borderRadius: 4,
              padding: "34px 18px",
              textAlign: "center",
              background: PANEL,
            }}
          >
            <div
              style={{
                position: "relative",
                height: 2,
                background: GRID,
                borderRadius: 2,
                overflow: "hidden",
                marginBottom: 16,
              }}
            >
              <div className="ws-scanbar" style={{ position: "absolute", inset: 0, width: "28%", background: WARM }} />
            </div>
            <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, letterSpacing: 1.5, color: INK_DIM }}>
              ACQUIRING SIGNAL…
            </div>
          </div>
        )}

        {/* ---- ERROR ---- */}
        {status === "error" && (
          <div
            style={{
              border: `1px solid ${RED}`,
              borderRadius: 4,
              padding: "22px 18px",
              background: "rgba(217,105,79,0.08)",
            }}
          >
            <div
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: 12,
                letterSpacing: 1.5,
                color: RED,
                marginBottom: 8,
              }}
            >
              SIGNAL LOST
            </div>
            <div style={{ fontSize: 14, lineHeight: 1.5, color: INK }}>{errMsg}</div>
          </div>
        )}

        {/* ---- READY ---- */}
        {status === "ready" && place && current && (
          <>
            <div
              style={{
                border: `1px solid ${GRID}`,
                borderRadius: 4,
                background: PANEL,
                padding: "22px 20px",
                marginBottom: 16,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                  <div style={{ fontFamily: "'Space Grotesk', sans-serif", fontWeight: 700, fontSize: 20 }}>
                    {place.name}
                    {place.admin1 ? `, ${place.admin1}` : ""}
                  </div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: INK_DIM, marginTop: 3 }}>
                    {place.latitude.toFixed(2)}°, {place.longitude.toFixed(2)}° · {place.country}
                  </div>
                </div>
                <Icon type={info.icon} size={44} color={info.warm ? WARM : COOL} />
              </div>

              <div style={{ display: "flex", alignItems: "baseline", gap: 10, marginTop: 18 }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontWeight: 700, fontSize: 56, lineHeight: 1 }}>
                  {Math.round(current.temperature_2m)}°
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{info.label}</div>
                  <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: INK_DIM, marginTop: 2 }}>
                    wind {Math.round(current.wind_speed_10m)} km/h · humidity {current.relative_humidity_2m}%
                  </div>
                </div>
              </div>
            </div>

            {/* barograph trace */}
            {trace && (
              <div style={{ border: `1px solid ${GRID}`, borderRadius: 4, background: PANEL, padding: "16px 18px 10px", marginBottom: 16 }}>
                <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, letterSpacing: 1.5, color: INK_DIM, marginBottom: 6 }}>
                  3-DAY TRACE (°HIGH / °LOW)
                </div>
                <svg width="100%" viewBox={`0 0 ${trace.W} ${trace.H}`} preserveAspectRatio="none" style={{ display: "block" }}>
                  {[0.25, 0.5, 0.75].map((f) => (
                    <line key={f} x1={0} x2={trace.W} y1={trace.H * f} y2={trace.H * f} stroke={GRID} strokeWidth="1" />
                  ))}
                  <path d={trace.pathHigh} fill="none" stroke={WARM} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  <path d={trace.pathLow} fill="none" stroke={COOL} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  {trace.highPts.map((p, i) => (
                    <circle key={"h" + i} cx={p[0]} cy={p[1]} r="2.6" fill={WARM} />
                  ))}
                  {trace.lowPts.map((p, i) => (
                    <circle key={"l" + i} cx={p[0]} cy={p[1]} r="2.6" fill={COOL} />
                  ))}
                </svg>
              </div>
            )}

            {/* 3-day forecast cards */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10 }}>
              {daily.time.map((iso, i) => {
                const dInfo = codeInfo(daily.weathercode[i]);
                return (
                  <div
                    key={iso}
                    style={{
                      border: `1px solid ${GRID}`,
                      borderRadius: 4,
                      background: PANEL,
                      padding: "14px 8px",
                      textAlign: "center",
                    }}
                  >
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5, letterSpacing: 1, color: INK_DIM }}>
                      {dayLabel(iso, i)}
                    </div>
                    <div style={{ margin: "8px 0" }}>
                      <Icon type={dInfo.icon} size={30} color={dInfo.warm ? WARM : COOL} />
                    </div>
                    <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 13.5 }}>
                      <span style={{ color: WARM, fontWeight: 700 }}>{Math.round(daily.temperature_2m_max[i])}°</span>
                      <span style={{ color: INK_DIM }}> / </span>
                      <span style={{ color: COOL }}>{Math.round(daily.temperature_2m_min[i])}°</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
