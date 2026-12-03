import React from "react";

function WeatherCard({ weather, units }) {
  if (!weather) return null;

  const tempUnit = units === "metric" ? "°C" : "°F";
  const speedUnit = units === "metric" ? "m/s" : "mph";

  const condition = weather.weather?.[0];
  const iconCode = condition?.icon || "01d";
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;

  const formatLocalTime = (unixSec, timezoneOffsetSec = 0) => {
    if (!unixSec) return "N/A";
    const localMs = (unixSec + timezoneOffsetSec) * 1000;
    return new Date(localMs).toUTCString().replace("GMT", "").trim();
  };

  const formatClock = (unixSec, timezoneOffsetSec = 0) => {
    if (!unixSec) return "N/A";
    const localMs = (unixSec + timezoneOffsetSec) * 1000;
    const d = new Date(localMs);
    return d.toUTCString().slice(17, 22);
  };

  const visibilityKm =
    typeof weather.visibility === "number"
      ? `${(weather.visibility / 1000).toFixed(1)} km`
      : "N/A";

  return (
    <article className="weather-card">
      <div className="weather-main-left">
        <p className="weather-date">
          {formatLocalTime(weather.dt, weather.timezone)}
        </p>
        <h2 className="weather-location">
          {weather.name}
          {weather.sys?.country ? `, ${weather.sys.country}` : ""}
        </h2>

        <div className="weather-temp-row">
          <img
            src={iconUrl}
            alt={condition?.description || "Weather icon"}
            className="weather-icon"
          />
          <span className="weather-temp">
            {Math.round(weather.main.temp)}
            {tempUnit}
          </span>
        </div>

        <p className="weather-condition">
          <strong>{condition?.main}</strong> — {condition?.description}
        </p>
      </div>

      <div className="weather-metrics-grid">
        <div className="metric-item">
          <span className="metric-label">Feels Like</span>
          <span className="metric-value">
            {Math.round(weather.main.feels_like)}
            {tempUnit}
          </span>
        </div>

        <div className="metric-item">
          <span className="metric-label">Humidity</span>
          <span className="metric-value">{weather.main.humidity}%</span>
        </div>

        <div className="metric-item">
          <span className="metric-label">Wind</span>
          <span className="metric-value">
            {weather.wind?.speed} {speedUnit}
            {typeof weather.wind?.deg === "number" ? ` (${weather.wind.deg}°)` : ""}
          </span>
        </div>

        <div className="metric-item">
          <span className="metric-label">Pressure</span>
          <span className="metric-value">{weather.main.pressure} hPa</span>
        </div>

        <div className="metric-item">
          <span className="metric-label">Cloudiness</span>
          <span className="metric-value">
            {typeof weather.clouds?.all === "number" ? `${weather.clouds.all}%` : "N/A"}
          </span>
        </div>

        <div className="metric-item">
          <span className="metric-label">Visibility</span>
          <span className="metric-value">{visibilityKm}</span>
        </div>

        <div className="metric-item">
          <span className="metric-label">Sunrise / Sunset</span>
          <span className="metric-value">
            {formatClock(weather.sys?.sunrise, weather.timezone)} /{" "}
            {formatClock(weather.sys?.sunset, weather.timezone)}
          </span>
        </div>

        <div className="metric-item">
          <span className="metric-label">Min / Max</span>
          <span className="metric-value">
            {Math.round(weather.main.temp_min)}
            {tempUnit} / {Math.round(weather.main.temp_max)}
            {tempUnit}
          </span>
        </div>
      </div>
    </article>
  );
}

export default WeatherCard;