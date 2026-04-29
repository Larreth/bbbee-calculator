/**
 * B-BBEE 2019 Amended Generic Codes — pure calculation functions.
 *
 * Two independent outputs from the same input:
 *  - calculateSkillsDevelopmentScore (Statement 300)
 *  - calculateProcurementRecognition (Statement 400)
 *
 * Supplier B-BBEE level affects ONLY procurement recognition.
 * Accreditation affects ONLY skills development recognition.
 */

import {
  ABSORPTION_MAX_POINTS,
  ABSORPTION_TARGET_RATE,
  ACCREDITED_RECOGNITION_FACTOR,
  NON_ACCREDITED_RECOGNITION_FACTOR,
  PP_SUB_INDICATORS,
  PROCUREMENT_MULTIPLIER,
  SD_2_1_1_POINTS,
  SD_2_1_1_TARGET_PERCENT,
  SD_2_1_2_1_POINTS,
  SD_2_1_2_1_TARGET_PERCENT,
  SD_2_1_2_2_POINTS,
  SD_2_1_2_2_TARGET_PERCENT,
  SD_2_2_POINTS,
  SD_2_2_TARGET_HEADCOUNT_PERCENT,
  SD_2_3_BONUS_POINTS,
  SD_BASE_POINTS,
  SD_TOTAL_MAX_POINTS,
} from "./constants";
import type {
  CalculatorInput,
  IndicatorBreakdown,
  ProcurementResult,
  ScenarioId,
  ScenarioResult,
  SkillsDevelopmentResult,
  SubIndicatorTrigger,
  SupplierLevel,
} from "./types";

/** Linear pro-rata up to target, capped. */
function proRata(actual: number, target: number, points: number): number {
  if (target <= 0) return 0;
  const ratio = Math.min(1, actual / target);
  return ratio * points;
}

function totalSpend(input: CalculatorInput): number {
  return (input.payroll * input.totalSpendPercent) / 100;
}

function recognitionFactor(isAccredited: boolean): number {
  return isAccredited
    ? ACCREDITED_RECOGNITION_FACTOR
    : NON_ACCREDITED_RECOGNITION_FACTOR;
}

