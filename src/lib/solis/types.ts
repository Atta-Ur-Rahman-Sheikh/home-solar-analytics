/**
 * Minimal typed shapes for the SolisCloud Open Platform responses this app
 * uses. SolisCloud returns far more fields than are listed here; only the
 * ones the dashboard needs are typed, and everything else is ignored.
 */

export interface SolisApiEnvelope<T> {
  code: string;
  msg: string;
  success: boolean;
  data: T;
}

/** `/v1/api/stationDetail` */
export interface StationDetail {
  id: string;
  stationName: string;
  addr?: string;
  capacity?: number;
  capacityStr?: string;
  dayEnergy?: number;
  dayEnergyStr?: string;
  monthEnergy?: number;
  yearEnergy?: number;
  allEnergy?: number;
  allEnergyStr?: string;
  dayIncome?: number;
  allIncome?: number;
  power?: number;
  powerStr?: string;
  dip?: number;
  azimuth?: number;
  state?: number;
  dataTimestamp?: number;
  money?: string;
  batteryPower?: number;
  batteryPercent?: number;
  psum?: number;
  gridPurchasedDayEnergy?: number;
  gridSellDayEnergy?: number;
  familyLoadPower?: number;
  homeLoadEnergy?: number;
}

/** `/v1/api/userStationList` list item */
export interface StationListItem {
  id: string;
  stationName: string;
  capacity?: number;
  dayEnergy?: number;
  power?: number;
  state?: number;
}

/** A single point from `/v1/api/stationDay`, `stationMonth`, or `stationYear` */
export interface SolisGraphPoint {
  date?: string;
  time?: number;
  power?: number;
  energy?: number;
  money?: number;
}

/** `/v1/api/inverterList` item */
export interface InverterListItem {
  id: string;
  sn: string;
  stationId: string;
  power?: number;
  etoday?: number;
  etotal?: number;
  pac?: number;
  state?: number;
  dataTimestamp?: number;
}

/** `/v1/api/inverterDetail` */
export interface InverterDetail {
  id: string;
  sn?: string;
  eToday?: number;
  eMonth?: number;
  eYear?: number;
  eTotal?: number;
  pac?: number;
  power?: number;
  state?: number;
  inverterTemperature?: number;
  dataTimestamp?: number;
}

export type StationState = "online" | "offline" | "alarm" | "unknown";

export function mapStationState(state?: number): StationState {
  switch (state) {
    case 1:
      return "online";
    case 2:
      return "offline";
    case 3:
      return "alarm";
    default:
      return "unknown";
  }
}
