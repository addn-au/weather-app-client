import { useState, useEffect, useCallback } from "react";

const mapCondition = (iconOrText = "") => {
  const val = String(iconOrText).toLowerCase();
  if (val.includes("rain") || val.includes("shower") || val.includes("storm")) {
    return "rain";
  }
  if (val.includes("partly") || val.includes("partially")) {
    return "partly-cloudy";
  }
  if (val.includes("cloud") || val.includes("overcast") || val.includes("fog")) {
    return "cloudy";
  }
  return "sunny";
};

export function useWeatherForecast({
  fallbackCity = "Melbourne",
  apiBaseUrl = "",
} = {}) {
  const [forecastData, setForecastData] = useState([]);
  const [currentConditions, setCurrentConditions] = useState(null);
  const [dataSource, setDataSource] = useState(null);
  const [selectedId, setSelectedId] = useState("1");
  const [location, setLocation] = useState("Detecting location...");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchError, setSearchError] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [unit, setUnit] = useState("C");

  const loadCityWeather = useCallback(
    async (cityQuery) => {
      setIsLoading(true);
      setSearchError(null);

      try {
        const res = await fetch(
          `${apiBaseUrl}/api/weather/${encodeURIComponent(cityQuery)}?days=7`
        );

        if (!res.ok) {
          if (res.status === 404) {
            setSearchError("Location not found. Try another city.");
          } else {
            setSearchError("Unable to load weather data. Try again.");
          }
          return false;
        }

        const json = await res.json();
        const payload = json.data || json;
        setDataSource(json.source || null);

        // Normalize Visual Crossing currentConditions (or fallback top-level fields)
        const rawCurrent = payload.currentConditions || payload;
        if (rawCurrent && rawCurrent.temp !== undefined) {
          setCurrentConditions({
            tempC: rawCurrent.temp,
            feelsLikeC: rawCurrent.feelslike ?? rawCurrent.temp,
            conditionsText: rawCurrent.conditions || "Clear",
            condition: mapCondition(rawCurrent.icon || rawCurrent.conditions),
            humidity: Math.round(rawCurrent.humidity ?? 50),
            windKmh: rawCurrent.windSpeed ?? 0,
            uvIndex: Math.round(rawCurrent.uvIndex ?? 0),
          });
        } else if (rawCurrent && rawCurrent.temperature !== undefined) {
          setCurrentConditions({
            tempC: rawCurrent.temperature,
            feelsLikeC: rawCurrent.temperature,
            conditionsText: rawCurrent.conditions || "Clear",
            condition: mapCondition(rawCurrent.conditions),
            humidity: Math.round(rawCurrent.humidity ?? 50),
            windKmh: rawCurrent.windSpeed ?? 0,
            uvIndex: Math.round(rawCurrent.uvIndex ?? 0),
          });
        } else {
          setCurrentConditions(null);
        }

        // Normalize 7-day forecast array from Visual Crossing `days` or `forecast`
        const rawDays = payload.days || payload.forecast || [];
        const mapped = rawDays.slice(0, 7).map((day, idx) => {
          const dateStr = day.datetime || day.date;
          const dateObj = dateStr ? new Date(`${dateStr}T00:00:00`) : new Date();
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
            condition: mapCondition(day.icon || day.conditions),
            precipChance: day.precipprob ?? day.precipChance ?? 0,
            lowC: day.tempMin ?? day.lowC ?? 0,
            highC: day.tempMax ?? day.highC ?? 0,
            windKmh: day.windSpeed ?? day.windKmh ?? 0,
            humidity: Math.round(day.humidity ?? 50),
            uvIndex: Math.round(day.uvIndex ?? day.uvIndex ?? 0),
          };
        });

        setForecastData(mapped);
        setLocation(payload.city || cityQuery);
        setSelectedId("1");
        return true;
      } catch {
        setSearchError("Cannot reach weather server. Make sure your API is running.");
        return false;
      } finally {
        setIsLoading(false);
      }
    },
    [apiBaseUrl]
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
            const detectedCity =
              revJson.city || revJson.locality || fallbackCity;

            if (isMounted) {
              await loadCityWeather(detectedCity);
            }
          } catch {
            if (isMounted) {
              await loadCityWeather(fallbackCity);
            }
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
  }, [fallbackCity, loadCityWeather]);

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (searchError) setSearchError(null);
  };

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

  return {
    forecastData,
    currentConditions,
    dataSource,
    selectedId,
    setSelectedId,
    selectedDay,
    location,
    searchQuery,
    searchError,
    isLoading,
    unit,
    setUnit,
    weeklyMin,
    totalSpread,
    handleSearchChange,
    handleSearchSubmit,
  };
}
