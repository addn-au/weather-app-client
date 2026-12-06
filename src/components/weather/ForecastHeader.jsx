import React from "react";
import { Search, MapPin, AlertTriangle, Loader2 } from "lucide-react";

export default function ForecastHeader({
  location,
  searchQuery,
  searchError,
  isLoading,
  unit,
  onSearchChange,
  onSearchSubmit,
  onUnitChange,
}) {
  return (
    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-slate-900">
            7-Day Forecast
          </h2>
          <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
            <MapPin className="w-3 h-3 text-slate-400" />
            {location}
          </span>
        </div>
        <p className="text-sm text-slate-500 mt-1">
          Select a day to inspect wind, humidity, and UV levels
        </p>
      </div>

      {/* Search Bar + Unit Toggle Wrapper */}
      <div className="flex flex-col items-start md:items-end">
        <div className="flex items-center gap-2">
          <form onSubmit={onSearchSubmit} className="flex items-center gap-1.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                disabled={isLoading}
                onChange={(e) => onSearchChange(e.target.value)}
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
              onClick={() => onUnitChange("C")}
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
              onClick={() => onUnitChange("F")}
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
  );
}
