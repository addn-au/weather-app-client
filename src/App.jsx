"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Sun,
  Cloud,
  CloudRain,
  CloudSun,
  Wind,
  Droplets,
  Gauge,
  Search,
  MapPin,
  AlertTriangle,
  Loader2,
} from "lucide-react";

const mapWeatherCode = (code) => {
  if (code === 0 || code === 1) return "sunny";
  if (code === 2) return "partly-cloudy";
  if (code === 3 || code === 45 || code === 48) return "cloudy";
  return "rain";
};

const WeatherIcon = ({ condition }) => {
  switch (condition) {
    case "sunny":
      return <Sun className="w-7 h-7 text-amber-500" strokeWidth={1.75} />;
    case "partly-cloudy":
      return <CloudSun className="w-7 h-7 text-slate-600" strokeWidth={1.75} />;
    case "cloudy":
      return <Cloud className="w-7 h-7 text-slate-500" strokeWidth={1.75} />;
    case "rain":
      return <CloudRain className="w-7 h-7 text-blue-500" strokeWidth={1.75} />;
    default:
      return <Sun className="w-7 h-7 text-amber-500" strokeWidth={1.75} />;
  }
};

export default function App({ fallbackCity = "Melbourne" }) {
  const [forecastData, setForecastData] = useState([]);
  const [selectedId, setSelectedId] = useState("1");
  const [location, setLocation] = useState("Detecting location...");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchError, setSearchError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [unit, setUnit] = useState("C");

  const formatTemp = (celsius) =>
    unit === "C" ? Math.round(celsius) : Math.round((celsius * 9) / 5 + 32);

  const formatWind = (kmh) =>
    unit === "C"
      ? `${Math.round(kmh)} km/h`
      : `${Math.round(kmh * 0.621371)} mph`;

  const fetchWeatherByCoords = useCallback(
    async (lat, lon, resolvedLabel) => {
      const params = new URLSearchParams({
        latitude: String(lat),
        longitude: String(lon),
        daily: [
          "weather_code",
          "temperature_2m_max",
          "temperature_2m_min",
          "precipitation_probability_max",
          "wind_speed_10m_max",
          "uv_index_max",
          "relative_humidity_2m_mean",
        ].join(","),
        timezone: "auto",
      });

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?${params.toString()}`
      );

      if (!weatherRes.ok) {
        throw new Error("Failed to fetch forecast data.");
      }

      const weatherJson = await weatherRes.json();
      const daily = weatherJson.daily;

      const mapped = daily.time.map((dateStr, idx) => {
        const dateObj = new Date(`${dateStr}T00:00:00`);
        const dayLabel =
          idx === 0
            ? "Today"
            : dateObj.toLocaleDateString("en-US", { weekday: "short" });
        const shortDate = dateObj.toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        });

        return {
          id: String(idx + 1),
          day: dayLabel,
          date: shortDate,
          condition: mapWeatherCode(daily.weather_code[idx]),
          precipChance: daily.precipitation_probability_max[idx] ?? 0,
          lowC: daily.temperature_2m_min[idx],
          highC: daily.temperature_2m_max[idx],
          windKmh: daily.wind_speed_10m_max[idx],
          humidity: Math.round(daily.relative_humidity_2m_mean?.[idx] ?? 50),
          uvIndex: Math.round(daily.uv_index_max[idx] ?? 0),
        };
      });

      setForecastData(mapped);
      setLocation(resolvedLabel);
      setSelectedId("1");
    },
    []
  );

  const loadCityWeather = useCallback(
    async (cityQuery) => {
      setIsLoading(true);
      setSearchError(null);

      try {
        const geoParams = new URLSearchParams({
          name: cityQuery,
          count: "1",
          language: "en",
          format: "json",
        });

        const geoRes = await fetch(
          `https://geocoding-api.open-meteo.com/v1/search?${geoParams}`
        );
        const geoJson = await geoRes.json();

        if (!geoJson.results || geoJson.results.length === 0) {
          setSearchError("Location not found. Try another city.");
          return false;
        }

        const place = geoJson.results[0];
        const label = place.admin1
          ? `${place.name}, ${place.admin1}`
          : `${place.name}, ${place.country}`;

        await fetchWeatherByCoords(place.latitude, place.longitude, label);
        return true;
      } catch {
        setSearchError("Unable to load weather data. Try again.");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [fetchWeatherByCoords]
  );

  useEffect(() => {
    let isMounted = true;

    const initLocation = async () => {
      if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
        if (isMounted) await loadCityWeather(fallbackCity);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        async (position) => {
          if (!isMounted) return;
          const { latitude, longitude } = position.coords;

          try {
            const revParams = new URLSearchParams({
              latitude: String(latitude),
              longitude: String(longitude),
              localityLanguage: "en",
            });

            const revRes = await fetch(
              `https://api.bigdatacloud.net/data/reverse-geocode-client?${revParams}`
            );
            const revJson = await revRes.json();
            const cityLabel =
              revJson.city || revJson.locality || "Current Location";
            const stateCode = revJson.principalSubdivisionCode
              ?.split("-")
              .pop();
            const regionLabel = stateCode
              ? `${cityLabel}, ${stateCode}`
              : cityLabel;

            await fetchWeatherByCoords(latitude, longitude, regionLabel);
          } catch {
            await fetchWeatherByCoords(latitude, longitude, "Current Location");
          } finally {
            if (isMounted) setIsLoading(false);
          }
        },
        async () => {
          if (isMounted) {
            await loadCityWeather(fallbackCity);
          }
        },
        { timeout: 6000, maximumAge: 300000 }
      );
    };

    initLocation();
    return () => {
      isMounted = false;
    };
  }, [fallbackCity, fetchWeatherByCoords, loadCityWeather]);

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    if (isLoading) return;

    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchError("Please enter a city name.");
      return;
    }

    const success = await loadCityWeather(trimmed);
    if (success) {
      setSearchQuery("");
    }
  };

  const weeklyMin =
    forecastData.length > 0
      ? Math.min(...forecastData.map((d) => d.lowC))
      : 0;
  const weeklyMax =
    forecastData.length > 0
      ? Math.max(...forecastData.map((d) => d.highC))
      : 30;
  const totalSpread = Math.max(weeklyMax - weeklyMin, 1);

  const selectedDay =
    forecastData.find((d) => d.id === selectedId) || forecastData[0];

  return (
    <section
      aria-label="7-Day Weather Forecast"
      className="w-full max-w-5xl bg-white border border-slate-200 rounded-xl p-6 font-sans text-slate-900"
    >
      {/* Header & Controls */}
      <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-semibold tracking-tight text-slate-900">
              7-Day Forecast
            </h2>
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
              <MapPin className="w-3 h-3 text-slate-400" />
              {location}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Select a day to inspect wind, humidity, and UV levels
          </p>
        </div>

        {/* Search Bar + Unit Toggle Wrapper */}
        <div className="flex flex-col items-start md:items-end">
          <div className="flex items-center gap-2">
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-1.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  disabled={isLoading}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    if (searchError) setSearchError(null);
                  }}
                  placeholder="Search city..."
                  aria-label="Search location"
                  aria-invalid={Boolean(searchError)}
                  aria-describedby={searchError ? "weather-search-error" : undefined}
                  className={`w-44 sm:w-52 pl-8 pr-3 py-1.5 text-xs rounded-lg border placeholder:text-slate-400 focus:outline-none transition-colors disabled:opacity-60 disabled:bg-slate-50 ${
                    searchError
                      ? "bg-red-50/60 border-red-300 text-red-900 focus:border-red-500"
                      : "bg-white border-slate-200 text-slate-900 focus:border-slate-900"
                  }`}
                />
              </div>
              <button
                type="submit"
                disabled={isLoading}
                aria-busy={isLoading}
                className="inline-flex items-center justify-center gap-1.5 min-w-[84px] px-3 py-1.5 text-xs font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 disabled:bg-slate-600 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 transition-colors"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Loading...</span>
                  </>
                ) : (
                  <span>Search</span>
                )}
              </button>
            </form>

            {/* °C / °F Segmented Toggle */}
            <div
              role="group"
              aria-label="Temperature unit"
              className="inline-flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200/80"
            >
              <button
                type="button"
                onClick={() => setUnit("C")}
                aria-pressed={unit === "C"}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors ${
                  unit === "C"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                °C
              </button>
              <button
                type="button"
                onClick={() => setUnit("F")}
                aria-pressed={unit === "F"}
                className={`px-2 py-1 text-xs font-semibold rounded-md transition-colors ${
                  unit === "F"
                    ? "bg-white text-slate-900 shadow-2xs"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                °F
              </button>
            </div>
          </div>

          {/* Search Error Message */}
          <div className="min-h-5 mt-1.5">
            {searchError && (
              <p
                id="weather-search-error"
                role="alert"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-red-700"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-red-600 shrink-0" />
                <span>{searchError}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 7-Day Grid */}
      <div
        aria-busy={isLoading}
        className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3"
      >
        {isLoading
          ? Array.from({ length: 7 }).map((_, idx) => (
              <div
                key={`skeleton-${idx}`}
                aria-hidden="true"
                className="flex flex-col items-center p-4 rounded-lg border border-slate-200 bg-white animate-pulse"
              >
                <div className="h-4 w-12 bg-slate-200 rounded-md" />
                <div className="h-3 w-10 bg-slate-100 rounded-md mt-1.5" />
                <div className="my-4 flex flex-col items-center h-11 justify-center">
                  <div className="w-7 h-7 rounded-full bg-slate-200" />
                  <div className="h-3 w-7 bg-slate-100 rounded-md mt-1.5" />
                </div>
                <div className="w-full flex items-center justify-between mb-1.5">
                  <div className="h-3.5 w-6 bg-slate-100 rounded-md" />
                  <div className="h-3.5 w-6 bg-slate-200 rounded-md" />
                </div>
                <div className="w-full h-1.5 bg-slate-100 rounded-full" />
              </div>
            ))
          : forecastData.map((item) => {
              const isSelected = item.id === selectedId;
              const leftPercent = ((item.lowC - weeklyMin) / totalSpread) * 100;
              const widthPercent = ((item.highC - item.lowC) / totalSpread) * 100;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-pressed={isSelected}
                  className={`flex flex-col items-center p-4 rounded-lg border text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
                    isSelected
                      ? "bg-slate-50 border-slate-900"
                      : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
                  }`}
                >
                  <span className="text-sm font-semibold text-slate-900">
                    {item.day}
                  </span>
                  <span className="text-xs text-slate-400 mt-0.5">{item.date}</span>

                  <div className="my-4 flex flex-col items-center h-11 justify-center">
                    <WeatherIcon condition={item.condition} />
                    <span className="text-[11px] font-medium text-blue-600 mt-1 h-4">
                      {item.precipChance >= 20 ? `${item.precipChance}%` : ""}
                    </span>
                  </div>

                  <div className="w-full flex items-center justify-between text-xs mb-1.5">
                    <span className="text-slate-400 font-medium">
                      {formatTemp(item.lowC)}°
                    </span>
                    <span className="text-slate-900 font-semibold">
                      {formatTemp(item.highC)}°
                    </span>
                  </div>

                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden relative">
                    <div
                      className="absolute top-0 bottom-0 rounded-full bg-slate-800"
                      style={{
                        left: `${leftPercent}%`,
                        width: `${Math.max(widthPercent, 8)}%`,
                      }}
                    />
                  </div>
                </button>
              );
            })}
      </div>

      {/* Selected Day Detail Bar */}
      <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-600">
        {isLoading ? (
          <div
            aria-hidden="true"
            className="w-full flex flex-wrap items-center justify-between gap-4 animate-pulse"
          >
            <div className="h-4 w-36 bg-slate-200 rounded-md" />
            <div className="flex flex-wrap items-center gap-6">
              <div className="h-4 w-24 bg-slate-100 rounded-md" />
              <div className="h-4 w-24 bg-slate-100 rounded-md" />
              <div className="h-4 w-20 bg-slate-100 rounded-md" />
            </div>
          </div>
        ) : (
          selectedDay && (
            <>
              <div className="font-medium text-slate-900">
                {selectedDay.day} ({selectedDay.date}) Details: {"<to be updated>"}
              </div>
              <div className="flex flex-wrap items-center gap-6">
                <div className="flex items-center gap-1.5">
                  <Wind className="w-4 h-4 text-slate-400" />
                  <span>Wind:</span>
                  <strong className="font-semibold text-slate-900">
                    {formatWind(selectedDay.windKmh)}
                  </strong>
                </div>
                <div className="flex items-center gap-1.5">
                  <Droplets className="w-4 h-4 text-slate-400" />
                  <span>Humidity:</span>
                  <strong className="font-semibold text-slate-900">
                    {selectedDay.humidity}%
                  </strong>
                </div>
                <div className="flex items-center gap-1.5">
                  <Gauge className="w-4 h-4 text-slate-400" />
                  <span>UV Index:</span>
                  <strong className="font-semibold text-slate-900">
                    {selectedDay.uvIndex}
                  </strong>
                </div>
              </div>
            </>
          )
        )}
      </div>
    </section>
  );
}