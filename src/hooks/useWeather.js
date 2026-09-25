import { useQuery } from '@tanstack/react-query';

const LAT = 42.6987, LNG = -71.1351;
const TZ = 'America/New_York';

export function weatherText(code) {
  if (code === 0) return 'Clear';
  if (code <= 3) return 'Partly cloudy';
  if (code <= 48) return 'Fog';
  if (code <= 57) return 'Drizzle';
  if (code <= 67) return 'Rain';
  if (code <= 77) return 'Snow';
  if (code <= 82) return 'Rain showers';
  if (code <= 86) return 'Snow showers';
  return 'Thunderstorms';
}
const isSnow = (c) => (c >= 71 && c <= 77) || c === 85 || c === 86;

function commuteWindow() {
  const d = new Date();
  const day = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(d);
  const hour = Number(new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', hourCycle: 'h23' }).format(d));
  if (hour < 9) return { label: 'Morning Commute', day, from: 6, to: 9 };
  if (hour < 17) return { label: 'Afternoon Commute', day, from: 14, to: 17 };
  const tomorrow = new Intl.DateTimeFormat('en-CA', { timeZone: TZ }).format(new Date(d.getTime() + 86400000));
  return { label: "Tomorrow's Morning Commute", day: tomorrow, from: 6, to: 9 };
}

async function load() {
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${LAT}&longitude=${LNG}&current=temperature_2m,precipitation,rain,snowfall,weather_code,wind_speed_10m&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m&temperature_unit=fahrenheit&wind_speed_unit=mph&precipitation_unit=inch&timezone=${encodeURIComponent(TZ)}&forecast_days=2`;
  const [wx, nws] = await Promise.all([
    fetch(url).then((r) => r.json()),
    fetch(`https://api.weather.gov/alerts/active?point=${LAT},${LNG}`).then((r) => r.json()).catch(() => ({ features: [] })),
  ]);
  const w = commuteWindow();
  const idx = wx.hourly.time.map((t, i) => [t, i]).filter(([t]) => t.startsWith(w.day) && +t.slice(11, 13) >= w.from && +t.slice(11, 13) < w.to).map(([, i]) => i);
  const pick = (k) => idx.map((i) => wx.hourly[k][i]);
  const codes = pick('weather_code');
  const temps = pick('temperature_2m');
  const commute = {
    label: w.label,
    temp: Math.round(temps.reduce((a, b) => a + b, 0) / (temps.length || 1)),
    precipProb: Math.max(0, ...pick('precipitation_probability')),
    wind: Math.round(Math.max(0, ...pick('wind_speed_10m'))),
    code: Math.max(0, ...codes),
    snow: codes.some(isSnow),
  };
  const alerts = (nws.features || []).map((f) => ({ title: f.properties.event, body: f.properties.headline, severe: ['Severe', 'Extreme'].includes(f.properties.severity) }));
  return { current: wx.current, commute, alerts };
}

export default function useWeather(demoAdvisory) {
  const q = useQuery({ queryKey: ['weather'], queryFn: load, staleTime: 10 * 60 * 1000, refetchInterval: 15 * 60 * 1000 });
  if (!q.data) return { loading: q.isLoading, error: q.isError, advisories: demoAdvisory ? [DEMO] : [] };
  const { commute, alerts } = q.data;
  const advisories = [...alerts];
  if (commute.snow && commute.precipProb >= 40) advisories.push({ title: 'Weather Advisory', body: `Snow is possible during the ${commute.label.toLowerCase()}. Snow may increase travel times.` });
  else if (commute.precipProb >= 60) advisories.push({ title: 'Weather Advisory', body: `Rain is likely during the ${commute.label.toLowerCase()}. Wet roads may increase travel times.` });
  if (demoAdvisory) advisories.push(DEMO);
  return { ...q.data, advisories };
}

const DEMO = { title: 'Weather Advisory (Demo)', body: 'DEMO SCENARIO: Snow is expected during the morning commute. Snow may increase travel times.', demo: true };