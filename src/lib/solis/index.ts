import { getSolisConfig, isSolisConfigured } from "./config";
import { SolisClient, SolisApiError } from "./client";

export { isSolisConfigured, SolisApiError };
export type { SolisClient };
export * from "./types";

/** Returns a ready-to-use SolisCloud client, or `null` when credentials are missing. */
export function getSolisClient(): SolisClient | null {
  const config = getSolisConfig();
  if (!config) return null;
  return new SolisClient(config);
}

export function getConfiguredStationId(): string | null {
  return getSolisConfig()?.stationId ?? null;
}
