"use client";

import type { CalculatorInput, ProcurementResult } from "@/lib/types";

interface Props {
  input: CalculatorInput;
  procurement: ProcurementResult;
}

function profileLine(input: CalculatorInput): string {
  const parts: string[] = [];
  parts.push(
    input.supplierSize === "eme"
      ? "EME"
      : input.supplierSize === "qse"
        ? "QSE"
        : "Large",
  );
  if (input.supplierBlackWomenOwned) parts.push("100% Black Women-owned");
  else if (input.supplierBlackOwned) parts.push("Black-owned");
  if (input.supplierLevel !== "non_compliant") {
    parts.push(`Level ${input.supplierLevel}`);
  } else {
    parts.push("Non-Compliant");
  }
  parts.push(input.isAccredited ? "QCTO/SETA" : "Non-accredited");
  return parts.join(" · ");
}

export function ScenarioPositioning({ input, procurement }: Props) {
  const profile = profileLine(input);
  const triggered = procurement.triggeredCount;

  return (
    <section
      className="rounded-lg border border-[var(--border)] p-5"
      style={{ background: "rgba(232, 119, 34, 0.05)" }}
    >
      <p className="text-xs uppercase tracking-wider text-[var(--purple)] font-semibold mb-2">
        Scenario positioning
      </p>
      <p className="text-sm text-[var(--navy)] leading-relaxed">
        Your supplier profile (<strong>{profile}</strong>) triggers{" "}
        <strong>{triggered} of 5</strong> Statement 400 sub-indicators.
      </p>
      <p className="text-sm text-[var(--navy)] leading-relaxed mt-1.5">
        A generic Level 1 supplier triggers <strong>1</strong>.
      </p>
      <p className="text-xs text-gray-600 mt-3 italic">
        Full four-scenario comparison with chart available in your PDF report ↓
      </p>
    </section>
  );
}
