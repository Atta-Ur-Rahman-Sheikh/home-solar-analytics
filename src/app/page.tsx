import Link from "next/link";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { StatCard } from "@/components/ui/StatCard";
import { ZapIcon, DollarIcon, LeafIcon, ClockIcon } from "@/components/ui/icons";
import { LineAreaChart } from "@/components/charts/LineAreaChart";
import { EnergyFlowDiagram } from "@/components/dashboard/EnergyFlowDiagram";
import { InsightsPanel } from "@/components/dashboard/InsightsPanel";
import { RefreshButton } from "@/components/dashboard/RefreshButton";
import { SetupNotice } from "@/components/dashboard/SetupNotice";
import { buildLiveDashboardData } from "@/lib/analytics/build-dashboard";
import { buildDemoDashboardData } from "@/lib/analytics/demo-data";
import { buildDashboardInsights } from "@/lib/analytics/insights";
import { formatCurrency, formatKg, formatKw, formatKwh } from "@/lib/analytics/format";
import { getConfiguredStationId, getSolisClient } from "@/lib/solis";
import { solarProfile, isNewOrientationActive } from "@/config/solar-profile";
import type { DashboardData } from "@/lib/analytics/types";

export const dynamic = "force-dynamic";

async function loadDashboardData(): Promise<{ data: DashboardData; configured: boolean; error: string | null }> {
  const client = getSolisClient();
  const stationId = getConfiguredStationId();

  if (!client || !stationId) {
    return { data: buildDemoDashboardData(), configured: false, error: null };
  }

  try {
    const data = await buildLiveDashboardData(client, stationId);
    return { data, configured: true, error: null };
  } catch (err) {
    return {
      data: buildDemoDashboardData(),
      configured: true,
      error: err instanceof Error ? err.message : "Unknown error",
    };
  }
}

const STATE_BADGE = {
  online: { tone: "leaf" as const, label: "Online" },
  offline: { tone: "neutral" as const, label: "Offline" },
  alarm: { tone: "ember" as const, label: "Needs attention" },
  unknown: { tone: "neutral" as const, label: "Status unknown" },
};

export default async function DashboardPage() {
  const { data, configured, error } = await loadDashboardData();
  const insights = buildDashboardInsights(data);
  const stateBadge = STATE_BADGE[data.state];
  const orientationActive = isNewOrientationActive();

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
      <SetupNotice configured={configured} error={error} />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {data.stationName}
            </h1>
            <Badge tone={stateBadge.tone} dot>
              {stateBadge.label}
            </Badge>
            {data.source === "demo" ? <Badge tone="sun">Demo data</Badge> : null}
          </div>
          <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground">
            <ClockIcon width={14} height={14} />
            {data.lastUpdated ? `Updated ${data.lastUpdated.toLocaleTimeString()}` : "Not updated yet"}
          </p>
        </div>
        <RefreshButton />
      </div>

      {!orientationActive ? (
        <Card className="border-sun-300/50 bg-sun-50/60 p-5">
          <p className="text-sm text-sun-700">
            Your corrected panel orientation isn&apos;t active yet. Once it is, set{" "}
            <code className="rounded bg-black/5 px-1 py-0.5 text-[11px]">orientation.activatedOn</code> in{" "}
            <code className="rounded bg-black/5 px-1 py-0.5 text-[11px]">src/config/solar-profile.ts</code> and visit{" "}
            <Link href="/compare" className="font-semibold underline">
              Before / After
            </Link>{" "}
            to start tracking the improvement.
          </p>
        </Card>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Current power"
          value={formatKw(data.currentPowerKw)}
          icon={<ZapIcon width={18} height={18} />}
          accent="sun"
          sub="Live output from your panels"
        />
        <StatCard
          label="Energy made today"
          value={formatKwh(data.todayEnergyKwh)}
          icon={<ZapIcon width={18} height={18} />}
          accent="sky"
          sub={`${formatKwh(data.monthEnergyKwh)} so far this month`}
        />
        <StatCard
          label="Saved today"
          value={formatCurrency(data.todaySavings, solarProfile.tariff.currency)}
          icon={<DollarIcon width={18} height={18} />}
          accent="leaf"
          sub="Estimated, based on your tariff"
        />
        <StatCard
          label="CO2 avoided today"
          value={formatKg(data.todayCo2AvoidedKg)}
          icon={<LeafIcon width={18} height={18} />}
          accent="leaf"
          sub="Compared to grid electricity"
        />
      </div>

      <Card>
        <CardHeader title="Where your power is going" subtitle="A simple view of your energy right now" />
        <CardBody>
          <EnergyFlowDiagram
            solarKw={data.currentPowerKw}
            homeLoadKw={data.homeLoadKw}
            gridImportKw={data.grid?.importKw ?? null}
            gridExportKw={data.grid?.exportKw ?? null}
            batteryKw={data.battery ? data.battery.powerKw : null}
          />
        </CardBody>
      </Card>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Today's production" subtitle="Power output across the day" />
          <CardBody>
            <LineAreaChart
              data={data.dayCurve.map((p) => ({ label: p.timeLabel, value: p.kw }))}
              gradientId="dayCurve"
              colorVar="var(--color-sun-500)"
            />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Last 30 days" subtitle="Daily energy produced" />
          <CardBody>
            <LineAreaChart
              data={data.monthTrend.map((p) => ({ label: p.label, value: p.kwh }))}
              gradientId="monthTrend"
              colorVar="var(--color-sky-500)"
            />
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr]">
        <Card>
          <CardHeader title="What this means for you" subtitle="In plain English" />
          <CardBody>
            <InsightsPanel insights={insights} />
          </CardBody>
        </Card>
        <Card className="flex flex-col justify-between">
          <CardHeader title="Explore more" />
          <CardBody className="space-y-3">
            <Link
              href="/system"
              className="block rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-sun-300"
            >
              View your system details &amp; orientation →
            </Link>
            <Link
              href="/compare"
              className="block rounded-xl border border-border bg-surface-muted px-4 py-3 text-sm font-medium text-foreground transition-colors hover:border-sun-300"
            >
              See the before/after orientation comparison →
            </Link>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
