import type { StationState } from "@/lib/solis/types";

/** Shared shape both the live SolisCloud data and the demo data are mapped into. */
export interface DashboardData {
  source: "live" | "demo";
  stationName: string;
  state: StationState;
  lastUpdated: Date | null;
  currentPowerKw: number;
  todayEnergyKwh: number;
  monthEnergyKwh: number;
  yearEnergyKwh: number;
  lifetimeEnergyKwh: number;
  todaySavings: number;
  todayCo2AvoidedKg: number;
  dayCurve: DayCurvePoint[];
  monthTrend: TrendPoint[];
  battery: { percent: number; powerKw: number } | null;
  grid: { importKw: number; exportKw: number } | null;
  homeLoadKw: number | null;
}

export interface DayCurvePoint {
  timeLabel: string;
  kw: number;
}

export interface TrendPoint {
  label: string;
  kwh: number;
}

export interface DailyEnergyPoint {
  date: string;
  kwh: number;
}

export interface ComparisonPeriodStats {
  label: string;
  startDate: string;
  endDate: string;
  days: DailyEnergyPoint[];
  averageDailyKwh: number;
  totalKwh: number;
  peakDayKwh: number;
}

export interface ComparisonResult {
  source: "live" | "demo";
  before: ComparisonPeriodStats;
  after: ComparisonPeriodStats;
  improvementPercent: number | null;
}
