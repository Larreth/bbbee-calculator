import { describe, expect, it } from "vitest";
import {
  allocationSum,
  buildScenarios,
  calculateProcurementRecognition,
  calculateSkillsDevelopmentScore,
  calculateStructuralCeiling,
  isAllocationValid,
} from "./calc";
import { DEFAULTS } from "./constants";
import type { CalculatorInput } from "./types";

const baseInput: CalculatorInput = {
  payroll: DEFAULTS.payroll,
  headcount: DEFAULTS.headcount,
  blackEmployeePercent: DEFAULTS.blackEmployeePercent,
  industry: "generic",
  totalSpendPercent: DEFAULTS.totalSpendPercent,
  allocation: DEFAULTS.allocation,
  unemployedLearnerPercent: DEFAULTS.unemployedLearnerPercent,
  numberOfLearners: DEFAULTS.numberOfLearners,
  absorptionRate: 0, // default: not modelled
  isAccredited: true,
  supplierLevel: "4",
  // Match Worked Examples 1–3: a generic Level 4 supplier (no empowerment).
  supplierSize: "large",
  supplierBlackOwned: false,
  supplierBlackWomenOwned: false,
  supplierYouthOwned: false,
};

const melsoftInput: CalculatorInput = {
  ...baseInput,
  supplierLevel: "1",
  supplierSize: "eme",
  supplierBlackOwned: true,
  supplierBlackWomenOwned: true,
  supplierYouthOwned: true,
};

const APPROX = 0.05;

describe("Worked Example 1 — Default scenario (accredited, Level 4)", () => {
  const sd = calculateSkillsDevelopmentScore(baseInput);
  const proc = calculateProcurementRecognition(baseInput);

  it("2.1.1 ≈ 4.8 points", () => {
    expect(sd.indicators[0].pointsEarned).toBeCloseTo(4.8, 1);
  });
  it("2.1.2.1 ≈ 2.67 points", () => {
    expect(sd.indicators[1].pointsEarned).toBeCloseTo(2.67, 1);
  });
  it("2.1.2.2 ≈ 0.96 points", () => {
    expect(sd.indicators[2].pointsEarned).toBeCloseTo(0.96, 1);
  });
  it("2.2 = 6 points (target met)", () => {
    expect(sd.indicators[3].pointsEarned).toBeCloseTo(6, 2);
  });
  it("Bonus 2.3 = 0 points by default (absorption rate not modelled)", () => {
    expect(sd.bonus.pointsEarned).toBe(0);
  });
  it("Total ≈ 14.4 of 25 (base only, no bonus)", () => {
    expect(sd.totalPoints).toBeGreaterThan(14.3);
    expect(sd.totalPoints).toBeLessThan(14.5);
  });
  it("Procurement = R2,000,000 (Level 4 = 100%)", () => {
    expect(proc.recognisedValue).toBeCloseTo(2_000_000, 0);
  });
});

describe("Worked Example 2 — Same inputs, Level 1 supplier", () => {
  const input = { ...baseInput, supplierLevel: "1" as const };
  const sd = calculateSkillsDevelopmentScore(input);
  const proc = calculateProcurementRecognition(input);

  it("Skills Development is unchanged from Example 1 (no SD multiplier)", () => {
    const baseline = calculateSkillsDevelopmentScore(baseInput);
    expect(sd.totalPoints).toBeCloseTo(baseline.totalPoints, 5);
  });
  it("Procurement = R2,700,000 (Level 1 = 135%)", () => {
    expect(proc.recognisedValue).toBeCloseTo(2_700_000, 0);
  });
});

describe("Worked Example 3 — Non-accredited", () => {
  const input = { ...baseInput, isAccredited: false };
  const sd = calculateSkillsDevelopmentScore(input);
  const proc = calculateProcurementRecognition(input);

  it("2.1.1 ≈ 1.2 points (recognition factor 0.25)", () => {
    expect(sd.indicators[0].pointsEarned).toBeCloseTo(1.2, 1);
  });
  it("2.1.2.1 ≈ 0.67 points", () => {
    expect(sd.indicators[1].pointsEarned).toBeCloseTo(0.67, 1);
  });
  it("2.1.2.2 unaffected by accreditation ≈ 0.96", () => {
    expect(sd.indicators[2].pointsEarned).toBeCloseTo(0.96, 1);
  });
  it("2.2 unaffected (headcount-based) = 6", () => {
    expect(sd.indicators[3].pointsEarned).toBeCloseTo(6, 2);
  });
  it("Total ≈ 8.8 of 25 (no absorption bonus by default)", () => {
    expect(sd.totalPoints).toBeGreaterThan(8.7);
    expect(sd.totalPoints).toBeLessThan(8.9);
  });
  it("Procurement unchanged from Example 1 (multiplier independent of accreditation)", () => {
    expect(proc.recognisedValue).toBeCloseTo(2_000_000, 0);
  });
});

