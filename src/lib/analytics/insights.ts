import { solarProfile } from "@/config/solar-profile";
import { energyAsEverydayComparison, formatCurrency, formatKwh } from "./format";
import type { DashboardData } from "./types";

export function buildDashboardInsights(data: DashboardData): string[] {
  const insights: string[] = [];
  const { todayEnergyKwh, todaySavings, grid, state, monthEnergyKwh } = data;

  if (todayEnergyKwh > 0) {
    insights.push(
      `Your panels have made ${formatKwh(todayEnergyKwh)} so far today — ${energyAsEverydayComparison(todayEnergyKwh)}.`,
    );
  } else {
    insights.push("Your panels haven't started producing yet today — check back after sunrise.");
  }

  if (todaySavings > 0) {
    insights.push(
      `That's roughly ${formatCurrency(todaySavings, solarProfile.tariff.currency)} kept off today's electricity bill.`,
    );
  }

  if (grid?.exportKw && grid.exportKw > 0.05) {
    insights.push("Right now your panels are making more than your home needs, so the extra is going to the grid.");
  } else if (grid?.importKw && grid.importKw > 0.05) {
    insights.push("Your home is currently using a bit more power than your panels are making, so you're drawing some from the grid.");
  }

  if (state === "offline") {
    insights.push("The system looks offline right now — that's normal overnight, but worth a look if it's daytime.");
  } else if (state === "alarm") {
    insights.push("Your inverter has flagged an alert. Open SolisCloud for details on what triggered it.");
  }

  if (monthEnergyKwh > 0) {
    insights.push(`This month your system has produced ${formatKwh(monthEnergyKwh)} in total.`);
  }

  return insights;
}
