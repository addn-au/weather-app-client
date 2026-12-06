"use client";

import React from "react";
import { useWeatherForecast } from "./hooks/useWeatherForecast";
import ForecastHeader from "./components/weather/ForecastHeader";
import CurrentConditionsCard, {
  CurrentConditionsSkeleton,
} from "./components/weather/CurrentConditionsCard";
import ForecastDayCard, {
  ForecastCardSkeleton,
} from "./components/weather/ForecastDayCard";
import ForecastDetailBar from "./components/weather/ForecastDetailBar";

export default function App({ fallbackCity = "Melbourne", apiBaseUrl = "" }) {
  const {
    forecastData,
    currentConditions,
    selectedDay,
    selectedId,
    setSelectedId,
    location,
    dataSource,
    searchQuery,
    searchError,
    isLoading,
    unit,
    setUnit,
    weeklyMin,
    totalSpread,
    handleSearchChange,
    handleSearchSubmit,
  } = useWeatherForecast({ fallbackCity, apiBaseUrl });

  return (
    <main className="min-h-screen w-full bg-slate-50 p-6 flex items-center justify-center">
      <section
        aria-label="7-Day Weather Forecast"
        className="w-full max-w-6xl min-h-[560px] flex flex-col justify-between bg-white border border-slate-200 rounded-2xl p-8 md:p-10 font-sans text-slate-900 shadow-xs"
      >
        <div>
          <ForecastHeader
            location={location}
            searchQuery={searchQuery}
            searchError={searchError}
            isLoading={isLoading}
            unit={unit}
            onSearchChange={handleSearchChange}
            onSearchSubmit={handleSearchSubmit}
            onUnitChange={setUnit}
          />

          {isLoading ? (
            <CurrentConditionsSkeleton />
          ) : (
            <CurrentConditionsCard
              current={currentConditions}
              unit={unit}
              dataSource={dataSource}
            />
          )}
        </div>

        {/* 7-Day Grid */}
        <div
          aria-busy={isLoading}
          className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4"
        >
          {isLoading
            ? Array.from({ length: 7 }).map((_, idx) => (
                <ForecastCardSkeleton key={`skeleton-${idx}`} />
              ))
            : forecastData.map((item) => (
                <ForecastDayCard
                  key={item.id}
                  item={item}
                  isSelected={item.id === selectedId}
                  weeklyMin={weeklyMin}
                  totalSpread={totalSpread}
                  unit={unit}
                  onSelect={setSelectedId}
                />
              ))}
        </div>

        {/* Selected Day Detail Bar */}
        <ForecastDetailBar
          selectedDay={selectedDay}
          isLoading={isLoading}
          unit={unit}
        />
      </section>
    </main>
  );
}