describe("Edge cases", () => {
  it("Zero spend → zero SD points (except bonus if learners exist)", () => {
    const input = { ...baseInput, totalSpendPercent: 0 };
    const sd = calculateSkillsDevelopmentScore(input);
    expect(sd.basePoints).toBeCloseTo(6, 1); // only 2.2 from learners
  });

  it("Allocation that doesn't sum to 100 is detected", () => {
    const input = {
      ...baseInput,
      allocation: { general: 50, disability: 0, bursary: 0, learnership: 0 },
    };
    expect(isAllocationValid(input)).toBe(false);
    expect(allocationSum(input)).toBe(50);
  });

  it("Non-Compliant supplier → 0 procurement recognition", () => {
    const input = { ...baseInput, supplierLevel: "non_compliant" as const };
    const proc = calculateProcurementRecognition(input);
    expect(proc.recognisedValue).toBe(0);
    expect(proc.multiplier).toBe(0);
  });

  it("Learnership headcount above 5% target caps at 6 points", () => {
    const input = { ...baseInput, numberOfLearners: 50 };
    const sd = calculateSkillsDevelopmentScore(input);
    expect(sd.indicators[3].pointsEarned).toBe(6);
  });

  it("Scenario builder produces 4 scenarios with expected ordering", () => {
    const scenarios = buildScenarios(baseInput);
    expect(scenarios).toHaveLength(4);
    expect(scenarios[0].id).toBe("A");
    expect(scenarios[3].id).toBe("D");
    // A (non-accredited) should be the lowest SD
    expect(scenarios[0].sdPoints).toBeLessThan(scenarios[1].sdPoints);
  });
});

describe("Structural ceiling (max points by spend %)", () => {
  // Helper distributes spend proportionally across the three spend-gated
  // indicators (3.5/6.3 to general, 0.3/6.3 to disability, 2.5/6.3 to bursary)
  // and adds the always-reachable 6 + 5 from learnerships + absorption.
  it("4% spend → ceiling ≈ 19.9", () => {
    const ceiling = calculateStructuralCeiling(4);
    expect(ceiling).toBeGreaterThan(19.8);
    expect(ceiling).toBeLessThan(20.0);
  });

  it("6.3% spend → ceiling = 25", () => {
    expect(calculateStructuralCeiling(6.3)).toBe(25);
  });

  it("8% spend → ceiling = 25 (above floor stays capped)", () => {
    expect(calculateStructuralCeiling(8)).toBe(25);
  });

  it("0% spend → ceiling = 11 (only learnerships + absorption reachable)", () => {
    expect(calculateStructuralCeiling(0)).toBe(11);
  });
});

describe("Absorption bonus (proportional)", () => {
  it("Zero absorption (default) → 0 points", () => {
    const sd = calculateSkillsDevelopmentScore({
      ...baseInput,
      absorptionRate: 0,
    });
    expect(sd.bonus.pointsEarned).toBe(0);
  });

  it("Half target (2.5%) → 2.5 points", () => {
    const sd = calculateSkillsDevelopmentScore({
      ...baseInput,
      absorptionRate: 0.025,
    });
    expect(sd.bonus.pointsEarned).toBeCloseTo(2.5, 5);
  });

  it("Full target (5%) → 5 points", () => {
    const sd = calculateSkillsDevelopmentScore({
      ...baseInput,
      absorptionRate: 0.05,
    });
    expect(sd.bonus.pointsEarned).toBe(5);
  });

  it("Above target (8%) → capped at 5 points", () => {
    const sd = calculateSkillsDevelopmentScore({
      ...baseInput,
      absorptionRate: 0.08,
    });
    expect(sd.bonus.pointsEarned).toBe(5);
  });

  it("Bonus description reflects state", () => {
    const zero = calculateSkillsDevelopmentScore({
      ...baseInput,
      absorptionRate: 0,
    });
    expect(zero.bonus.description).toMatch(/Set your absorption rate/i);
    const set = calculateSkillsDevelopmentScore({
      ...baseInput,
      absorptionRate: 0.025,
    });
    expect(set.bonus.description).toMatch(/2\.5% absorption rate vs 5% target/);
  });
});

