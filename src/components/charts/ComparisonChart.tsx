const WIDTH = 600;
const HEIGHT = 200;
const PAD_TOP = 12;
const PAD_BOTTOM = 22;

function buildPath(values: number[], max: number) {
  const usableHeight = HEIGHT - PAD_TOP - PAD_BOTTOM;
  const denom = Math.max(1, values.length - 1);
  const points = values.map((v, i) => {
    const x = (i / denom) * WIDTH;
    const ratio = max > 0 ? v / max : 0;
    const y = PAD_TOP + usableHeight - ratio * usableHeight;
    return { x, y };
  });
  return points.map((p, i) => `${i === 0 ? "M" : "L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}

export function ComparisonChart({
  beforeValues,
  afterValues,
  beforeLabel,
  afterLabel,
}: {
  beforeValues: number[];
  afterValues: number[];
  beforeLabel: string;
  afterLabel: string;
}) {
  const max = Math.max(...beforeValues, ...afterValues, 0.1);
  const beforePath = buildPath(beforeValues, max);
  const afterPath = buildPath(afterValues, max);
  const dayCount = Math.max(beforeValues.length, afterValues.length);

  return (
    <div>
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} className="w-full" preserveAspectRatio="none">
        <path
          d={beforePath}
          fill="none"
          stroke="var(--color-sky-500)"
          strokeWidth="2.5"
          strokeDasharray="5 4"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        <path
          d={afterPath}
          fill="none"
          stroke="var(--color-leaf-500)"
          strokeWidth="2.75"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>
      <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
        <span>Day 1</span>
        <span>Day {dayCount}</span>
      </div>
      <div className="mt-3 flex flex-wrap gap-4 text-xs">
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-sky-500" style={{ borderTop: "2px dashed var(--color-sky-500)" }} />
          {beforeLabel}
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-0.5 w-4 rounded bg-leaf-500" />
          {afterLabel}
        </span>
      </div>
    </div>
  );
}
