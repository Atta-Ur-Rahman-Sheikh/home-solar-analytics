import { BatteryIcon, HomeIcon, PlugIcon, SunIcon } from "@/components/ui/icons";
import { formatKw } from "@/lib/analytics/format";

function FlowNode({
  icon,
  label,
  value,
  accent,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  accent: string;
}) {
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <span
        className="flex h-14 w-14 items-center justify-center rounded-2xl"
        style={{ backgroundColor: accent }}
      >
        {icon}
      </span>
      <div>
        <p className="text-sm font-semibold text-foreground">{value}</p>
        <p className="text-xs text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

function FlowArrow({ active }: { active: boolean }) {
  return (
    <div className="flex flex-1 items-center justify-center px-1">
      <div
        className={`h-0.5 w-full rounded-full ${active ? "bg-sun-500" : "bg-border"}`}
        style={{ opacity: active ? 0.7 : 0.4 }}
      />
    </div>
  );
}

export function EnergyFlowDiagram({
  solarKw,
  homeLoadKw,
  gridImportKw,
  gridExportKw,
  batteryKw,
}: {
  solarKw: number;
  homeLoadKw: number | null;
  gridImportKw: number | null;
  gridExportKw: number | null;
  batteryKw: number | null;
}) {
  const exporting = (gridExportKw ?? 0) > 0.05;
  const importing = (gridImportKw ?? 0) > 0.05;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2">
      <FlowNode
        icon={<SunIcon className="text-sun-600" width={24} height={24} />}
        label="From the sun"
        value={formatKw(solarKw)}
        accent="var(--color-sun-100)"
      />
      <FlowArrow active={solarKw > 0.05} />
      <FlowNode
        icon={<HomeIcon className="text-foreground" width={24} height={24} />}
        label="Powering your home"
        value={homeLoadKw != null ? formatKw(homeLoadKw) : "—"}
        accent="var(--color-surface-muted)"
      />
      {batteryKw != null ? (
        <>
          <FlowArrow active={Math.abs(batteryKw) > 0.05} />
          <FlowNode
            icon={<BatteryIcon className="text-leaf-600" width={24} height={24} />}
            label={batteryKw >= 0 ? "Charging battery" : "Battery supplying home"}
            value={formatKw(Math.abs(batteryKw))}
            accent="var(--color-leaf-100)"
          />
        </>
      ) : null}
      <FlowArrow active={exporting || importing} />
      <FlowNode
        icon={<PlugIcon className={exporting ? "text-leaf-600" : "text-ember-600"} width={24} height={24} />}
        label={exporting ? "Exporting to grid" : importing ? "Importing from grid" : "Grid"}
        value={formatKw(exporting ? gridExportKw : gridImportKw ?? 0)}
        accent={exporting ? "var(--color-leaf-100)" : "var(--color-ember-50)"}
      />
    </div>
  );
}
