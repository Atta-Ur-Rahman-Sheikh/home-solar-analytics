import type { ReactNode } from "react";
import { Card } from "./Card";

type Accent = "sun" | "sky" | "leaf" | "ember";

const ACCENT_CLASSES: Record<Accent, string> = {
  sun: "bg-sun-100 text-sun-600",
  sky: "bg-sky-100 text-sky-600",
  leaf: "bg-leaf-100 text-leaf-600",
  ember: "bg-ember-50 text-ember-600",
};

export function StatCard({
  label,
  value,
  sub,
  icon,
  accent = "sun",
}: {
  label: string;
  value: string;
  sub?: string;
  icon?: ReactNode;
  accent?: Accent;
}) {
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        {icon ? (
          <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${ACCENT_CLASSES[accent]}`}>
            {icon}
          </span>
        ) : null}
      </div>
      <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">{value}</p>
      {sub ? <p className="mt-1 text-xs text-muted-foreground">{sub}</p> : null}
    </Card>
  );
}
