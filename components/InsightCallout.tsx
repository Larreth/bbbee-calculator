"use client";

import type { CalculatorInput, ProcurementResult } from "@/lib/types";

interface Props {
  input: CalculatorInput;
  procurement: ProcurementResult;
}

export function InsightCallout({ input, procurement }: Props) {
  const payrollM = (input.payroll / 1_000_000).toFixed(0);
  const triggered = procurement.triggeredCount;
  const isMelsoftProfile =
    input.supplierLevel === "1" &&
    input.supplierSize === "eme" &&
    input.supplierBlackOwned &&
    input.supplierBlackWomenOwned;

  return (
    <section className="rounded-lg p-7 md:p-8 bg-[var(--maroon)] text-white">
      <p className="text-xs uppercase tracking-wider text-orange-200 font-semibold mb-3">
        The insight
      </p>
      <p className="text-lg leading-relaxed">
        On <strong>R{payrollM}m payroll</strong> at{" "}
        <strong>{input.totalSpendPercent.toFixed(1)}%</strong> Skills
        Development spend, your current supplier triggers{" "}
        <strong>
          {triggered} of 5 Statement 400 sub-indicators
        </strong>
        {isMelsoftProfile
          ? " — the maximum available to a single supplier (QSE and EME are mutually exclusive). That is the empowerment-stack moat."
          : ". A 100% Black Women-owned EME at Level 1 — like Melsoft — would trigger 4 sub-indicators on the same Rand."}
      </p>
      <p className="text-base leading-relaxed mt-4 text-orange-100">
        Accreditation determines your Skills Development points. Supplier
        ownership profile determines how many Procurement gates each Rand
        opens on the buyer&apos;s scorecard. Same spend — different rules,
        different stacks.
      </p>
    </section>
  );
}
