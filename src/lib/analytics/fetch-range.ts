import type { SolisClient } from "@/lib/solis/client";
import type { SolisGraphPoint } from "@/lib/solis/types";
import { addDays, epochMsToIsoDate, monthsInRange, toIsoDate, toIsoMonth } from "./dates";
import type { DailyEnergyPoint } from "./types";

function normalizeDailyPoint(point: SolisGraphPoint): DailyEnergyPoint | null {
  const date = point.date ?? (point.time ? epochMsToIsoDate(point.time) : null);
  if (!date) return null;
  const kwh = point.energy ?? point.power ?? 0;
  return { date, kwh };
}

/**
 * Fetches per-day energy totals for an inclusive date range by requesting
 * every calendar month the range touches, then trims and fills gaps so
 * charts never show holes.
 */
export async function fetchDailyEnergyRange(
  client: SolisClient,
  stationId: string,
  start: Date,
  end: Date,
  currency = "USD",
): Promise<DailyEnergyPoint[]> {
  const months = monthsInRange(start, end);
  const byDate = new Map<string, number>();

  await Promise.all(
    months.map(async (month) => {
      const points = await client.getStationMonth(stationId, month, currency);
      for (const point of points) {
        const normalized = normalizeDailyPoint(point);
        if (normalized) byDate.set(normalized.date, normalized.kwh);
      }
    }),
  );

  const result: DailyEnergyPoint[] = [];
  let cursor = new Date(start);
  while (cursor.getTime() <= end.getTime()) {
    const iso = toIsoDate(cursor);
    result.push({ date: iso, kwh: byDate.get(iso) ?? 0 });
    cursor = addDays(cursor, 1);
  }
  return result;
}

export function uniqueMonthKey(date: Date): string {
  return toIsoMonth(date);
}
