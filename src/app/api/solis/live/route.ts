import { NextResponse } from "next/server";
import { buildLiveDashboardData } from "@/lib/analytics/build-dashboard";
import { buildDemoDashboardData } from "@/lib/analytics/demo-data";
import { getConfiguredStationId, getSolisClient } from "@/lib/solis";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Lightweight live snapshot, safe to expose to the browser: it returns only
 * derived numbers, never the SolisCloud KeySecret. Useful for client-side
 * polling or external dashboards (e.g. a phone home-screen widget).
 */
export async function GET() {
  const client = getSolisClient();
  const stationId = getConfiguredStationId();

  if (!client || !stationId) {
    const demo = buildDemoDashboardData();
    return NextResponse.json({ configured: false, ...snapshot(demo) });
  }

  try {
    const data = await buildLiveDashboardData(client, stationId);
    return NextResponse.json({ configured: true, ...snapshot(data) });
  } catch (err) {
    const demo = buildDemoDashboardData();
    return NextResponse.json({
      configured: true,
      error: err instanceof Error ? err.message : "Unknown error",
      ...snapshot(demo),
    });
  }
}

function snapshot(data: Awaited<ReturnType<typeof buildDemoDashboardData>>) {
  return {
    source: data.source,
    stationName: data.stationName,
    state: data.state,
    currentPowerKw: data.currentPowerKw,
    todayEnergyKwh: data.todayEnergyKwh,
    lastUpdated: data.lastUpdated?.toISOString() ?? null,
  };
}