/** Statement 300 — Skills Development. */
export function calculateSkillsDevelopmentScore(
  input: CalculatorInput,
): SkillsDevelopmentResult {
  const spend = totalSpend(input);
  const factor = recognitionFactor(input.isAccredited);

  // 2.1.1 — General SD spend on black people. Target 3.5% of leviable amount.
  const generalSpend = (spend * input.allocation.general) / 100 * factor;
  const generalActualPct = input.payroll > 0 ? generalSpend / input.payroll : 0;
  const points_2_1_1 = proRata(
    generalActualPct,
    SD_2_1_1_TARGET_PERCENT,
    SD_2_1_1_POINTS,
  );

  // 2.1.2.1 — Disability SD spend. Target 0.3%.
  const disabilitySpend =
    (spend * input.allocation.disability) / 100 * factor;
  const disabilityActualPct =
    input.payroll > 0 ? disabilitySpend / input.payroll : 0;
  const points_2_1_2_1 = proRata(
    disabilityActualPct,
    SD_2_1_2_1_TARGET_PERCENT,
    SD_2_1_2_1_POINTS,
  );

  // 2.1.2.2 — Bursaries. Target 2.5%. Provider accreditation does NOT apply
  // (different recognition mechanism — bursary funds accredited HEI programmes).
  const bursarySpend = (spend * input.allocation.bursary) / 100;
  const bursaryActualPct =
    input.payroll > 0 ? bursarySpend / input.payroll : 0;
  const points_2_1_2_2 = proRata(
    bursaryActualPct,
    SD_2_1_2_2_TARGET_PERCENT,
    SD_2_1_2_2_POINTS,
  );

  // 2.2 — Learnerships/apprenticeships/internships. Target 5% of headcount.
  // Combined indicator under 2019 amendment.
  const learnerHeadcountPct =
    input.headcount > 0 ? input.numberOfLearners / input.headcount : 0;
  const points_2_2 = proRata(
    learnerHeadcountPct,
    SD_2_2_TARGET_HEADCOUNT_PERCENT,
    SD_2_2_POINTS,
  );

  // 2.3 — Absorption of unemployed learners into permanent employment.
  // Linear pro-rata against the 5% target, capped at 5 points. No
  // over-target multiplier. Defaults to 0 when user has not modelled it.
  const absorptionBonus = Math.min(
    ABSORPTION_MAX_POINTS,
    ABSORPTION_MAX_POINTS * (input.absorptionRate / ABSORPTION_TARGET_RATE),
  );

  const indicators: IndicatorBreakdown[] = [
    {
      id: "2.1.1",
      label: "General SD spend on black people",
      pointsEarned: points_2_1_1,
      pointsAvailable: SD_2_1_1_POINTS,
      actual: generalActualPct,
      target: SD_2_1_1_TARGET_PERCENT,
      description: `${(generalActualPct * 100).toFixed(2)}% of payroll vs ${(
        SD_2_1_1_TARGET_PERCENT * 100
      ).toFixed(1)}% target`,
    },
    {
      id: "2.1.2.1",
      label: "SD spend on black people with disabilities",
      pointsEarned: points_2_1_2_1,
      pointsAvailable: SD_2_1_2_1_POINTS,
      actual: disabilityActualPct,
      target: SD_2_1_2_1_TARGET_PERCENT,
      description: `${(disabilityActualPct * 100).toFixed(2)}% of payroll vs ${(
        SD_2_1_2_1_TARGET_PERCENT * 100
      ).toFixed(1)}% target`,
    },
    {
      id: "2.1.2.2",
      label: "Bursaries for black students at HEIs",
      pointsEarned: points_2_1_2_2,
      pointsAvailable: SD_2_1_2_2_POINTS,
      actual: bursaryActualPct,
      target: SD_2_1_2_2_TARGET_PERCENT,
      description: `${(bursaryActualPct * 100).toFixed(2)}% of payroll vs ${(
        SD_2_1_2_2_TARGET_PERCENT * 100
      ).toFixed(1)}% target`,
    },
    {
      id: "2.2",
      label: "Learnerships, apprenticeships, internships",
      pointsEarned: points_2_2,
      pointsAvailable: SD_2_2_POINTS,
      actual: learnerHeadcountPct,
      target: SD_2_2_TARGET_HEADCOUNT_PERCENT,
      description: `${input.numberOfLearners}/${input.headcount} learners (${(
        learnerHeadcountPct * 100
      ).toFixed(1)}%) vs 5% target`,
    },
  ];

  const basePoints =
    points_2_1_1 + points_2_1_2_1 + points_2_1_2_2 + points_2_2;

  const bonus: IndicatorBreakdown = {
    id: "2.3",
    label: "Absorption bonus",
    pointsEarned: absorptionBonus,
    pointsAvailable: SD_2_3_BONUS_POINTS,
    actual: input.absorptionRate,
    target: ABSORPTION_TARGET_RATE,
    description:
      input.absorptionRate > 0
        ? `${(input.absorptionRate * 100).toFixed(1)}% absorption rate vs 5% target`
        : "Set your absorption rate in Advanced options to model these bonus points.",
  };

  return {
    totalPoints: basePoints + absorptionBonus,
    basePoints,
    bonusPoints: absorptionBonus,
    maxPoints: SD_TOTAL_MAX_POINTS,
    indicators,
    bonus,
  };
}

/**
 * Empowering Supplier deeming.
 * 2019 Codes: all EMEs and ≥51% Black-owned QSEs are auto-deemed Empowering
 * Suppliers. Larger entities must meet ≥3 of 6 criteria; we approximate by
 * treating any Level 1–7 supplier as an Empowering Supplier (Level 8 and
 * Non-Compliant excluded). VERIFY assumption with verifier before launch.
 */
function isEmpoweringSupplier(input: CalculatorInput): boolean {
  if (input.supplierLevel === "non_compliant" || input.supplierLevel === "8") {
    // Auto-deemed if EME, or ≥51% Black-owned QSE
    if (input.supplierSize === "eme") return true;
    if (input.supplierSize === "qse" && input.supplierBlackOwned) return true;
    return false;
  }
  return true;
}

/**
 * Compute which Statement 400 sub-indicators THIS supplier's spend triggers
 * on the buyer's scorecard. The buyer's points depend on their full
 * procurement basket — outside this calculator's scope. We surface which
 * gates this Rand opens, which is the supplier-side moat.
 */
