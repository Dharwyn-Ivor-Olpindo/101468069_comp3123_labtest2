import React from "react";

const QUICK_CITIES = ["Toronto", "Vancouver", "New York", "Tokyo", "London"];

function SearchBar({ query, onQueryChange, onSearchSubmit, units, onToggleUnits, loading }) {
  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (query.trim()) {
      onSearchSubmit(query.trim());
    }
  };

  return (
    <section className="search-panel" aria-label="City Weather Search">
      <form onSubmit={handleFormSubmit} className="search-form">
        <input
          type="text"
          className="search-input"
          placeholder="Enter city name (e.g., Toronto)..."
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          aria-label="City name"
        />
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
        <button
          type="button"
          className="btn-secondary"
          onClick={onToggleUnits}
          title="Toggle temperature units"
        >
          {units === "metric" ? "°C → °F" : "°F → °C"}
        </button>
      </form>

      <div className="quick-cities">
        {QUICK_CITIES.map((city) => (
          <button
            key={city}
            type="button"
            className="chip-btn"
            onClick={() => {
              onQueryChange(city);
              onSearchSubmit(city);
            }}
          >
            {city}
          </button>
        ))}
      </div>
    </section>
  );
}

export default SearchBar;