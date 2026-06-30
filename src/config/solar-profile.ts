/**
 * ============================================================================
 *  YOUR HOME SOLAR PROFILE — edit this file to personalize the whole app.
 * ============================================================================
 *
 * Nothing in this file is secret (it never includes API keys), so it's safe
 * to commit. Update the values below to match your home, your system, and
 * the orientation fix you made. Every page reads from here, so one edit
 * updates the dashboard, the system page, and the before/after comparison.
 */

export interface PanelOrientation {
  /** Compass bearing the panels face, in degrees. 0 = North, 90 = East, 180 = South, 270 = West. */
  azimuthDeg: number;
  /** Tilt of the panels from flat ground, in degrees (0 = flat, 90 = vertical). */
  tiltDeg: number;
  /** Short label shown in the UI, e.g. "Original install". */
  label: string;
}

export interface SolarProfile {
  home: {
    name: string;
    address: string;
    /** IANA time zone used to label charts, e.g. "America/New_York". */
    timeZone: string;
  };
  system: {
    sizeKw: number;
    panelCount: number;
    panelWattage: number;
    panelBrand: string;
    inverterModel: string;
    installedOn: string;
  };
  orientation: {
    before: PanelOrientation;
    after: PanelOrientation;
    /**
     * Date (YYYY-MM-DD) the corrected orientation went live, or `null` if
     * you haven't switched it on yet. Once you activate the new angle,
     * set this and the Compare page will start tracking the improvement.
     */
    activatedOn: string | null;
    /** How many days of data to compare on each side of the change. */
    comparisonWindowDays: number;
  };
  tariff: {
    currency: string;
    /** What you pay per kWh you buy from the grid. */
    importRatePerKwh: number;
    /** What you're paid/credited per kWh you export to the grid (0 if none). */
    exportRatePerKwh: number;
  };
  environment: {
    /** kg of CO2 avoided per kWh of solar generated, based on your local grid mix. */
    co2FactorKgPerKwh: number;
  };
}

export const solarProfile: SolarProfile = {
  home: {
    name: "My Home",
    address: "Set your address in src/config/solar-profile.ts",
    timeZone: "UTC",
  },
  system: {
    sizeKw: 5.0,
    panelCount: 14,
    panelWattage: 360,
    panelBrand: "Your panel brand",
    inverterModel: "Solis inverter",
    installedOn: "2024-01-01",
  },
  orientation: {
    before: {
      azimuthDeg: 110,
      tiltDeg: 10,
      label: "Original install",
    },
    after: {
      azimuthDeg: 180,
      tiltDeg: 25,
      label: "Corrected orientation",
    },
    activatedOn: null,
    comparisonWindowDays: 14,
  },
  tariff: {
    currency: "USD",
    importRatePerKwh: 0.15,
    exportRatePerKwh: 0.08,
  },
  environment: {
    co2FactorKgPerKwh: 0.4,
  },
};

export function isNewOrientationActive(): boolean {
  const { activatedOn } = solarProfile.orientation;
  if (!activatedOn) return false;
  return new Date(activatedOn).getTime() <= Date.now();
}