function computeSubIndicators(
  input: CalculatorInput,
): SubIndicatorTrigger[] {
  const empowering = isEmpoweringSupplier(input);
  return PP_SUB_INDICATORS.map((s) => {
    let triggered = false;
    let reason = "";
    switch (s.id) {
      case "2.1.1":
        triggered = empowering;
        reason = empowering
          ? "Supplier is an Empowering Supplier."
          : "Level 8 / Non-Compliant suppliers do not qualify as Empowering Suppliers.";
        break;
      case "2.1.2":
        triggered = empowering && input.supplierSize === "qse";
        reason =
          input.supplierSize === "qse"
            ? "Supplier is a QSE."
            : `Supplier is ${input.supplierSize === "eme" ? "an EME" : "a Large Enterprise"}.`;
        break;
      case "2.1.3":
        triggered = empowering && input.supplierSize === "eme";
        reason =
          input.supplierSize === "eme"
            ? "Supplier is an EME."
            : `Supplier is ${input.supplierSize === "qse" ? "a QSE" : "a Large Enterprise"}.`;
        break;
      case "2.1.4":
        triggered = empowering && input.supplierBlackOwned;
        reason = input.supplierBlackOwned
          ? "Supplier is ≥51% Black-owned."
          : "Supplier is not ≥51% Black-owned.";
        break;
      case "2.1.5":
        triggered = empowering && input.supplierBlackWomenOwned;
        reason = input.supplierBlackWomenOwned
          ? "Supplier is ≥30% Black Women-owned."
          : "Supplier is not ≥30% Black Women-owned.";
        break;
    }
    return {
      id: s.id,
      label: s.label,
      target: s.target,
      pointsAvailable: s.points,
      triggered,
      reason,
      description: s.description,
    };
  });
}

/** Statement 400 — Preferential Procurement recognition (Rand value + sub-indicator stack). */
export function calculateProcurementRecognition(
  input: CalculatorInput,
): ProcurementResult {
  const spend = totalSpend(input);
  const multiplier = PROCUREMENT_MULTIPLIER[input.supplierLevel] ?? 0;
  const recognisedValue = spend * multiplier;

  const label =
    input.supplierLevel === "non_compliant"
      ? "Non-Compliant = 0%"
      : `Level ${input.supplierLevel} = ${(multiplier * 100).toFixed(0)}%`;

  const subIndicators = computeSubIndicators(input);
  const triggered = subIndicators.filter((s) => s.triggered);
  const triggeredCount = triggered.length;
  const triggeredPointsAvailable = triggered.reduce(
    (sum, s) => sum + s.pointsAvailable,
    0,
  );

  return {
    totalSpend: spend,
    multiplier,
    multiplierLabel: label,
    recognisedValue,
    supplierLevel: input.supplierLevel,
    subIndicators,
    triggeredCount,
    triggeredPointsAvailable,
    designatedGroup: input.supplierYouthOwned, // Statement 500 / sector — informational
  };
}

/** Short profile string used in scenario tables / PDF. */
export function supplierProfileSummary(input: CalculatorInput): string {
  const parts: string[] = [];
  parts.push(
    input.supplierSize === "eme"
      ? "EME"
      : input.supplierSize === "qse"
        ? "QSE"
        : "Large",
  );
  if (input.supplierBlackWomenOwned) parts.push("Black Women-owned");
  else if (input.supplierBlackOwned) parts.push("Black-owned");
  if (input.supplierLevel !== "non_compliant") {
    parts.push(`Level ${input.supplierLevel}`);
  } else {
    parts.push("Non-Compliant");
  }
  return parts.join(" · ");
}

function levelLabel(level: SupplierLevel): string {
  return level === "non_compliant" ? "Non-Compliant" : `Level ${level}`;
}
export { levelLabel };

/**
 * Build four scenarios designed to expose the empowerment-stack moat.
 * The point of A→D is to show that Skills Development moves with accreditation
 * and Procurement moves with supplier *ownership profile*, not just level.
 */
