export interface LineAreaChartPoint {
  label: string;
  value: number;
}

const WIDTH = 600;
const HEIGHT = 180;
const PAD_TOP = 12;
const PAD_BOTTOM = 22;

function buildPoints(data: LineAreaChartPoint[], max: number) {
  const usableHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const denom = Math.max(1, data.length - 1);
  return data.map((d, i) => {
    const x = (i / denom) * WIDTH;
    const ratio = max > 0 ? d.value / max : 0;
    const y = PAD_TOP + usableHeight - ratio * usableHeight;
    return { x, y };
  });
}

export function LineAreaChart({
  data,
  colorVar = "var(--color-sun-500)",
  gradientId,
  valueSuffix = "",
  maxLabels = 6,
}: {
  data: LineAreaChartPoint[];
  colorVar?: string;
  gradientId: string;
  valueSuffix?: string;
  maxLabels?: number;
}) {
  if (data.length === 0) {
    return (
      <div className="flex h-[180px] items-center justify-center text-sm text-muted-foreground">
        No data yet
      </div>
    );
  }

  const max = Math.max(...data.map((d) => d.value), 0.1);
  const points = buildPoints(data, max);

  const linePath = points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
  const areaPath = `${linePath} L${points[points.length - 1].x.toFixed(1)},${HEIGHT - PAD_BOTTOM} L${points[0].x.toFixed(1)},${HEIGHT - PAD_BOTTOM} Z`;

  const step = Math.max(1, Math.ceil(data.length / maxLabels));
  const labelIndices = data.map((_, i) => i).filter((i) => i % step === 0 || i === data.length - 1);

  return (
    <div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={colorVar} stopOpacity="0.35" />
            <stop offset="100%" stopColor={colorVar} stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={areaPath} fill={`url(#${gradientId})`} />
        <path d={linePath} fill="none" stroke={colorVar} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
      <div className="mt-1 flex justify-between text-[11px] text-muted-foreground">
        {labelIndices.map((i) => (
          <span key={i}>{data[i].label}</span>
        ))}
      </div>
      <span className="sr-only">
        Peak value {max.toFixed(2)}
        {valueSuffix}
      </span>
    </div>
  );
}
