import React from "react";
import { Wind, Droplets, Gauge } from "lucide-react";

export default function ForecastDetailBar({ selectedDay, isLoading, unit }) {
  const formatWind = (kmh) => {
    const value = unit === "C" ? kmh : kmh * 0.621371;
    const rounded = Math.round(value * 10) / 10;
    return unit === "C" ? `${rounded} km/h` : `${rounded} mph`;
  };

  return (
    <div className="mt-6 pt-5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-4 text-sm text-slate-600">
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
              {selectedDay.day} ({selectedDay.date}) Details:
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
  );
}
