"use client";

import type { Dispatch } from "react";
import {
  COCOMO_CATEGORIES,
  COCOMO_COEFFICIENTS,
  COCOMO_COST_DRIVERS,
  COCOMO_MODE_DESCRIPTIONS,
  COCOMO_MODE_LABELS,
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

        <p className="label mt-5">Project category</p>
        <p className="mb-3 text-sm text-slate-600">
          The category sets the a, b, c and d coefficients. Pick the one that matches your project&apos;s size,
          team experience and constraints, the KLOC range is a guide.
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
      </section>

      {scenario.cocomoMode === "intermediate" && (
        <section className="card p-6">
          <h3 className="text-base font-semibold text-qm-ink">Intermediate cost drivers</h3>
          <p className="mt-1 text-sm text-slate-600">
            The Effort Adjustment Factor (EAF) is the product of all the cost-driver multipliers. Set each driver to:
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-600">
            <li>
              <strong className="font-semibold text-qm-ink">1</strong> when it has a normal effect
            </li>
            <li>
              <strong className="font-semibold text-qm-ink">above 1</strong> when it increases effort
            </li>
            <li>
              <strong className="font-semibold text-qm-ink">below 1</strong> when it reduces effort
            </li>
          </ul>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {COCOMO_COST_DRIVERS.map((driver) => {
              const field = `costDriver:${driver.key}`;
              return (
                <div key={driver.key}>
                  <label htmlFor={driver.key} className="label">
                    {driver.label}
                  </label>
                  <NumberField
                    id={driver.key}
                    value={scenario.costDrivers[driver.key] ?? 1}
                    min={0.01}
                    step={0.01}
                    invalid={hasError(errors, field)}
                    onChange={(value) => dispatch({ type: "SET_COST_DRIVER", key: driver.key, value })}
                  />
                  <p className="mt-1 text-xs text-slate-500">{driver.hint}</p>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
