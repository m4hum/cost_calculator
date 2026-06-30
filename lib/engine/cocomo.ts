import { COCOMO_COEFFICIENTS } from "./constants";
import { DEFAULT_COST_DRIVERS } from "./constants";
import type { CocomoCategory, CocomoCostDriverKey, CocomoMode } from "./types";

export interface CocomoOutput {
  eaf: number;
  effortPersonMonths: number;
  scheduleMonths: number;
  peopleRequired: number; // rounded up to whole people (you cannot staff a fraction of a person)
}

export function computeEaf(costDrivers: Partial<Record<CocomoCostDriverKey, number>> = DEFAULT_COST_DRIVERS): number {
  return (Object.keys(DEFAULT_COST_DRIVERS) as CocomoCostDriverKey[]).reduce((product, key) => {
    const value = costDrivers[key];
    const multiplier = typeof value === "number" && Number.isFinite(value) && value > 0 ? value : 1;
    return product * multiplier;
  }, 1);
}

export function cocomoBasic(
  kloc: number,
  mode: CocomoMode,
  category: CocomoCategory = "organic",
  costDrivers: Partial<Record<CocomoCostDriverKey, number>> = DEFAULT_COST_DRIVERS,
): CocomoOutput {
  const { a, b, c, d } = COCOMO_COEFFICIENTS[mode][category];
  const safeKloc = Math.max(0, kloc);
  const eaf = mode === "intermediate" ? computeEaf(costDrivers) : 1;
  const effort = a * Math.pow(safeKloc, b) * eaf;
  const schedule = c * Math.pow(effort, d);
  // People are whole staff, so always round up to the next whole person.
  const peopleRequired = Math.ceil(schedule > 0 ? effort / schedule : 0);
  return { eaf, effortPersonMonths: effort, scheduleMonths: schedule, peopleRequired };
}
