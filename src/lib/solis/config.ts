/**
 * Server-only SolisCloud connection settings.
 *
 * Credentials are read from environment variables and must never be sent
 * to the browser. Get a Key ID / Key Secret from SolisCloud at
 * Service -> API Management, then add them to `.env.local` (see `.env.example`).
 */

export interface SolisEnvConfig {
  baseUrl: string;
  keyId: string;
  keySecret: string;
  stationId: string;
}

const DEFAULT_BASE_URL = "https://www.soliscloud.com:13333";

function readEnv(name: string): string | undefined {
  const value = process.env[name];
  return value && value.trim().length > 0 ? value.trim() : undefined;
}

/**
 * Returns the SolisCloud config when all required credentials are present,
 * or `null` when the app should fall back to demo data.
 */
export function getSolisConfig(): SolisEnvConfig | null {
  const keyId = readEnv("SOLIS_KEY_ID");
  const keySecret = readEnv("SOLIS_KEY_SECRET");
  const stationId = readEnv("SOLIS_STATION_ID");

  if (!keyId || !keySecret || !stationId) {
    return null;
  }

  return {
    baseUrl: readEnv("SOLIS_API_BASE_URL") ?? DEFAULT_BASE_URL,
    keyId,
    keySecret,
    stationId,
  };
}

export function isSolisConfigured(): boolean {
  return getSolisConfig() !== null;
}