describe("Structural ceiling (calculateStructuralCeiling)", () => {
  it("returns 25 at the 6.3% floor (all three spend targets reachable)", () => {
    expect(calculateStructuralCeiling(6.3)).toBe(25);
  });

  it("returns 25 above the floor", () => {
    expect(calculateStructuralCeiling(8)).toBe(25);
  });

  it("returns proportional ceiling below the floor (4% spend)", () => {
    // At 4%, optimal proportional allocation hits ~63.5% of each spend cap:
    //   general 3.81 + disability 2.54 + bursary 2.54 + learn 6 + absorb 5 ≈ 19.89
    const c = calculateStructuralCeiling(4);
    expect(c).toBeGreaterThan(19.8);
    expect(c).toBeLessThan(20.0);
  });

  it("returns 11 at 0% spend (only learnerships + absorption reachable)", () => {
    expect(calculateStructuralCeiling(0)).toBe(11);
  });
});

describe("Statement 400 sub-indicator empowerment stack", () => {
  it("Generic Level 1 (Large, not Black-owned) triggers only the headline (1 of 5)", () => {
    const input: CalculatorInput = {
      ...baseInput,
      supplierLevel: "1",
      supplierSize: "large",
      supplierBlackOwned: false,
      supplierBlackWomenOwned: false,
    };
    const proc = calculateProcurementRecognition(input);
    expect(proc.triggeredCount).toBe(1);
    expect(proc.subIndicators.find((s) => s.id === "2.1.1")?.triggered).toBe(true);
    expect(proc.subIndicators.find((s) => s.id === "2.1.4")?.triggered).toBe(false);
    expect(proc.subIndicators.find((s) => s.id === "2.1.5")?.triggered).toBe(false);
  });

  it("Melsoft profile (Level 1, EME, 100% Black Women-owned) triggers 4 sub-indicators", () => {
    const proc = calculateProcurementRecognition(melsoftInput);
    expect(proc.triggeredCount).toBe(4);
    const triggered = proc.subIndicators
      .filter((s) => s.triggered)
      .map((s) => s.id)
      .sort();
    expect(triggered).toEqual(["2.1.1", "2.1.3", "2.1.4", "2.1.5"]);
    // QSE indicator is NOT triggered for an EME (mutually exclusive)
    expect(proc.subIndicators.find((s) => s.id === "2.1.2")?.triggered).toBe(false);
  });

  it("Melsoft profile available points (5 + 4 + 9 + 4 = 22) of 25", () => {
    const proc = calculateProcurementRecognition(melsoftInput);
    expect(proc.triggeredPointsAvailable).toBe(22);
  });

  it("≥51% Black-owned QSE triggers QSE + Black-owned + headline = 3 sub-indicators", () => {
    const input: CalculatorInput = {
      ...baseInput,
      supplierLevel: "2",
      supplierSize: "qse",
      supplierBlackOwned: true,
      supplierBlackWomenOwned: false,
    };
    const proc = calculateProcurementRecognition(input);
    expect(proc.triggeredCount).toBe(3);
    const ids = proc.subIndicators
      .filter((s) => s.triggered)
      .map((s) => s.id)
      .sort();
    expect(ids).toEqual(["2.1.1", "2.1.2", "2.1.4"]);
  });

  it("Non-Compliant Large supplier triggers no sub-indicators", () => {
    const input: CalculatorInput = {
      ...baseInput,
      supplierLevel: "non_compliant",
      supplierSize: "large",
    };
    const proc = calculateProcurementRecognition(input);
    expect(proc.triggeredCount).toBe(0);
  });

  it("Non-Compliant EME is still auto-deemed Empowering Supplier", () => {
    const input: CalculatorInput = {
      ...baseInput,
      supplierLevel: "non_compliant",
      supplierSize: "eme",
      supplierBlackOwned: true,
      supplierBlackWomenOwned: true,
    };
    // EMEs auto-deem as Empowering Suppliers regardless of level
    const proc = calculateProcurementRecognition(input);
    expect(proc.triggeredCount).toBeGreaterThan(0);
  });

  it("Accreditation does not change procurement triggered count", () => {
    const accredited = calculateProcurementRecognition(melsoftInput);
    const notAccredited = calculateProcurementRecognition({
      ...melsoftInput,
      isAccredited: false,
    });
    expect(accredited.triggeredCount).toBe(notAccredited.triggeredCount);
  });

  it("Designated Group flag carries through (informational, not scored)", () => {
    const proc = calculateProcurementRecognition(melsoftInput);
    expect(proc.designatedGroup).toBe(true);
  });
});

describe("Scenario empowerment stack", () => {
  it("Scenario C (Melsoft) triggers more sub-indicators than B (Large Level 1)", () => {
    const scenarios = buildScenarios(baseInput);
    const b = scenarios.find((s) => s.id === "B")!;
    const c = scenarios.find((s) => s.id === "C")!;
    expect(c.triggeredCount).toBeGreaterThan(b.triggeredCount);
    expect(c.triggeredCount).toBe(4);
    expect(b.triggeredCount).toBe(1);
  });
});
