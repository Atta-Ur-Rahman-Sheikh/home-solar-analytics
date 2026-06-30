import { solarProfile } from "@/config/solar-profile";
import type { SolisClient } from "@/lib/solis/client";
import { addDays, toIsoDate } from "./dates";
import {
  applyOrientationImprovement,
  buildDemoDailyEnergyRange,
} from "./demo-data";
import { fetchDailyEnergyRange } from "./fetch-range";
import { buildComparisonResult, buildPeriodStats } from "./metrics";
import type { ComparisonResult } from "./types";

function comparisonWindow() {
  const { activatedOn, comparisonWindowDays } = solarProfile.orientation;
  const today = new Date();
  const afterStart = activatedOn ? new Date(activatedOn) : null;
  const afterEnd = afterStart
    ? new Date(Math.min(today.getTime(), addDays(afterStart, comparisonWindowDays - 1).getTime()))
    : null;
  const beforeEnd = afterStart ? addDays(afterStart, -1) : addDays(today, -1);
  const beforeStart = addDays(beforeEnd, -(comparisonWindowDays - 1));

  return { afterStart, afterEnd, beforeStart, beforeEnd };
}

export async function buildLiveComparison(
  client: SolisClient,
  stationId: string,
): Promise<ComparisonResult | null> {
  const { afterStart, afterEnd, beforeStart, beforeEnd } = comparisonWindow();
  if (!afterStart || !afterEnd) return null;

  const currency = solarProfile.tariff.currency;
  const [beforeDays, afterDays] = await Promise.all([
    fetchDailyEnergyRange(client, stationId, beforeStart, beforeEnd, currency),
    fetchDailyEnergyRange(client, stationId, afterStart, afterEnd, currency),
  ]);

  const before = buildPeriodStats(
    solarProfile.orientation.before.label,
    toIsoDate(beforeStart),
    toIsoDate(beforeEnd),
    beforeDays,
  );
  const after = buildPeriodStats(
    solarProfile.orientation.after.label,
    toIsoDate(afterStart),
    toIsoDate(afterEnd),
    afterDays,
  );

  return buildComparisonResult("live", before, after);
}

/** Illustrative preview shown before the real orientation fix is active, or as a demo fallback. */
export function buildDemoComparisonPreview(): ComparisonResult {
  const { comparisonWindowDays } = solarProfile.orientation;
  const today = new Date();
  const beforeEnd = addDays(today, -1);
  const beforeStart = addDays(beforeEnd, -(comparisonWindowDays - 1));
  const afterStart = today;
  const afterEnd = addDays(today, comparisonWindowDays - 1);

  const beforeDays = buildDemoDailyEnergyRange(beforeStart, beforeEnd);
  const afterDays = applyOrientationImprovement(buildDemoDailyEnergyRange(afterStart, afterEnd));

  const before = buildPeriodStats(
    solarProfile.orientation.before.label,
    toIsoDate(beforeStart),
    toIsoDate(beforeEnd),
    beforeDays,
  );
  const after = buildPeriodStats(
    solarProfile.orientation.after.label,
    toIsoDate(afterStart),
    toIsoDate(afterEnd),
    afterDays,
  );

  return buildComparisonResult("demo", before, after);
}
