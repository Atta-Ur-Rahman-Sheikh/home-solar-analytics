import { solarProfile } from "@/config/solar-profile";
import type { SolisClient } from "@/lib/solis/client";
import { mapStationState } from "@/lib/solis/types";
import { addDays, formatShortDate, formatTime } from "./dates";
import { fetchDailyEnergyRange } from "./fetch-range";
import { estimateCo2Avoided, estimateSavings } from "./metrics";
import type { DashboardData, DayCurvePoint } from "./types";

function todayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function buildLiveDashboardData(
  client: SolisClient,
  stationId: string,
): Promise<DashboardData> {
  const now = new Date();
  const currency = solarProfile.tariff.currency;

  const [detail, dayPoints, monthTrendDays] = await Promise.all([
    client.getStationDetail(stationId),
    client.getStationDay(stationId, todayIso(), currency).catch(() => []),
    fetchDailyEnergyRange(client, stationId, addDays(now, -29), now, currency).catch(() => []),
  ]);

  const dayCurve: DayCurvePoint[] = dayPoints
    .filter((p) => typeof p.time === "number")
    .map((p) => ({
      timeLabel: formatTime(new Date(p.time as number)),
      kw: p.power ?? 0,
    }));

  const monthTrend = monthTrendDays.map((d) => ({
    label: formatShortDate(d.date),
    kwh: d.kwh,
  }));

  const currentPowerKw = detail.power ?? dayCurve.at(-1)?.kw ?? 0;
  const todayEnergyKwh = detail.dayEnergy ?? 0;
  const homeLoadKw = detail.familyLoadPower ?? null;

  let grid: DashboardData["grid"] = null;
  if (homeLoadKw != null) {
    const net = currentPowerKw - homeLoadKw;
    grid = {
      importKw: net < 0 ? Math.abs(net) : 0,
      exportKw: net > 0 ? net : 0,
    };
  }

  const battery =
    detail.batteryPower != null
      ? { percent: detail.batteryPercent ?? 0, powerKw: detail.batteryPower }
      : null;

  return {
    source: "live",
    stationName: detail.stationName || solarProfile.home.name,
    state: mapStationState(detail.state),
    lastUpdated: detail.dataTimestamp ? new Date(detail.dataTimestamp) : now,
    currentPowerKw,
    todayEnergyKwh,
    monthEnergyKwh: detail.monthEnergy ?? 0,
    yearEnergyKwh: detail.yearEnergy ?? 0,
    lifetimeEnergyKwh: detail.allEnergy ?? 0,
    todaySavings: estimateSavings(todayEnergyKwh),
    todayCo2AvoidedKg: estimateCo2Avoided(todayEnergyKwh),
    dayCurve,
    monthTrend,
    battery,
    grid,
    homeLoadKw,
  };
}
