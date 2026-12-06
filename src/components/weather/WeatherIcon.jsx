import React from "react";
import { Sun, Cloud, CloudRain, CloudSun } from "lucide-react";

export default function WeatherIcon({ condition, className = "w-7 h-7" }) {
  switch (condition) {
    case "sunny":
      return <Sun className={`${className} text-amber-500`} strokeWidth={1.75} />;
    case "partly-cloudy":
      return (
        <CloudSun className={`${className} text-slate-600`} strokeWidth={1.75} />
      );
    case "cloudy":
      return (
        <Cloud className={`${className} text-slate-500`} strokeWidth={1.75} />
      );
    case "rain":
      return (
        <CloudRain className={`${className} text-blue-500`} strokeWidth={1.75} />
      );
    default:
      return <Sun className={`${className} text-amber-500`} strokeWidth={1.75} />;
  }
}
