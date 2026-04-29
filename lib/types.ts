export type Industry = "generic" | "fs" | "ict" | "other";

export type SupplierLevel =
  | "1" | "2" | "3" | "4" | "5" | "6" | "7" | "8" | "non_compliant";

/** Supplier enterprise size — turnover-based classification under 2019 Codes. */
export type SupplierSize = "eme" | "qse" | "large";

export type ScenarioId = "A" | "B" | "C" | "D" | "user";

export interface Allocation {
  general: number;     // % of total SD spend
  disability: number;
  bursary: number;
  learnership: number;
}

export interface CalculatorInput {
  payroll: number;
  headcount: number;
  blackEmployeePercent: number;
  industry: Industry;
  totalSpendPercent: number;       // % of payroll
  allocation: Allocation;
  unemployedLearnerPercent: number;
  numberOfLearners: number;
  /** Decimal absorption rate, e.g. 0.05 = 5% (target for full bonus points). */
  absorptionRate: number;
  isAccredited: boolean;
  supplierLevel: SupplierLevel;
  supplierSize: SupplierSize;
  supplierBlackOwned: boolean;        // ≥51% Black-owned
  supplierBlackWomenOwned: boolean;   // ≥30% Black Women-owned
  supplierYouthOwned: boolean;        // Designated Group — informational, Stmt 500/sector
  scenario?: ScenarioId;
}

export interface SubIndicatorTrigger {
  id: string;
  label: string;
  target: number;            // % of buyer's TMPS
  pointsAvailable: number;   // points the indicator can award the buyer
  triggered: boolean;
  reason: string;            // why triggered or not
  description: string;
}

export interface IndicatorBreakdown {
  id: string;
  label: string;
  pointsEarned: number;
  pointsAvailable: number;
  actual: number;       // raw actual value (% or count)
  target: number;       // target value
  description: string;
}

export interface SkillsDevelopmentResult {
  totalPoints: number;        // out of 25
  basePoints: number;         // out of 20
  bonusPoints: number;        // out of 5
  maxPoints: number;          // 25
  indicators: IndicatorBreakdown[];
  bonus: IndicatorBreakdown;
}

export interface ProcurementResult {
  totalSpend: number;
  multiplier: number;
  multiplierLabel: string;
  recognisedValue: number;
  supplierLevel: SupplierLevel;
  /** Statement 400 sub-indicators this spend triggers on the buyer's scorecard. */
  subIndicators: SubIndicatorTrigger[];
  triggeredCount: number;
  /** Sum of points the buyer can earn from sub-indicators this spend touches. */
  triggeredPointsAvailable: number;
  /** Designated Group (e.g. Black youth) recognition flag — informational. */
  designatedGroup: boolean;
}

export interface ScenarioResult {
  id: ScenarioId;
  label: string;
  accreditation: "QCTO/SETA" | "Non-accredited";
  supplierLevel: SupplierLevel;
  sdPoints: number;
  procurementRecognised: number;
  triggeredCount: number;
  supplierProfile: string; // short summary line for tables / PDF
}
