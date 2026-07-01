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

export type CocomoCostDriverGroup = "Product attributes" | "Hardware attributes" | "Personnel attributes" | "Project attributes";
export type CocomoRating = "veryLow" | "low" | "nominal" | "high" | "veryHigh" | "extraHigh";

export const COCOMO_RATINGS: { key: CocomoRating; label: string }[] = [
  { key: "veryLow", label: "Very Low" },
  { key: "low", label: "Low" },
  { key: "nominal", label: "Nominal" },
  { key: "high", label: "High" },
  { key: "veryHigh", label: "Very High" },
  { key: "extraHigh", label: "Extra High" },
];

export const COCOMO_COST_DRIVERS: {
  key: CocomoCostDriverKey;
  label: string;
  hint: string;
  group: CocomoCostDriverGroup;
  ratings: Partial<Record<CocomoRating, number>>;
}[] = [
  {
    key: "reliability",
    label: "Required software reliability",
    hint: "How damaging would a software failure be?",
    group: "Product attributes",
    ratings: { veryLow: 0.75, low: 0.88, nominal: 1, high: 1.15, veryHigh: 1.4 },
  },
  {
    key: "database",
    label: "Size of application database",
    hint: "How large is the stored data compared with the program size?",
    group: "Product attributes",
    ratings: { low: 0.94, nominal: 1, high: 1.08, veryHigh: 1.16 },
  },
  {
    key: "complexity",
    label: "Complexity of the product",
    hint: "How much complex logic, control, processing or interface work is needed?",
    group: "Product attributes",
    ratings: { veryLow: 0.7, low: 0.85, nominal: 1, high: 1.15, veryHigh: 1.3, extraHigh: 1.65 },
  },
  {
    key: "performance",
    label: "Run-time performance constraints",
    hint: "How strict are the run-time performance constraints?",
    group: "Hardware attributes",
    ratings: { nominal: 1, high: 1.11, veryHigh: 1.3, extraHigh: 1.66 },
  },
  {
    key: "storage",
    label: "Memory constraints",
    hint: "How strict are the main storage or memory constraints?",
    group: "Hardware attributes",
    ratings: { nominal: 1, high: 1.06, veryHigh: 1.21, extraHigh: 1.56 },
  },
  {
    key: "virtualMachineVolatility",
    label: "Volatility of the virtual machine environment",
    hint: "How often does the target hardware or software environment change?",
    group: "Hardware attributes",
    ratings: { low: 0.87, nominal: 1, high: 1.15, veryHigh: 1.3 },
  },
  {
    key: "turnaround",
    label: "Required turnaround time",
    hint: "How tight is the required computer turnaround time?",
    group: "Hardware attributes",
    ratings: { low: 0.87, nominal: 1, high: 1.07, veryHigh: 1.15 },
  },
  {
    key: "analystCapability",
    label: "Analyst capability",
    hint: "How capable and experienced are the analysts?",
    group: "Personnel attributes",
    ratings: { veryLow: 1.46, low: 1.19, nominal: 1, high: 0.86, veryHigh: 0.71 },
  },
  {
    key: "applicationExperience",
    label: "Applications experience",
    hint: "How familiar is the team with this type of application?",
    group: "Personnel attributes",
    ratings: { veryLow: 1.29, low: 1.13, nominal: 1, high: 0.91, veryHigh: 0.82 },
  },
  {
    key: "programmerCapability",
    label: "Software engineer capability",
    hint: "How capable and experienced are the developers?",
    group: "Personnel attributes",
    ratings: { veryLow: 1.42, low: 1.17, nominal: 1, high: 0.86, veryHigh: 0.7 },
  },
  {
    key: "virtualMachineExperience",
    label: "Virtual machine experience",
    hint: "How experienced is the team with the target machine environment?",
    group: "Personnel attributes",
    ratings: { veryLow: 1.21, low: 1.1, nominal: 1, high: 0.9 },
  },
  {
    key: "languageExperience",
    label: "Programming language experience",
    hint: "How experienced is the team with the programming language?",
    group: "Personnel attributes",
    ratings: { veryLow: 1.14, low: 1.07, nominal: 1, high: 0.95 },
  },
  {
    key: "modernPractices",
    label: "Application of software engineering methods",
    hint: "How mature are the development methods and practices?",
    group: "Project attributes",
    ratings: { veryLow: 1.24, low: 1.1, nominal: 1, high: 0.91, veryHigh: 0.82 },
  },
  {
    key: "tools",
    label: "Use of software tools",
    hint: "How strong are the tools, automation and environment?",
    group: "Project attributes",
    ratings: { veryLow: 1.24, low: 1.1, nominal: 1, high: 0.91, veryHigh: 0.83 },
  },
  {
    key: "schedule",
    label: "Required development schedule",
    hint: "How compressed or extended is the required schedule?",
    group: "Project attributes",
    ratings: { veryLow: 1.23, low: 1.08, nominal: 1, high: 1.04, veryHigh: 1.1 },
  },
];

export const DEFAULT_COST_DRIVERS: Record<CocomoCostDriverKey, number> = {
  reliability: 1,
  database: 1,
  complexity: 1,
  performance: 1,
  storage: 1,
  virtualMachineVolatility: 1,
  turnaround: 1,
  analystCapability: 1,
  applicationExperience: 1,
  programmerCapability: 1,
  virtualMachineExperience: 1,
  languageExperience: 1,
  modernPractices: 1,
  tools: 1,
  schedule: 1,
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
