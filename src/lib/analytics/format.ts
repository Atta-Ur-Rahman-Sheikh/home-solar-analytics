/** Formatting helpers that turn raw numbers into plain-language, non-technical text. */

const COMPASS_POINTS = [
  "North",
  "North-Northeast",
  "Northeast",
  "East-Northeast",
  "East",
  "East-Southeast",
  "Southeast",
  "South-Southeast",
  "South",
  "South-Southwest",
  "Southwest",
  "West-Southwest",
  "West",
  "West-Northwest",
  "Northwest",
  "North-Northwest",
];

export function azimuthToCompass(azimuthDeg: number): string {
  const normalized = ((azimuthDeg % 360) + 360) % 360;
  const index = Math.round(normalized / 22.5) % 16;
  return COMPASS_POINTS[index];
}

export function describeOrientation(azimuthDeg: number, tiltDeg: number): string {
  return `Facing ${azimuthToCompass(azimuthDeg)}, tilted ${Math.round(tiltDeg)}° from flat`;
}

export function formatKwh(value: number | null | undefined, fractionDigits = 1): string {
  if (value == null || Number.isNaN(value)) return "—";
  return `${value.toFixed(fractionDigits)} kWh`;
}

export function formatKw(value: number | null | undefined, fractionDigits = 2): string {
  if (value == null || Number.isNaN(value)) return "—";
  return `${value.toFixed(fractionDigits)} kW`;
}

export function formatCurrency(
  value: number | null | undefined,
  currency: string,
  fractionDigits = 2,
): string {
  if (value == null || Number.isNaN(value)) return "—";
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: fractionDigits,
    }).format(value);
  } catch {
    return `${value.toFixed(fractionDigits)} ${currency}`;
  }
}

export function formatPercent(value: number | null | undefined, fractionDigits = 0): string {
  if (value == null || Number.isNaN(value)) return "—";
  return `${value.toFixed(fractionDigits)}%`;
}

export function formatSignedPercent(value: number | null | undefined, fractionDigits = 0): string {
  if (value == null || Number.isNaN(value)) return "—";
  const sign = value > 0 ? "+" : "";
  return `${sign}${value.toFixed(fractionDigits)}%`;
}

export function formatKg(value: number | null | undefined, fractionDigits = 1): string {
  if (value == null || Number.isNaN(value)) return "—";
  return `${value.toFixed(fractionDigits)} kg`;
}

/** Converts kWh into a relatable comparison so non-technical users have a frame of reference. */
export function energyAsEverydayComparison(kwh: number): string {
  const phoneCharges = Math.round(kwh / 0.012);
  const tvHours = Math.round(kwh / 0.1);
  if (kwh >= 5) {
    return `enough to run a fridge for about ${Math.round(kwh / 1.5)} days`;
  }
  if (kwh >= 1) {
    return `about ${tvHours} hours of TV watching`;
  }
  return `about ${phoneCharges} phone charges`;
}
