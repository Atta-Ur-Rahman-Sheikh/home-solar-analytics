import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Banner } from "@/components/ui/Banner";
import { Badge } from "@/components/ui/Badge";
import { ComparisonChart } from "@/components/charts/ComparisonChart";
import { SimpleBarChart } from "@/components/charts/SimpleBarChart";
import { ArrowUpIcon } from "@/components/ui/icons";
import { solarProfile, isNewOrientationActive } from "@/config/solar-profile";
import { formatFriendlyDate } from "@/lib/analytics/dates";
import { formatKwh, formatSignedPercent } from "@/lib/analytics/format";
import { buildLiveComparison, buildDemoComparisonPreview } from "@/lib/analytics/build-comparison";
import { getConfiguredStationId, getSolisClient } from "@/lib/solis";
import type { ComparisonResult } from "@/lib/analytics/types";

export const dynamic = "force-dynamic";

async function loadComparison(): Promise<{ result: ComparisonResult; error: string | null }> {
  const client = getSolisClient();
  const stationId = getConfiguredStationId();
  const active = isNewOrientationActive();

  if (active && client && stationId) {
    try {
      const live = await buildLiveComparison(client, stationId);
      if (live) return { result: live, error: null };
    } catch (err) {
      return {
        result: buildDemoComparisonPreview(),
        error: err instanceof Error ? err.message : "Unknown error",
      };
    }
  }

  return { result: buildDemoComparisonPreview(), error: null };
}

export default async function ComparePage() {
  const active = isNewOrientationActive();
  const { result, error } = await loadComparison();
  const { before, after, improvementPercent, source } = result;
  const currency = solarProfile.tariff.currency;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Before / After</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Did fixing the panel direction and angle actually help? Here&apos;s the comparison.
        </p>
      </div>

      {!active ? (
        <Banner tone="warning" title="Your corrected orientation isn't active yet">
          The chart below is a simulated preview so you can see what this page will show. Once you switch on the
          new orientation, set <code className="rounded bg-black/5 px-1 py-0.5 text-[11px]">orientation.activatedOn</code>{" "}
          in <code className="rounded bg-black/5 px-1 py-0.5 text-[11px]">src/config/solar-profile.ts</code> to the
          activation date, and this page will compare your real before/after data from SolisCloud.
        </Banner>
      ) : null}

      {error ? (
        <Banner tone="warning" title="Couldn't load live comparison data">
          {error} Showing a simulated preview instead.
        </Banner>
      ) : null}

      <div className="flex items-center gap-2">
        <Badge tone={source === "demo" ? "sun" : "leaf"}>{source === "demo" ? "Simulated preview" : "Live SolisCloud data"}</Badge>
        {improvementPercent != null ? (
          <Badge tone={improvementPercent >= 0 ? "leaf" : "ember"} dot>
            {formatSignedPercent(improvementPercent)} average daily energy
          </Badge>
        ) : null}
      </div>

      <Card>
        <CardHeader
          title="Average daily energy"
          subtitle={`${before.label} (${formatFriendlyDate(before.startDate)} – ${formatFriendlyDate(before.endDate)}) vs. ${after.label} (${formatFriendlyDate(after.startDate)} – ${formatFriendlyDate(after.endDate)})`}
        />
        <CardBody>
          <SimpleBarChart
            bars={[
              { label: before.label, value: before.averageDailyKwh, colorVar: "var(--color-sky-500)" },
              { label: after.label, value: after.averageDailyKwh, colorVar: "var(--color-leaf-500)" },
            ]}
            valueFormatter={(v) => formatKwh(v)}
          />
          {improvementPercent != null ? (
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-leaf-50 px-4 py-3 text-sm text-leaf-600">
              <ArrowUpIcon width={16} height={16} />
              Since the fix, your panels are averaging {formatSignedPercent(improvementPercent)} energy per day
              compared to before.
            </p>
          ) : null}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Day-by-day" subtitle="Each period lined up by day number, so you can compare them directly" />
        <CardBody>
          <ComparisonChart
            beforeValues={before.days.map((d) => d.kwh)}
            afterValues={after.days.map((d) => d.kwh)}
            beforeLabel={before.label}
            afterLabel={after.label}
          />
        </CardBody>
      </Card>

      <div className="grid gap-4 sm:grid-cols-2">
        <Card>
          <CardHeader title={before.label} />
          <CardBody className="space-y-2 text-sm">
            <Row label="Total energy" value={formatKwh(before.totalKwh)} />
            <Row label="Average per day" value={formatKwh(before.averageDailyKwh)} />
            <Row label="Best day" value={formatKwh(before.peakDayKwh)} />
          </CardBody>
        </Card>
        <Card>
          <CardHeader title={after.label} />
          <CardBody className="space-y-2 text-sm">
            <Row label="Total energy" value={formatKwh(after.totalKwh)} />
            <Row label="Average per day" value={formatKwh(after.averageDailyKwh)} />
            <Row label="Best day" value={formatKwh(after.peakDayKwh)} />
          </CardBody>
        </Card>
      </div>

      <p className="text-xs text-muted-foreground">
        Note: day-to-day weather affects production, so short comparison windows can be noisy. Currency shown
        elsewhere in the app uses {currency}; this page compares energy (kWh), not money, to stay weather-fair.
      </p>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between border-b border-border py-1.5 last:border-none">
      <span className="text-muted-foreground">{label}</span>
      <span className="font-medium text-foreground">{value}</span>
    </div>
  );
}
