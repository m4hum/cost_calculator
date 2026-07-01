"use client";

import { Fragment, type Dispatch } from "react";
import {
  COCOMO_CATEGORIES,
  COCOMO_COEFFICIENTS,
  COCOMO_COST_DRIVERS,
  COCOMO_MODE_DESCRIPTIONS,
  COCOMO_MODE_LABELS,
  COCOMO_RATINGS,
} from "@/lib/engine/constants";
import type { CocomoMode, Scenario } from "@/lib/engine/types";
import { hasError, type ValidationError } from "@/lib/engine/validate";
import type { Action } from "@/lib/state/scenarioReducer";
import { CostInputs } from "./CostInputs";
import { NumberField } from "./NumberField";

interface Props {
  scenario: Scenario;
  dispatch: Dispatch<Action>;
  errors: ValidationError[];
}

const MODES: CocomoMode[] = ["basic", "intermediate"];

export function CocomoRoute({ scenario, dispatch, errors }: Props) {
  return (
    <div className="space-y-6">
      <section className="card p-6">
        <h3 className="text-base font-semibold text-qm-ink">COCOMO inputs</h3>
        <p className="mt-1 text-sm text-slate-600">
          Constructive Cost Model (COCOMO) estimates effort from code size. Thousands of Lines of Code (KLOC) means
          the expected source code size divided by 1,000. Effort is returned in person-months.
        </p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="kloc" className="label">
              Project size in Thousands of Lines of Code (KLOC)
            </label>
            <NumberField
              id="kloc"
              value={scenario.kloc}
              min={0}
              step={0.5}
              suffix="KLOC"
              invalid={hasError(errors, "kloc")}
              onChange={(v) => dispatch({ type: "SET_KLOC", value: v })}
            />
            <p className="mt-1 text-xs text-slate-500">Example: enter 10 for about 10,000 lines of code.</p>
          </div>
          <CostInputs scenario={scenario} dispatch={dispatch} errors={errors} />
        </div>

        <p className="label mt-6">COCOMO variant</p>
        <div className="grid gap-3 sm:grid-cols-2">
          {MODES.map((mode) => {
            const active = scenario.cocomoMode === mode;
            const coeffs = COCOMO_COEFFICIENTS[mode][scenario.cocomoCategory];
            return (
              <button
                key={mode}
                type="button"
                onClick={() => dispatch({ type: "SET_COCOMO_MODE", mode })}
                className={`flex flex-col rounded-lg border p-4 text-left transition-colors ${
                  active ? "border-qm-accent bg-qm-soft" : "border-qm-line bg-white hover:border-qm-accent"
                }`}
              >
                <div className="text-sm font-semibold text-qm-ink">{COCOMO_MODE_LABELS[mode]}</div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{COCOMO_MODE_DESCRIPTIONS[mode]}</p>
                <div className="mt-3 font-calc text-xs text-slate-500">
                  a = {coeffs.a}, b = {coeffs.b}, c = {coeffs.c}, d = {coeffs.d}
                </div>
              </button>
            );
          })}
        </div>

        <p className="label mt-5">Project category</p>
        <p className="mb-3 text-sm text-slate-600">
          The category sets the a, b, c and d coefficients for the selected COCOMO variant. Pick the one that matches
          your project&apos;s size, team experience and constraints; the KLOC range is a guide.
        </p>
        <div className="grid gap-3 sm:grid-cols-3">
          {COCOMO_CATEGORIES.map((cat) => {
            const active = scenario.cocomoCategory === cat.key;
            const coeffs = COCOMO_COEFFICIENTS[scenario.cocomoMode][cat.key];
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => dispatch({ type: "SET_COCOMO_CATEGORY", category: cat.key })}
                className={`flex flex-col rounded-lg border p-4 text-left transition-colors ${
                  active ? "border-qm-accent bg-qm-soft" : "border-qm-line bg-white hover:border-qm-accent"
                }`}
              >
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold text-qm-ink">{cat.label}</span>
                  <span className="text-xs font-medium text-slate-500">{cat.klocRange}</span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{cat.description}</p>
                <div className="mt-3 font-calc text-xs text-slate-500">
                  a = {coeffs.a}, b = {coeffs.b}, c = {coeffs.c}, d = {coeffs.d}
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {scenario.cocomoMode === "intermediate" && (
        <section className="card p-6">
          <h3 className="text-base font-semibold text-qm-ink">Intermediate cost drivers</h3>
          <p className="mt-1 text-sm text-slate-600">
            Choose one preset rating for each driver. The selected multipliers are multiplied together to form the EAF.
          </p>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-sm">
              <thead>
                <tr>
                  <th className="border border-qm-line bg-slate-50 px-3 py-2 text-left font-semibold text-qm-ink">
                    Cost drivers
                  </th>
                  {COCOMO_RATINGS.map((rating) => (
                    <th
                      key={rating.key}
                      className="border border-qm-line bg-slate-50 px-2 py-2 text-center text-xs font-semibold text-qm-ink"
                    >
                      {rating.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COCOMO_COST_DRIVERS.map((driver, index) => {
                  const previous = COCOMO_COST_DRIVERS[index - 1];
                  const showGroup = !previous || previous.group !== driver.group;
                  const selected = scenario.costDrivers[driver.key] ?? 1;
                  const field = `costDriver:${driver.key}`;

                  return (
                    <Fragment key={driver.key}>
                      {showGroup && (
                        <tr key={`${driver.group}-heading`}>
                          <td
                            colSpan={COCOMO_RATINGS.length + 1}
                            className="border border-qm-line bg-slate-100 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-600"
                          >
                            {driver.group}
                          </td>
                        </tr>
                      )}
                      <tr>
                        <th
                          scope="row"
                          className={`border border-qm-line px-3 py-2 text-left align-middle font-medium text-qm-ink ${
                            hasError(errors, field) ? "bg-red-50" : "bg-white"
                          }`}
                          title={driver.hint}
                        >
                          {driver.label}
                        </th>
                        {COCOMO_RATINGS.map((rating) => {
                          const value = driver.ratings[rating.key];
                          const active = value === selected;
                          return (
                            <td key={rating.key} className="border border-qm-line bg-white p-1 text-center align-middle">
                              {value ? (
                                <button
                                  type="button"
                                  onClick={() => dispatch({ type: "SET_COST_DRIVER", key: driver.key, value })}
                                  className={`min-h-9 w-full rounded-md px-2 py-1 font-calc text-xs transition-colors ${
                                    active
                                      ? "bg-qm-accent text-white"
                                      : "bg-white text-slate-700 hover:bg-qm-soft hover:text-qm-ink"
                                  }`}
                                  aria-pressed={active}
                                  aria-label={`${driver.label}: ${rating.label} (${value.toFixed(2)})`}
                                >
                                  {value.toFixed(2)}
                                </button>
                              ) : (
                                <span className="block min-h-9" aria-hidden="true" />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
