import { solarProfile } from "@/config/solar-profile";
import type { ComparisonPeriodStats, ComparisonResult, DailyEnergyPoint } from "./types";

export function estimateSavings(energyKwh: number): number {
  return energyKwh * solarProfile.tariff.importRatePerKwh;
}

export function estimateCo2Avoided(energyKwh: number): number {
  return energyKwh * solarProfile.environment.co2FactorKgPerKwh;
}

export function buildPeriodStats(
  label: string,
  startDate: string,
  endDate: string,
  days: DailyEnergyPoint[],
): ComparisonPeriodStats {
  const totalKwh = days.reduce((sum, d) => sum + d.kwh, 0);
  const averageDailyKwh = days.length > 0 ? totalKwh / days.length : 0;
  const peakDayKwh = days.reduce((max, d) => Math.max(max, d.kwh), 0);

  return {
    label,
    startDate,
    endDate,
    days,
    averageDailyKwh,
    totalKwh,
    peakDayKwh,
  };
}

export function buildComparisonResult(
  source: "live" | "demo",
  before: ComparisonPeriodStats,
  after: ComparisonPeriodStats,
): ComparisonResult {
  const improvementPercent =
    before.averageDailyKwh > 0
      ? ((after.averageDailyKwh - before.averageDailyKwh) / before.averageDailyKwh) * 100
      : null;

  return { source, before, after, improvementPercent };
}
