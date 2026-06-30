import { describeOrientation } from "@/lib/analytics/format";

function CompassDial({ azimuthDeg, colorVar }: { azimuthDeg: number; colorVar: string }) {
  const rad = (azimuthDeg * Math.PI) / 180;
  const cx = 50;
  const cy = 50;
  const r = 36;
  const tipX = cx + r * Math.sin(rad);
  const tipY = cy - r * Math.cos(rad);
  const tailX = cx - (r * 0.4) * Math.sin(rad);
  const tailY = cy + (r * 0.4) * Math.cos(rad);

  return (
    <svg viewBox="0 0 100 100" className="h-28 w-28">
      <circle cx={cx} cy={cy} r={r + 4} fill="none" stroke="var(--border)" strokeWidth="1.5" />
      <text x={cx} y={12} textAnchor="middle" className="fill-current text-[8px] text-muted-foreground">
        N
      </text>
      <text x={cx} y="94" textAnchor="middle" className="fill-current text-[8px] text-muted-foreground">
        S
      </text>
      <text x="94" y={cy + 3} textAnchor="middle" className="fill-current text-[8px] text-muted-foreground">
        E
      </text>
      <text x="6" y={cy + 3} textAnchor="middle" className="fill-current text-[8px] text-muted-foreground">
        W
      </text>
      <line x1={tailX} y1={tailY} x2={tipX} y2={tipY} stroke={colorVar} strokeWidth="3" strokeLinecap="round" />
      <circle cx={tipX} cy={tipY} r="4" fill={colorVar} />
    </svg>
  );
}

function TiltWedge({ tiltDeg, colorVar }: { tiltDeg: number; colorVar: string }) {
  const rad = (tiltDeg * Math.PI) / 180;
  const baseX = 10;
  const baseY = 70;
  const length = 60;
  const tipX = baseX + length * Math.cos(rad);
  const tipY = baseY - length * Math.sin(rad);

  return (
    <svg viewBox="0 0 100 80" className="h-20 w-28">
      <line x1={baseX} y1={baseY} x2="90" y2={baseY} stroke="var(--border)" strokeWidth="2" />
      <line x1={baseX} y1={baseY} x2={tipX} y2={tipY} stroke={colorVar} strokeWidth="4" strokeLinecap="round" />
      <path
        d={`M ${baseX + 18} ${baseY} A 18 18 0 0 0 ${baseX + 18 * Math.cos(rad)} ${baseY - 18 * Math.sin(rad)}`}
        fill="none"
        stroke="var(--muted-foreground)"
        strokeWidth="1.5"
      />
    </svg>
  );
}

export function OrientationDiagram({
  azimuthDeg,
  tiltDeg,
  label,
  colorVar,
}: {
  azimuthDeg: number;
  tiltDeg: number;
  label: string;
  colorVar: string;
}) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-surface-muted p-5 text-center">
      <p className="text-sm font-semibold text-foreground">{label}</p>
      <div className="flex items-center gap-4">
        <CompassDial azimuthDeg={azimuthDeg} colorVar={colorVar} />
        <TiltWedge tiltDeg={tiltDeg} colorVar={colorVar} />
      </div>
      <p className="text-xs text-muted-foreground">{describeOrientation(azimuthDeg, tiltDeg)}</p>
    </div>
  );
}
