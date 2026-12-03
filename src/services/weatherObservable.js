import axios from "axios";
import { defer, from, Subject } from "rxjs";
import {
  debounceTime,
  distinctUntilChanged,
  filter,
  map,
  switchMap,
} from "rxjs/operators";

const GEO_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

function mapWmoCode(code = 0) {
  if (code === 0) return { main: "Clear", description: "clear sky", icon: "01d" };
  if (code <= 2) return { main: "Clouds", description: "partly cloudy", icon: "02d" };
  if (code === 3) return { main: "Clouds", description: "overcast clouds", icon: "04d" };
  if (code === 45 || code === 48) return { main: "Fog", description: "foggy", icon: "50d" };
  if (code >= 51 && code <= 67) return { main: "Rain", description: "drizzle / rain", icon: "10d" };
  if (code >= 71 && code <= 77) return { main: "Snow", description: "snowfall", icon: "13d" };
  if (code >= 80 && code <= 82) return { main: "Rain", description: "rain showers", icon: "09d" };
  if (code >= 95) return { main: "Thunderstorm", description: "thunderstorm", icon: "11d" };
  return { main: "Clear", description: "fair weather", icon: "01d" };
}

export function fetchWeather$(city, units = "metric") {
  return defer(() =>
    from(
      axios.get(GEO_URL, {
        params: { name: city.trim(), count: 1, language: "en", format: "json" },
      })
    ).pipe(
      switchMap((geoRes) => {
        const place = geoRes.data?.results?.[0];
        if (!place) {
          const err = new Error("City not found");
          err.response = { status: 404 };
          throw err;
        }

        const isMetric = units === "metric";
        return axios
          .get(FORECAST_URL, {
            params: {
              latitude: place.latitude,
              longitude: place.longitude,
              current:
                "temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,cloud_cover",
              temperature_unit: isMetric ? "celsius" : "fahrenheit",
              wind_speed_unit: isMetric ? "ms" : "mph",
              timezone: "auto",
            },
          })
          .then((wxRes) => {
            const cur = wxRes.data.current;
            const mapped = mapWmoCode(cur.weather_code);
            return {
              data: {
                name: place.name,
                sys: { country: place.country_code || "" },
                coord: { lat: place.latitude, lon: place.longitude },
                weather: [mapped],
                main: {
                  temp: cur.temperature_2m,
                  feels_like: cur.apparent_temperature,
                  temp_min: cur.temperature_2m,
                  temp_max: cur.temperature_2m,
                  pressure: Math.round(cur.pressure_msl),
                  humidity: cur.relative_humidity_2m,
                },
                wind: {
                  speed: cur.wind_speed_10m,
                  deg: cur.wind_direction_10m,
                },
                clouds: { all: cur.cloud_cover },
                dt: Math.floor(Date.now() / 1000),
                timezone: wxRes.data.utc_offset_seconds || 0,
              },
            };
          });
      })
    )
  );
}

export function createCitySearchStream(debounceMs = 400) {
  const input$ = new Subject();

  const debouncedCity$ = input$.pipe(
    map((val) => (typeof val === "string" ? val.trim() : "")),
    filter((city) => city.length > 0),
    debounceTime(debounceMs),
    distinctUntilChanged()
  );

  return {
    nextCity: (city) => input$.next(city),
    debouncedCity$,
    switchMapFetch: (units) =>
      debouncedCity$.pipe(switchMap((city) => fetchWeather$(city, units))),
  };
}