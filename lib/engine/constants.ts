import type { CocomoCategory, CocomoCostDriverKey, Complexity, CocomoMode, FpType } from "./types";

// Function-point weights, still used by the FPA engine (estimate dispatcher + tests).
export const FP_WEIGHTS: Record<FpType, Record<Complexity, number>> = {
  EI: { low: 3, avg: 4, high: 6 },
  EO: { low: 4, avg: 5, high: 7 },
  EQ: { low: 3, avg: 4, high: 6 },
  ILF: { low: 7, avg: 10, high: 15 },
  EIF: { low: 5, avg: 7, high: 10 },
};

export interface CocomoCoefficients {
  a: number;
  b: number;
  c: number;
  d: number;
}

// COCOMO coefficients, keyed first by model variant (basic / intermediate),
// then by project class (organic / semi-detached / embedded). Values are the
// standard COCOMO 81 tables (see GeeksforGeeks COCOMO article). Effort
// E = a * KLOC^b (* EAF for intermediate); time Tdev = c * E^d.
export const COCOMO_COEFFICIENTS: Record<CocomoMode, Record<CocomoCategory, CocomoCoefficients>> = {
  basic: {
    organic: { a: 2.4, b: 1.05, c: 2.5, d: 0.38 },
    semiDetached: { a: 3.0, b: 1.12, c: 2.5, d: 0.35 },
    embedded: { a: 3.6, b: 1.2, c: 2.5, d: 0.32 },
  },
  intermediate: {
    organic: { a: 3.2, b: 1.05, c: 2.5, d: 0.38 },
    semiDetached: { a: 3.0, b: 1.12, c: 2.5, d: 0.35 },
    embedded: { a: 2.8, b: 1.2, c: 2.5, d: 0.32 },
  },
};

export const COCOMO_MODE_LABELS: Record<CocomoMode, string> = {
  basic: "Basic COCOMO",
  intermediate: "Intermediate COCOMO",
};

export const COCOMO_MODE_DESCRIPTIONS: Record<CocomoMode, string> = {
  basic:
    "Effort and time from code size alone (E = a × KLOC^b). Quick rough estimate that ignores team, tooling and product factors.",
  intermediate:
    "Basic COCOMO refined by 15 cost drivers, multiplied together into an Effort Adjustment Factor (EAF) that scales the effort up or down.",
};

// The three project classes, with the KLOC ranges and descriptions from the
// COCOMO model. Shown to the user so they can pick the right class.
export const COCOMO_CATEGORIES: {
  key: CocomoCategory;
  label: string;
  klocRange: string;
  description: string;
}[] = [
  {
    key: "organic",
    label: "Organic",
    klocRange: "2 – 50 KLOC",
    description:
      "A small, experienced team working on a well-understood problem they have solved before, with few rigid constraints. Example: a simple inventory or payroll system.",
  },
  {
    key: "semiDetached",
    label: "Semi-Detached",
    klocRange: "50 – 300 KLOC",
    description:
      "A medium-sized project and team with mixed experience, sitting between organic and embedded. Some requirements are unfamiliar. Example: a database system, a compiler, or a new transaction processor.",
  },
  {
    key: "embedded",
    label: "Embedded",
    klocRange: "300+ KLOC",
    description:
      "A large, complex project with tight hardware, software and regulatory constraints that demands the most creativity and experience. Example: real-time flight control or large banking infrastructure.",
  },
];

export const COCOMO_CATEGORY_LABELS: Record<CocomoCategory, string> = {
  organic: "Organic",
  semiDetached: "Semi-Detached",
  embedded: "Embedded",
};

export const COCOMO_COST_DRIVERS: { key: CocomoCostDriverKey; label: string; hint: string }[] = [
  { key: "reliability", label: "Required reliability", hint: "How damaging would a failure be?" },
  { key: "database", label: "Database size", hint: "How large is the stored data compared with the code?" },
  { key: "complexity", label: "Product complexity", hint: "How much complex logic, processing or control is needed?" },
  { key: "performance", label: "Performance constraint", hint: "How strict are speed or memory limits?" },
  { key: "analystCapability", label: "Analyst capability", hint: "How experienced are the analysts?" },
  { key: "programmerCapability", label: "Programmer capability", hint: "How experienced are the developers?" },
  { key: "experience", label: "Application experience", hint: "How familiar is the team with this type of system?" },
  { key: "tools", label: "Software tools", hint: "How strong are the tools, automation and environment?" },
];

export const DEFAULT_COST_DRIVERS: Record<CocomoCostDriverKey, number> = {
  reliability: 1,
  database: 1,
  complexity: 1,
  performance: 1,
  analystCapability: 1,
  programmerCapability: 1,
  experience: 1,
  tools: 1,
};

// Metadata for the COCOMO route (the only technique surfaced in the app).
export const TECHNIQUE_META = {
  cocomo: {
    name: "COCOMO",
    tagline: "Effort and time from code size",
    bestWhen:
      "Best when you already have a size in thousands of lines of code (KLOC) and want effort, schedule and cost from a calibrated algorithmic model.",
    formula: "E = a × KLOC^b, then hours, then cost",
    outputs: "Effort, development time, people required and cost",
  },
};

// 12 General System Characteristics, matching the IOT591U module slide.
// (The full IFPUG variant has 14; the two omitted here are "End-user efficiency"
// and "Online update".) Each rated 0..5 -> TDI in [0, 60] -> VAF in [0.65, 1.25].
export const GSC_LABELS = [
  "Data communication",
  "Distributed data processing",
  "Performance",
  "Heavily used configuration",
  "Transaction rate",
  "On-line data entry",
  "Complex processing",
  "Reusability",
  "Installation ease",
  "Operational ease",
  "Facilitate change",
  "Multiple sites",
] as const;

export const GSC_COUNT = GSC_LABELS.length;
