import { solarProfile } from "@/config/solar-profile";
import { addDays, formatShortDate, formatTime, toIsoDate } from "./dates";
import { estimateCo2Avoided, estimateSavings } from "./metrics";
import type { DailyEnergyPoint, DashboardData, DayCurvePoint, TrendPoint } from "./types";

/**
 * Deterministic, dependency-free demo data so the app looks complete and
 * realistic before SolisCloud credentials are configured. Every value is
 * seeded from a date string, so the same day always renders the same
 * numbers instead of jumping around on every refresh.
 */

function seededRandom(seed: string): () => number {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  return function () {
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  };
}

function weatherFactorFor(dateIso: string): number {
  const rand = seededRandom(dateIso);
  const roll = rand();
  if (roll < 0.12) return 0.45 + rand() * 0.2; // cloudy/rainy day
  if (roll < 0.3) return 0.7 + rand() * 0.15; // partly cloudy
  return 0.88 + rand() * 0.14; // mostly clear
}

function peakSunKw(): number {
  return solarProfile.system.sizeKw * 0.92;
}

/** A smooth bell-shaped power curve across daylight hours for one day. */
export function buildDemoDayCurve(date: Date = new Date()): DayCurvePoint[] {
  const iso = toIsoDate(date);
  const weather = weatherFactorFor(iso);
  const peak = peakSunKw() * weather;
  const points: DayCurvePoint[] = [];
  const sunrise = 6;
  const sunset = 18.5;
  const noise = seededRandom(`${iso}-curve`);

  for (let i = 0; i < 96; i++) {
    const hour = i / 4;
    const time = new Date(date);
    time.setHours(Math.floor(hour), (hour % 1) * 60, 0, 0);

    let kw = 0;
    if (hour >= sunrise && hour <= sunset) {
      const span = sunset - sunrise;
      const x = (hour - sunrise) / span;
      const bell = Math.sin(Math.PI * x) ** 1.3;
      const flicker = 1 - noise() * 0.05;
      kw = Math.max(0, peak * bell * flicker);
    }

    points.push({ timeLabel: formatTime(time), kw: Math.round(kw * 1000) / 1000 });
  }

  return points;
}

export function buildDemoDayEnergyKwh(date: Date): number {
  const curve = buildDemoDayCurve(date);
  // Trapezoidal-ish sum across 15-minute samples.
  return Math.round(curve.reduce((sum, p) => sum + p.kw * 0.25, 0) * 100) / 100;
}

export function buildDemoDailyEnergyRange(start: Date, end: Date): DailyEnergyPoint[] {
  const days: DailyEnergyPoint[] = [];
  let cursor = new Date(start);
  while (cursor.getTime() <= end.getTime()) {
    days.push({ date: toIsoDate(cursor), kwh: buildDemoDayEnergyKwh(cursor) });
    cursor = addDays(cursor, 1);
  }
  return days;
}

/** Applies the simulated production lift from a corrected panel orientation. */
export function applyOrientationImprovement(days: DailyEnergyPoint[]): DailyEnergyPoint[] {
  return days.map((d) => ({
    date: d.date,
    kwh: Math.round(d.kwh * 1.18 * 100) / 100,
  }));
}

export function buildDemoMonthTrend(reference: Date = new Date()): TrendPoint[] {
  const points: TrendPoint[] = [];
  const start = addDays(reference, -29);
  let cursor = new Date(start);
  while (cursor.getTime() <= reference.getTime()) {
    points.push({ label: formatShortDate(cursor), kwh: buildDemoDayEnergyKwh(cursor) });
    cursor = addDays(cursor, 1);
  }
  return points;
}

export function buildDemoDashboardData(): DashboardData {
  const now = new Date();
  const dayCurve = buildDemoDayCurve(now);
  const todayEnergyKwh = buildDemoDayEnergyKwh(now);
  const monthTrend = buildDemoMonthTrend(now);
  const monthEnergyKwh = monthTrend.reduce((sum, p) => sum + p.kwh, 0);
  const currentHour = now.getHours() + now.getMinutes() / 60;
  const closestIndex = Math.min(95, Math.max(0, Math.round(currentHour * 4)));
  const currentPowerKw = dayCurve[closestIndex]?.kw ?? 0;

  return {
    source: "demo",
    stationName: solarProfile.home.name,
    state: currentPowerKw > 0.05 ? "online" : "offline",
    lastUpdated: now,
    currentPowerKw,
    todayEnergyKwh,
    monthEnergyKwh,
    yearEnergyKwh: monthEnergyKwh * 7.4,
    lifetimeEnergyKwh: monthEnergyKwh * 7.4 * 2.1,
    todaySavings: estimateSavings(todayEnergyKwh),
    todayCo2AvoidedKg: estimateCo2Avoided(todayEnergyKwh),
    dayCurve,
    monthTrend,
    battery: null,
    grid: {
      importKw: Math.max(0, 0.4 - currentPowerKw * 0.3),
      exportKw: Math.max(0, currentPowerKw * 0.4 - 0.3),
    },
    homeLoadKw: Math.max(0.3, currentPowerKw * 0.6 + 0.25),
  };
}
