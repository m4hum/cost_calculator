import { describe, expect, it } from "vitest";
import { GSC_COUNT } from "../constants";
import { cocomoBasic, computeEaf } from "../cocomo";
import { estimate, estimateCocomo, estimateFpa } from "../estimate";
import { computeAFP, computeTdi, computeUFP, computeVafFromGsc } from "../fpa";
import { emptyScenario, exampleScenario } from "../scenarios";
import { scopeErrors, techniqueErrors } from "../validate";

describe("FPA sizing", () => {
  it("sums the example scenario to 73 UFP", () => {
    expect(computeUFP(exampleScenario().components)).toBe(73);
  });

  it("uses the 12-factor GSC variant", () => {
    expect(GSC_COUNT).toBe(12);
  });

  it("slide worked example: TDI=32 -> VAF=0.97", () => {
    const gsc = [1, 0, 2, 1, 4, 4, 2, 4, 5, 5, 4, 0];
    expect(computeTdi(gsc)).toBe(32);
    expect(computeVafFromGsc(gsc)).toBeCloseTo(0.97, 4);
  });

  it("AFP = UFP when GSC off; = UFP * VAF when on", () => {
    expect(computeAFP(73, false, 1.5)).toBe(73);
    expect(computeAFP(73, true, 0.97)).toBeCloseTo(70.81, 2);
  });
});

describe("Route A - FPA estimate", () => {
  const r = estimateFpa(exampleScenario());

  it("produces 73 UFP and AFP when GSC is off", () => {
    expect(r.ufp).toBe(73);
    expect(r.afp).toBe(73);
    expect(r.vaf).toBe(1);
  });

  it("effort = AFP x hoursPerFp = 73 x 12 = 876 hours", () => {
    expect(r.effortHours).toBe(876);
  });

  it("base cost = 876 x 60 = 52,560", () => {
    expect(r.baseCost).toBe(52560);
  });

  it("final cost with 20% contingency = 63,072", () => {
    expect(r.finalCost).toBeCloseTo(63072, 5);
  });
});

describe("Route B - COCOMO estimate", () => {
  const scenario = {
    ...emptyScenario(),
    technique: "cocomo" as const,
    kloc: 10,
    cocomoMode: "basic" as const,
    averageSalary: 50,
  };
  const r = estimateCocomo(scenario);

  it("basic effort E = 2.4 x 10^1.05 person-months", () => {
    expect(r.effortPersonMonths).toBeCloseTo(2.4 * Math.pow(10, 1.05), 4);
  });

  it("development time Tdev = 2.5 x E^0.38", () => {
    expect(r.scheduleMonths).toBeCloseTo(2.5 * Math.pow(r.effortPersonMonths, 0.38), 4);
  });

  it("people required = effort / development time, rounded UP to whole people", () => {
    expect(r.peopleRequired).toBe(Math.ceil(r.effortPersonMonths / r.scheduleMonths));
    expect(Number.isInteger(r.peopleRequired)).toBe(true);
  });

  it("cost = people required x average salary", () => {
    expect(r.finalCost).toBeCloseTo(r.peopleRequired * scenario.averageSalary, 4);
  });

  it("basic mode defaults to Organic coefficients (a=2.4, b=1.05)", () => {
    expect(r.category).toBe("organic");
    expect(r.a).toBe(2.4);
    expect(r.b).toBe(1.05);
  });

  it("intermediate Organic uses a=3.2, b=1.05 and applies the EAF", () => {
    const intermediate = estimateCocomo({
      ...scenario,
      cocomoMode: "intermediate",
      costDrivers: { ...scenario.costDrivers, reliability: 1.1, complexity: 1.2 },
    });

    expect(intermediate.category).toBe("organic");
    expect(intermediate.a).toBe(3.2);
    expect(intermediate.b).toBe(1.05);
    expect(intermediate.eaf).toBeCloseTo(1.32, 4);
    expect(intermediate.effortPersonMonths).toBeCloseTo(3.2 * Math.pow(10, 1.05) * 1.32, 4);
  });

  it("category changes the coefficients (semi-detached and embedded, basic)", () => {
    const semi = estimateCocomo({ ...scenario, cocomoCategory: "semiDetached" });
    expect(semi.a).toBe(3.0);
    expect(semi.b).toBe(1.12);
    expect(semi.effortPersonMonths).toBeCloseTo(3.0 * Math.pow(10, 1.12), 4);

    const embedded = estimateCocomo({ ...scenario, cocomoCategory: "embedded" });
    expect(embedded.a).toBe(3.6);
    expect(embedded.b).toBe(1.2);
    expect(embedded.effortPersonMonths).toBeCloseTo(3.6 * Math.pow(10, 1.2), 4);
  });

  it("cocomoBasic helper matches", () => {
    const h = cocomoBasic(10, "basic", "organic");
    expect(h.effortPersonMonths).toBeCloseTo(r.effortPersonMonths, 6);
  });

  it("computeEaf multiplies cost-driver values", () => {
    expect(computeEaf({ reliability: 1.1, database: 0.9 })).toBeCloseTo(0.99, 4);
  });
});

describe("Dispatcher", () => {
  it("routes to the selected technique", () => {
    expect(estimate({ ...exampleScenario(), technique: "fpa" }).technique).toBe("fpa");
    expect(estimate({ ...exampleScenario(), technique: "cocomo", kloc: 5 }).technique).toBe("cocomo");
  });
});

describe("Validation", () => {
  it("scope requires a name only", () => {
    const blank = emptyScenario();
    const e = scopeErrors(blank);
    expect(e.some((x) => x.field === "name")).toBe(true);
    expect(e.some((x) => x.field === "description")).toBe(false);
  });

  it("scope passes once the project has a name", () => {
    const ok = { ...emptyScenario(), name: "App" };
    expect(scopeErrors(ok)).toHaveLength(0);
  });

  it("FPA requires at least one component", () => {
    const s = { ...emptyScenario(), technique: "fpa" as const };
    expect(techniqueErrors(s).some((x) => x.field === "components")).toBe(true);
  });

  it("FPA passes with the example components", () => {
    expect(techniqueErrors(exampleScenario())).toHaveLength(0);
  });

  it("COCOMO requires KLOC > 0", () => {
    const s = { ...emptyScenario(), technique: "cocomo" as const, kloc: 0 };
    expect(techniqueErrors(s).some((x) => x.field === "kloc")).toBe(true);
  });

  it("COCOMO passes with a valid KLOC and salary", () => {
    const s = { ...emptyScenario(), technique: "cocomo" as const, kloc: 10, averageSalary: 50 };
    expect(techniqueErrors(s)).toHaveLength(0);
  });

  it("COCOMO flags a missing salary (default is 0)", () => {
    const s = { ...emptyScenario(), technique: "cocomo" as const, kloc: 10 };
    expect(techniqueErrors(s).some((x) => x.field === "averageSalary")).toBe(true);
  });
});