export function buildScenarios(input: CalculatorInput): ScenarioResult[] {
  const scenarios: Array<{
    id: ScenarioId;
    label: string;
    overrides: Partial<CalculatorInput>;
  }> = [
    {
      id: "A",
      label: "Default mistake — non-accredited Large Level 4",
      overrides: {
        isAccredited: false,
        supplierLevel: "4",
        supplierSize: "large",
        supplierBlackOwned: false,
        supplierBlackWomenOwned: false,
        supplierYouthOwned: false,
        scenario: "A",
      },
    },
    {
      id: "B",
      label: "Accredited Level 1 — but Large, not Black-owned",
      overrides: {
        isAccredited: true,
        supplierLevel: "1",
        supplierSize: "large",
        supplierBlackOwned: false,
        supplierBlackWomenOwned: false,
        supplierYouthOwned: false,
        scenario: "B",
      },
    },
    {
      id: "C",
      label: "Melsoft — Level 1, 100% Black Women-owned EME",
      overrides: {
        isAccredited: true,
        supplierLevel: "1",
        supplierSize: "eme",
        supplierBlackOwned: true,
        supplierBlackWomenOwned: true,
        supplierYouthOwned: true,
        scenario: "C",
      },
    },
    {
      id: "D",
      label: "C plus optimised allocation",
      overrides: {
        isAccredited: true,
        supplierLevel: "1",
        supplierSize: "eme",
        supplierBlackOwned: true,
        supplierBlackWomenOwned: true,
        supplierYouthOwned: true,
        scenario: "D",
        allocation: { general: 50, disability: 5, bursary: 25, learnership: 20 },
        numberOfLearners: Math.max(
          input.numberOfLearners,
          Math.ceil(input.headcount * 0.05),
        ),
        // Optimised scenario hits the absorption target — see Path to 25.
        absorptionRate: ABSORPTION_TARGET_RATE,
      },
    },
  ];

  return scenarios.map(({ id, label, overrides }) => {
    const merged: CalculatorInput = {
      ...input,
      ...overrides,
    } as CalculatorInput;
    const sd = calculateSkillsDevelopmentScore(merged);
    const proc = calculateProcurementRecognition(merged);
    return {
      id,
      label,
      accreditation: merged.isAccredited ? "QCTO/SETA" : "Non-accredited",
      supplierLevel: merged.supplierLevel,
      sdPoints: sd.totalPoints,
      procurementRecognised: proc.recognisedValue,
      triggeredCount: proc.triggeredCount,
      supplierProfile: supplierProfileSummary(merged),
    };
  });
}

/**
 * Maximum Skills Development points reachable at a given total spend %,
 * assuming optimal proportional allocation across the spend-driven indicators
 * (2.1.1 general, 2.1.2.1 disability, 2.1.2.2 bursary). Learnerships (6) and
 * absorption (5) are not spend-gated, so they're always reachable in this
 * theoretical maximum.
 *
 * Below the 6.3% structural floor (3.5% + 0.3% + 2.5%), one or more spend
 * targets cannot be filled simultaneously regardless of allocation — the
 * calculator surfaces this ceiling so users don't bounce thinking the tool
 * is broken.
 */
export function calculateStructuralCeiling(totalSpendPercent: number): number {
  const SPEND_FLOOR_FOR_MAX = 6.3;

  if (totalSpendPercent >= SPEND_FLOOR_FOR_MAX) return 25;

  const generalShare = 3.5 / SPEND_FLOOR_FOR_MAX;
  const disabilityShare = 0.3 / SPEND_FLOOR_FOR_MAX;
  const bursaryShare = 2.5 / SPEND_FLOOR_FOR_MAX;

  const generalSpend = totalSpendPercent * generalShare;
  const disabilitySpend = totalSpendPercent * disabilityShare;
  const bursarySpend = totalSpendPercent * bursaryShare;

  const generalPoints = Math.min(6, 6 * (generalSpend / 3.5));
  const disabilityPoints = Math.min(4, 4 * (disabilitySpend / 0.3));
  const bursaryPoints = Math.min(4, 4 * (bursarySpend / 2.5));

  return generalPoints + disabilityPoints + bursaryPoints + 6 + 5;
}

/** Helper: allocation must sum to exactly 100. */
export function allocationSum(input: CalculatorInput): number {
  const a = input.allocation;
  return a.general + a.disability + a.bursary + a.learnership;
}

export function isAllocationValid(input: CalculatorInput): boolean {
  return Math.abs(allocationSum(input) - 100) < 0.001;
}
