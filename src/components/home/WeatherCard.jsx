import React from 'react';
import { CloudSnow, CloudRain, Sun, Cloud, Droplets, Wind, Thermometer } from 'lucide-react';
import { weatherText } from '@/hooks/useWeather';
import WeatherAdvisory from './WeatherAdvisory';

const iconFor = (c) => (c >= 71 && c <= 86 && ![80, 81, 82].includes(c) ? CloudSnow : c >= 51 ? CloudRain : c === 0 ? Sun : Cloud);

export default function WeatherCard({ weather, tracks }) {
  if (weather.loading) return <div className="h-48 animate-pulse rounded-3xl bg-card" />;
  if (!weather.commute) {
    return (
      <section className="rounded-3xl border border-white/10 bg-card p-5 text-sm text-muted-foreground">
        Weather is unavailable right now.
        <WeatherAdvisory advisories={weather.advisories} tracks={tracks} />
      </section>
    );
  }
  const c = weather.commute;
  const cur = weather.current;
  const Icon = iconFor(c.code);
  const nowPrecip = cur.snowfall > 0 ? 'Snow' : cur.rain > 0 ? 'Rain' : 'None';
  const stats = [
    [Droplets, 'Precipitation', `${c.precipProb}%`],
    [Wind, 'Wind', `${c.wind} mph`],
    [Thermometer, 'Right now', `${Math.round(cur.temperature_2m)}° · ${nowPrecip}`],
  ];
  return (
    <section className="rounded-3xl border border-white/10 bg-card p-5 sm:p-6">
      <div className="eyebrow">{c.label} Weather</div>
      <div className="mt-2 flex items-center justify-between">
        <div>
          <div className="font-display text-6xl font-black tracking-tight">{c.temp}°F</div>
          <div className="mt-1 font-semibold">{weatherText(c.code)}{c.precipProb >= 50 ? ' likely' : ''}</div>
        </div>
        <Icon className="h-16 w-16 text-white/80" strokeWidth={1.25} />
      </div>
      <div className="mt-5 grid grid-cols-3 gap-2">
        {stats.map(([I, k, v]) => (
          <div key={k} className="rounded-2xl bg-white/[0.03] p-3 ring-1 ring-white/5">
            <I className="h-4 w-4 text-primary" />
            <div className="eyebrow mt-2">{k}</div>
            <div className="mt-0.5 text-sm font-bold">{v}</div>
          </div>
        ))}
      </div>
      <WeatherAdvisory advisories={weather.advisories} tracks={tracks} />
      <p className="mt-4 text-[10px] text-muted-foreground">Forecast: Open-Meteo · Alerts: National Weather Service</p>
    </section>
  );
}