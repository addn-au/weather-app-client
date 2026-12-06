import React from "react";
import { Wind, Droplets, Gauge } from "lucide-react";
import WeatherIcon from "./WeatherIcon";

export function CurrentConditionsSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="mb-6 p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-4 animate-pulse"
    >
      <div className="flex items-center gap-3.5">
        <div className="w-10 h-10 rounded-full bg-slate-200" />
        <div>
          <div className="h-6 w-20 bg-slate-200 rounded-md" />
          <div className="h-3.5 w-32 bg-slate-100 rounded-md mt-1.5" />
        </div>
      </div>
      <div className="flex items-center gap-6">
        <div className="h-4 w-20 bg-slate-100 rounded-md" />
        <div className="h-4 w-20 bg-slate-100 rounded-md" />
        <div className="h-4 w-16 bg-slate-100 rounded-md" />
      </div>
    </div>
  );
}

export default function CurrentConditionsCard({
  current,
  unit,
  dataSource,
}) {
  if (!current) return null;

  const formatTemp = (celsius) =>
    unit === "C" ? Math.round(celsius) : Math.round((celsius * 9) / 5 + 32);

  const formatWind = (kmh) => {
    const value = unit === "C" ? kmh : kmh * 0.621371;
    const rounded = Math.round(value * 10) / 10;
    return unit === "C" ? `${rounded} km/h` : `${rounded} mph`;
  };

  return (
    <div
      aria-label="Today's Current Conditions"
      className="mb-6 p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-wrap items-center justify-between gap-4"
    >
      <div className="flex items-center gap-3.5">
        <div className="p-2.5 bg-white rounded-lg border border-slate-200/80 shadow-2xs">
          <WeatherIcon condition={current.condition} className="w-8 h-8" />
        </div>
        <div>
          <div className="flex items-center gap-2.5">
            <span className="text-2xl font-bold tracking-tight text-slate-900">
              {formatTemp(current.tempC)}°{unit}
            </span>
            <span className="text-sm font-medium text-slate-700">
              {current.conditionsText}
            </span>
            {dataSource && (
              <span className="text-[11px] font-medium uppercase tracking-wider px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-500">
                {dataSource}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Feels like {formatTemp(current.feelsLikeC)}°{unit}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-6 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <Wind className="w-4 h-4 text-slate-400" />
          <span>Wind:</span>
          <strong className="font-semibold text-slate-900">
            {formatWind(current.windKmh)}
          </strong>
        </div>
        <div className="flex items-center gap-1.5">
          <Droplets className="w-4 h-4 text-slate-400" />
          <span>Humidity:</span>
          <strong className="font-semibold text-slate-900">
            {current.humidity}%
          </strong>
        </div>
        <div className="flex items-center gap-1.5">
          <Gauge className="w-4 h-4 text-slate-400" />
          <span>UV Index:</span>
          <strong className="font-semibold text-slate-900">
            {current.uvIndex}
          </strong>
        </div>
      </div>
    </div>
  );
}
