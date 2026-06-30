"use client";

import { useMemo } from "react";
import {
  COCOMO_CATEGORY_LABELS,
  COCOMO_COST_DRIVERS,
  COCOMO_MODE_LABELS,
  TECHNIQUE_META,
} from "@/lib/engine/constants";
import { estimateCocomo } from "@/lib/engine/estimate";
import type { Scenario } from "@/lib/engine/types";
import { gbp, intNum, num } from "@/lib/format";
import { Calc } from "./Calc";
import { TechniqueHeader } from "./TechniqueHeader";

interface Props {
  scenario: Scenario;
}

export function SummaryStep({ scenario }: Props) {
  const result = useMemo(() => estimateCocomo({ ...scenario, technique: "cocomo" }), [scenario]);
  const meta = TECHNIQUE_META.cocomo;

  return (
    <div className="space-y-6 print:space-y-3">
      <TechniqueHeader
        step={3}
        title="Summary and result"
        technique={meta.name}
        blurb="Every input and formula that produced the result, in order. Use the browser print dialog to export a PDF for your report."
      />

      <section className="card p-6">
        <h3 className="text-base font-semibold text-qm-ink">Scope</h3>
        {scenario.name && <p className="mt-1 text-sm font-medium text-slate-700">{scenario.name}</p>}
        <p className="mt-2 whitespace-pre-line text-sm text-slate-600">
          {scenario.description || <em className="text-slate-400">No description provided.</em>}
        </p>
      </section>

      <section className="card p-6">
        <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Estimated cost</p>
        <h3 className="mt-1 text-3xl font-semibold text-qm-ink">{gbp(result.finalCost)}</h3>
      </section>

      <section className="card p-6">
        <h3 className="text-base font-semibold text-qm-ink">Calculation chain</h3>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
          <li>
            <strong className="font-semibold text-qm-ink">KLOC</strong> (thousands of lines of code) is the entered
            code size.
          </li>
          <li>
            <strong className="font-semibold text-qm-ink">EAF</strong> (Effort Adjustment Factor) applies only to
            Intermediate COCOMO and is the product of all the cost-driver multipliers.
          </li>
        </ul>

        <div className="mt-4 grid gap-3 lg:grid-cols-2">
          {result.mode === "intermediate" && (
            <Calc
              title="Effort Adjustment Factor (EAF)"
              lines={COCOMO_COST_DRIVERS.map((driver) => ({
                label: driver.label,
                expression: num(scenario.costDrivers[driver.key] ?? 1, 2),
              }))}
              result={{ label: "EAF", value: num(result.eaf, 4) }}
            />
          )}
          <Calc
            title={`Effort (${COCOMO_CATEGORY_LABELS[result.category]}, ${COCOMO_MODE_LABELS[result.mode]})`}
            lines={[
              {
                label: "Formula",
                expression: result.mode === "intermediate" ? "E = a x KLOC^b x EAF" : "E = a x KLOC^b",
              },
              {
                label: "Calculation",
                expression:
                  result.mode === "intermediate"
                    ? `E = ${result.a} x ${num(result.kloc, 2)}^${result.b} x ${num(result.eaf, 4)}`
                    : `E = ${result.a} x ${num(result.kloc, 2)}^${result.b}`,
              },
            ]}
            result={{ label: "Effort", value: `${num(result.effortPersonMonths, 2)} PM` }}
          />
          <Calc
            title="Development time"
            lines={[
              { label: "Formula", expression: "Tdev = c x E^d" },
              {
                label: "Calculation",
                expression: `Tdev = ${result.c} x ${num(result.effortPersonMonths, 2)}^${result.d}`,
              },
            ]}
            result={{ label: "Tdev", value: `${num(result.scheduleMonths, 2)} months` }}
          />
          <Calc
            title="People required"
            lines={[
              { label: "Formula", expression: "People = Effort / Tdev" },
              {
                label: "Calculation",
                expression: `People = ${num(result.effortPersonMonths, 2)} / ${num(result.scheduleMonths, 2)} = ${num(
                  result.scheduleMonths > 0 ? result.effortPersonMonths / result.scheduleMonths : 0,
                  2,
                )}`,
              },
            ]}
            result={{ label: "People", value: intNum(result.peopleRequired) }}
          />
          <Calc
            title="Cost"
            lines={[
              { label: "Formula", expression: "Cost = People x Average salary" },
              {
                label: "Calculation",
                expression: `Cost = ${intNum(result.peopleRequired)} x ${gbp(scenario.averageSalary)}`,
              },
            ]}
            result={{ label: "Cost", value: gbp(result.finalCost) }}
          />
        </div>
      </section>

      <div className="flex justify-end print:hidden">
        <button type="button" className="btn-primary" onClick={() => window.print()}>
          Print / Export PDF
        </button>
      </div>
    </div>
  );
}
