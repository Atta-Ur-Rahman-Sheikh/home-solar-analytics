export interface SimpleBar {
  label: string;
  value: number;
  colorVar: string;
}

export function SimpleBarChart({
  bars,
  valueFormatter,
}: {
  bars: SimpleBar[];
  valueFormatter: (value: number) => string;
}) {
  const max = Math.max(...bars.map((b) => b.value), 0.1);

  return (
    <div className="flex items-end gap-6 px-2">
      {bars.map((bar) => {
        const heightPct = Math.max(4, (bar.value / max) * 100);
        return (
          <div key={bar.label} className="flex flex-1 flex-col items-center gap-2">
            <span className="text-sm font-semibold text-foreground">{valueFormatter(bar.value)}</span>
            <div className="flex h-32 w-full items-end justify-center">
              <div
                className="w-12 rounded-t-lg"
                style={{ height: `${heightPct}%`, backgroundColor: bar.colorVar }}
              />
            </div>
            <span className="text-center text-xs text-muted-foreground">{bar.label}</span>
          </div>
        );
      })}
    </div>
  );
}
