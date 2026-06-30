import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { OrientationDiagram } from "@/components/system/OrientationDiagram";
import { ArrowUpIcon } from "@/components/ui/icons";
import { solarProfile, isNewOrientationActive } from "@/config/solar-profile";
import { formatCurrency } from "@/lib/analytics/format";
import { formatFriendlyDate } from "@/lib/analytics/dates";
import { getConfiguredStationId, getSolisClient } from "@/lib/solis";

export const dynamic = "force-dynamic";

async function loadInverterSerials(): Promise<string[] | null> {
  const client = getSolisClient();
  const stationId = getConfiguredStationId();
  if (!client || !stationId) return null;

  try {
    const inverters = await client.getInverterList(stationId);
    return inverters.map((inv) => inv.sn).filter(Boolean);
  } catch {
    return null;
  }
}

export default async function SystemPage() {
  const { home, system, orientation, tariff, environment } = solarProfile;
  const active = isNewOrientationActive();
  const serials = await loadInverterSerials();

  const azimuthDelta = orientation.after.azimuthDeg - orientation.before.azimuthDeg;
  const tiltDelta = orientation.after.tiltDeg - orientation.before.tiltDeg;

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">My System</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Everything about your home, your equipment, and the orientation fix — in one place.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Home" subtitle="Edit in src/config/solar-profile.ts" />
          <CardBody className="space-y-2 text-sm">
            <Row label="Name" value={home.name} />
            <Row label="Address" value={home.address} />
            <Row label="Time zone" value={home.timeZone} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="System specs" />
          <CardBody className="space-y-2 text-sm">
            <Row label="System size" value={`${system.sizeKw} kW`} />
            <Row label="Panels" value={`${system.panelCount} × ${system.panelWattage} W (${system.panelBrand})`} />
            <Row label="Inverter" value={system.inverterModel} />
            <Row label="Installed" value={formatFriendlyDate(system.installedOn)} />
            {serials && serials.length > 0 ? (
              <Row label="Inverter serial(s)" value={serials.join(", ")} />
            ) : null}
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Panel orientation"
          subtitle="The angle fix you made, side by side"
          action={
            <Badge tone={active ? "leaf" : "sun"} dot>
              {active ? "Corrected orientation active" : "Correction not active yet"}
            </Badge>
          }
        />
        <CardBody>
          <div className="grid gap-4 sm:grid-cols-2">
            <OrientationDiagram
              azimuthDeg={orientation.before.azimuthDeg}
              tiltDeg={orientation.before.tiltDeg}
              label={orientation.before.label}
              colorVar="var(--color-sky-500)"
            />
            <OrientationDiagram
              azimuthDeg={orientation.after.azimuthDeg}
              tiltDeg={orientation.after.tiltDeg}
              label={orientation.after.label}
              colorVar="var(--color-leaf-500)"
            />
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 rounded-xl bg-surface-muted px-4 py-3 text-sm text-muted-foreground">
            <ArrowUpIcon width={14} height={14} className="text-leaf-600" />
            Direction changed by {Math.abs(azimuthDelta)}° and tilt changed by {Math.abs(tiltDelta)}°
            {orientation.activatedOn ? ` — active since ${formatFriendlyDate(orientation.activatedOn)}.` : "."}
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="Savings assumptions" subtitle="Used to estimate money saved and CO2 avoided" />
        <CardBody className="grid gap-3 sm:grid-cols-3">
          <Stat label="Grid import rate" value={`${formatCurrency(tariff.importRatePerKwh, tariff.currency, 3)} / kWh`} />
          <Stat label="Export rate" value={`${formatCurrency(tariff.exportRatePerKwh, tariff.currency, 3)} / kWh`} />
          <Stat label="Grid CO2 factor" value={`${environment.co2FactorKgPerKwh} kg / kWh`} />
        </CardBody>
      </Card>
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

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface-muted px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 text-sm font-semibold text-foreground">{value}</p>
    </div>
  );
}
