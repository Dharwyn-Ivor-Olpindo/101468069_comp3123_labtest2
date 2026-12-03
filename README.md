# COMP 3123 Lab Test 2 — Atmospheric Weather Dashboard

## Project Description & Setup Steps
**Atmospheric Weather Dashboard** is a React single-page application built for **COMP 3123 (Full Stack Development I)** that displays real-time weather conditions for searched cities using `axios` and `rxjs` observables. Users can search for cities dynamically (with debounced search stream input, quick-select city buttons, or form submission), toggle between metric (`°C`, `m/s`) and imperial (`°F`, `mph`) units, view weather icons and condition descriptions, and see visual theme styling adapt to the current weather state.

### Project Structure Highlights
- `src/App.jsx`: Manages top-level React state (`city`, `query`, `units`, `weatherData`, `loading`, `error`), subscribes to RxJS search and weather observables inside `useEffect` hooks with cleanup unsubscriptions, and applies dynamic weather themes (`theme-clear`, `theme-clouds`, `theme-rain`, `theme-snow`, `theme-storm`, `theme-default`).
- `src/services/weatherObservable.js`: Implements RxJS streams (`Subject`, `defer`, `from`, `debounceTime`, `distinctUntilChanged`, `filter`, `map`, `switchMap`) and `axios` API requests to geocode cities and fetch current weather data, mapping WMO weather codes to condition labels, descriptions, and icon codes.
- `src/components/SearchBar.jsx` & `src/components/WeatherCard.jsx`: Presentational React components receiving data and event handlers via props to render search controls, unit toggles, weather icons, temperatures, and atmospheric metrics.

### Setup Steps
1. Clone the repository from GitHub and navigate into the project folder:
   ```bash
   git clone [https://github.com/Dharwyn-Ivor-Olpindo/101468069_comp3123_labtest2.git](https://github.com/Dharwyn-Ivor-Olpindo/101468069_comp3123_labtest2.git)
   cd 101468069_comp3123_labtest2