"use client";

import type { Dispatch } from "react";
import type { Scenario } from "@/lib/engine/types";
import { hasError, type ValidationError } from "@/lib/engine/validate";
import type { Action } from "@/lib/state/scenarioReducer";
import { NumberField } from "./NumberField";

interface Props {
  scenario: Scenario;
  dispatch: Dispatch<Action>;
  errors: ValidationError[];
}

export function CostInputs({ scenario, dispatch, errors }: Props) {
  return (
    <div>
      <label htmlFor="averageSalary" className="label">
        Average monthly salary
      </label>
      <NumberField
        id="averageSalary"
        value={scenario.averageSalary}
        min={0}
        step={1}
        prefix="GBP"
        invalid={hasError(errors, "averageSalary")}
        onChange={(value) => dispatch({ type: "SET_AVERAGE_SALARY", value })}
      />
    </div>
  );
}
