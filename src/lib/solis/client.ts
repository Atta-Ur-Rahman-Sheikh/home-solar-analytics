import { signRequest } from "./sign";
import type { SolisEnvConfig } from "./config";
import type {
  InverterDetail,
  InverterListItem,
  SolisApiEnvelope,
  SolisGraphPoint,
  StationDetail,
  StationListItem,
} from "./types";

export class SolisApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "SolisApiError";
  }
}

const REQUEST_TIMEOUT_MS = 10_000;

/**
 * Thin, server-only client for the SolisCloud Open Platform.
 * Every call signs the request per SolisCloud's HMAC-SHA1 scheme and posts
 * a JSON body, matching the platform's documented contract.
 */
export class SolisClient {
  constructor(private readonly config: SolisEnvConfig) {}

  private async post<T>(resource: string, body: Record<string, unknown>): Promise<T> {
    const payload = JSON.stringify(body);
    const headers = signRequest({
      verb: "POST",
      canonicalizedResource: resource,
      body: payload,
      keyId: this.config.keyId,
      keySecret: this.config.keySecret,
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch(`${this.config.baseUrl}${resource}`, {
        method: "POST",
        headers,
        body: payload,
        cache: "no-store",
        signal: controller.signal,
      });

      const text = await response.text();
      let parsed: SolisApiEnvelope<T> | undefined;
      try {
        parsed = text ? (JSON.parse(text) as SolisApiEnvelope<T>) : undefined;
      } catch {
        // fall through to throw below with raw text context
      }

      if (!response.ok) {
        throw new SolisApiError(
          parsed?.msg || `SolisCloud request to ${resource} failed (${response.status})`,
          response.status,
          parsed?.code,
        );
      }

      if (parsed && parsed.success === false) {
        throw new SolisApiError(
          parsed.msg || `SolisCloud rejected request to ${resource}`,
          response.status,
          parsed.code,
        );
      }

      if (!parsed) {
        throw new SolisApiError(`SolisCloud returned an unreadable response from ${resource}`);
      }

      return parsed.data;
    } finally {
      clearTimeout(timeout);
    }
  }

  async getStationList(pageNo = 1, pageSize = 20): Promise<StationListItem[]> {
    const data = await this.post<{ page?: { records?: StationListItem[] } }>(
      "/v1/api/userStationList",
      { pageNo, pageSize },
    );
    return data?.page?.records ?? [];
  }

  async getStationDetail(stationId: string): Promise<StationDetail> {
    return this.post<StationDetail>("/v1/api/stationDetail", { id: stationId });
  }

  async getStationDay(
    stationId: string,
    date: string,
    currency = "USD",
    timeZone = 0,
  ): Promise<SolisGraphPoint[]> {
    const data = await this.post<SolisGraphPoint[] | { records?: SolisGraphPoint[] }>(
      "/v1/api/stationDay",
      { id: stationId, money: currency, time: date, timeZone },
    );
    return normalizeGraphPoints(data);
  }

  async getStationMonth(
    stationId: string,
    month: string,
    currency = "USD",
  ): Promise<SolisGraphPoint[]> {
    const data = await this.post<SolisGraphPoint[] | { records?: SolisGraphPoint[] }>(
      "/v1/api/stationMonth",
      { id: stationId, money: currency, month },
    );
    return normalizeGraphPoints(data);
  }

  async getStationYear(
    stationId: string,
    year: string,
    currency = "USD",
  ): Promise<SolisGraphPoint[]> {
    const data = await this.post<SolisGraphPoint[] | { records?: SolisGraphPoint[] }>(
      "/v1/api/stationYear",
      { id: stationId, money: currency, year },
    );
    return normalizeGraphPoints(data);
  }

  async getInverterList(stationId: string): Promise<InverterListItem[]> {
    const data = await this.post<{ page?: { records?: InverterListItem[] } }>(
      "/v1/api/inverterList",
      { pageNo: 1, pageSize: 20, stationId },
    );
    return data?.page?.records ?? [];
  }

  async getInverterDetail(inverterId: string): Promise<InverterDetail> {
    return this.post<InverterDetail>("/v1/api/inverterDetail", { id: inverterId });
  }
}

function normalizeGraphPoints(
  data: SolisGraphPoint[] | { records?: SolisGraphPoint[] } | null | undefined,
): SolisGraphPoint[] {
  if (!data) return [];
  if (Array.isArray(data)) return data;
  return data.records ?? [];
}
