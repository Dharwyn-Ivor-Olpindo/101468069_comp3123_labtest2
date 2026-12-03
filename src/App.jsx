import React, { useEffect, useRef, useState } from "react";
import SearchBar from "./components/SearchBar";
import WeatherCard from "./components/WeatherCard";
import { createCitySearchStream, fetchWeather$ } from "./services/weatherObservable";
import "./App.css";

const API_KEY = process.env.REACT_APP_OPENWEATHER_API_KEY;

function getThemeClass(weatherMain = "") {
  const key = weatherMain.toLowerCase();
  if (key.includes("clear")) return "theme-clear";
  if (key.includes("cloud")) return "theme-clouds";
  if (key.includes("rain") || key.includes("drizzle")) return "theme-rain";
  if (key.includes("snow")) return "theme-snow";
  if (key.includes("thunder")) return "theme-storm";
  return "theme-default";
}

function App() {
  const [city, setCity] = useState("Toronto");
  const [query, setQuery] = useState("Toronto");
  const [units, setUnits] = useState("metric");
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const searchStreamRef = useRef(null);
  if (!searchStreamRef.current) {
    searchStreamRef.current = createCitySearchStream(350);
  }

  useEffect(() => {
    const sub = searchStreamRef.current.debouncedCity$.subscribe((debouncedCity) => {
      setCity(debouncedCity);
    });
    return () => sub.unsubscribe();
  }, []);

  useEffect(() => {
    if (!city) return;
    if (!API_KEY) {
      setError("Missing REACT_APP_OPENWEATHER_API_KEY in .env");
      return;
    }

    setLoading(true);
    setError("");

    const requestSub = fetchWeather$(city, units, API_KEY).subscribe({
      next: (res) => {
        setWeatherData(res.data);
        setLoading(false);
      },
      error: (err) => {
        setWeatherData(null);
        setLoading(false);
        if (err.response?.status === 404) {
          setError(`City "${city}" was not found. Please check the spelling.`);
        } else if (err.response?.status === 401) {
          setError("Invalid OpenWeatherMap API key. Check your REACT_APP_OPENWEATHER_API_KEY.");
        } else {
          setError("Unable to fetch weather data right now. Please try again.");
        }
      },
    });

    return () => requestSub.unsubscribe();
  }, [city, units]);

  const handleQueryChange = (value) => {
    setQuery(value);
    searchStreamRef.current.nextCity(value);
  };

  const handleSearchSubmit = (submittedCity) => {
    setCity(submittedCity);
  };

  const handleToggleUnits = () => {
    setUnits((prev) => (prev === "metric" ? "imperial" : "metric"));
  };

  const themeClass = getThemeClass(weatherData?.weather?.[0]?.main);

  return (
    <div className={`app-shell ${themeClass}`}>
      <div className="app-container">
        <header className="app-header">
          <h1>Atmospheric Weather Dashboard</h1>
          <p className="app-subtitle">
            Real-time weather powered by OpenWeatherMap, React &amp; RxJS
          </p>
        </header>

        <SearchBar
          query={query}
          onQueryChange={handleQueryChange}
          onSearchSubmit={handleSearchSubmit}
          units={units}
          onToggleUnits={handleToggleUnits}
          loading={loading}
        />

        {loading && <div className="status-banner">Loading weather data...</div>}
        {error && <div className="status-banner error-banner">{error}</div>}

        {!loading && !error && <WeatherCard weather={weatherData} units={units} />}
      </div>
    </div>
  );
}

export default App;
