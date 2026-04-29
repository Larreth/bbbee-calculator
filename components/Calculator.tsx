"use client";

import { useMemo, useState } from "react";
import {
  buildScenarios,
  calculateProcurementRecognition,
  calculateSkillsDevelopmentScore,
  calculateStructuralCeiling,
  isAllocationValid,
} from "@/lib/calc";
import { DEFAULTS } from "@/lib/constants";
import type { CalculatorInput } from "@/lib/types";
import { track } from "@/lib/format";
import { InputPanel } from "./InputPanel";
import { SkillsDevelopmentCard } from "./SkillsDevelopmentCard";
import { ProcurementCard } from "./ProcurementCard";
import { ScenarioPositioning } from "./ScenarioPositioning";
import { InsightCallout } from "./InsightCallout";
import { DownloadReport } from "./DownloadReport";

const INITIAL: CalculatorInput = {
  payroll: DEFAULTS.payroll,
  headcount: DEFAULTS.headcount,
  blackEmployeePercent: DEFAULTS.blackEmployeePercent,
  industry: "generic",
  totalSpendPercent: DEFAULTS.totalSpendPercent,
  allocation: DEFAULTS.allocation,
  unemployedLearnerPercent: DEFAULTS.unemployedLearnerPercent,
  numberOfLearners: DEFAULTS.numberOfLearners,
  absorptionRate: DEFAULTS.absorptionRate,
  isAccredited: DEFAULTS.isAccredited,
  supplierLevel: "1", // Melsoft scenario as default
  supplierSize: "eme",
  supplierBlackOwned: true,
  supplierBlackWomenOwned: true,
  supplierYouthOwned: true,
};

export function Calculator() {
  const [input, setInput] = useState<CalculatorInput>(INITIAL);

  const validAllocation = isAllocationValid(input);

  const handleChange = (next: CalculatorInput) => {
    setInput(next);
    track("calculator_used");
  };

  const sd = useMemo(
    () => calculateSkillsDevelopmentScore(input),
    [input],
  );
  const proc = useMemo(
    () => calculateProcurementRecognition(input),
    [input],
  );
  const scenarios = useMemo(() => buildScenarios(input), [input]);
  const ceiling = useMemo(
    () => calculateStructuralCeiling(input.totalSpendPercent),
    [input.totalSpendPercent],
  );

  return (
    <div className="space-y-7">
      <InputPanel value={input} onChange={handleChange} />

      <div id="results" className="scroll-mt-6 space-y-5 pt-1">
        {!validAllocation ? (
          <div className="border border-[var(--maroon)] bg-red-50 text-[var(--maroon)] rounded-lg p-3 text-sm">
            Allocation must sum to 100% before results are reliable.
            Currently:{" "}
            {input.allocation.general +
              input.allocation.disability +
              input.allocation.bursary +
              input.allocation.learnership}
            %.
          </div>
        ) : null}

        <div className="grid md:grid-cols-2 gap-5">
          <SkillsDevelopmentCard
            result={sd}
            totalSpendPercent={input.totalSpendPercent}
            ceiling={ceiling}
          />
          <ProcurementCard result={proc} />
        </div>

        <InsightCallout input={input} procurement={proc} />

        <ScenarioPositioning input={input} procurement={proc} />

        <DownloadReport
          input={input}
          sd={sd}
          procurement={proc}
          scenarios={scenarios}
        />
      </div>
    </div>
  );
}
