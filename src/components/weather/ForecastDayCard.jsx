import React from "react";
import WeatherIcon from "./WeatherIcon";

export function ForecastCardSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="flex flex-col items-center p-5 rounded-lg border border-slate-200 bg-white animate-pulse"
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
  );
}

export default function ForecastDayCard({
  item,
  isSelected,
  weeklyMin,
  totalSpread,
  unit,
  onSelect,
}) {
  const formatTemp = (celsius) =>
    unit === "C" ? Math.round(celsius) : Math.round((celsius * 9) / 5 + 32);

  const leftPercent = ((item.lowC - weeklyMin) / totalSpread) * 100;
  const widthPercent = ((item.highC - item.lowC) / totalSpread) * 100;

  return (
    <button
      type="button"
      onClick={() => onSelect(item.id)}
      aria-pressed={isSelected}
      className={`flex flex-col items-center p-5 rounded-lg border text-center transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-900 ${
        isSelected
          ? "bg-slate-50 border-slate-900"
          : "bg-white border-slate-200 hover:border-slate-300 hover:bg-slate-50/50"
      }`}
    >
      <span className="text-base font-semibold text-slate-900">{item.day}</span>
      <span className="text-xs text-slate-400 mt-0.5">{item.date}</span>

      <div className="my-4 flex flex-col items-center h-11 justify-center">
        <WeatherIcon condition={item.condition} />
        <span className="text-[11px] font-medium text-blue-600 mt-1 h-4">
          {item.precipChance >= 20 ? `${item.precipChance}%` : ""}
        </span>
      </div>

      <div className="w-full flex items-center justify-between text-sm mb-1.5">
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
}
