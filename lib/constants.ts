/**
 * B-BBEE 2019 Amended Generic Codes of Good Practice
 * Gazetted December 2018, effective December 2019.
 *
 * All targets, points and multipliers in this calculator originate from
 * Statement 300 (Skills Development) and Statement 400 (Preferential
 * Procurement) of the Generic Codes. No magic numbers elsewhere.
 */

// ---------- Statement 300: Skills Development ----------

// Indicator 2.1.1 — Skills Development spend on black people
// Statement 300, paragraph 2.1.1
export const SD_2_1_1_TARGET_PERCENT = 0.035; // 3.5% of leviable amount
export const SD_2_1_1_POINTS = 6;

// Indicator 2.1.2.1 — Skills Development spend on black people with disabilities
// Statement 300, paragraph 2.1.2.1
export const SD_2_1_2_1_TARGET_PERCENT = 0.003; // 0.3%
export const SD_2_1_2_1_POINTS = 4;

// Indicator 2.1.2.2 — Bursaries for black students at HEIs
// Statement 300, paragraph 2.1.2.2 (added in 2019 amendment)
export const SD_2_1_2_2_TARGET_PERCENT = 0.025; // 2.5%
export const SD_2_1_2_2_POINTS = 4;

// Indicator 2.2 — Black people in learnerships, apprenticeships, internships
// Statement 300, paragraph 2.2 (combined under 2019 Codes)
export const SD_2_2_TARGET_HEADCOUNT_PERCENT = 0.05; // 5% of total headcount
export const SD_2_2_POINTS = 6;

// Bonus indicator 2.3 — Absorption of unemployed learners
// 2019 Amended Generic Codes, Statement 300, paragraph 2.3
// Bonus points for absorption of unemployed learners into permanent employment.
// Linear pro-rata against the 5% target, capped at 5 points.
export const ABSORPTION_TARGET_RATE = 0.05;
export const ABSORPTION_MAX_POINTS = 5;
export const SD_2_3_BONUS_POINTS = ABSORPTION_MAX_POINTS;

export const SD_BASE_POINTS = 20; // 6 + 4 + 4 + 6
export const SD_TOTAL_MAX_POINTS = 25; // base + bonus

// Non-accredited recognition approximation.
// 2019 Codes cap informal training (Categories F & G) at 25% of the total
// recognised qualifying SD spend pool. We apply it per-Rand on indicators
// 2.1.1 and 2.1.2.1 as a conservative planning assumption (surfaced clearly
// in the assumptions panel and methodology).
export const NON_ACCREDITED_RECOGNITION_FACTOR = 0.25;
export const ACCREDITED_RECOGNITION_FACTOR = 1.0;

// ---------- Statement 400: Preferential Procurement ----------

// Sub-indicators per 2019 Amended Generic Codes Statement 400, paragraph 2.1.
// Each sub-indicator is a separate target measured as % of the buyer's Total
// Measured Procurement Spend (TMPS). The buyer's points on each sub-indicator
// depend on their full procurement basket, which this calculator does not
// model. We instead show which sub-indicators THIS spend triggers — that is
// the supplier-side value proposition.
//
// VERIFY: confirm targets, points and Empowering-Supplier auto-deeming
// criteria with a SANAS-accredited Verification Agency before public launch.
// Particular attention to the interaction between EME/QSE classification,
// Empowering Supplier deeming, and the ≥51% Black-owned recognition.
export const PP_SUB_INDICATORS = [
  {
    id: "2.1.1",
    label: "Spend with Empowering Suppliers",
    target: 0.8, // % of TMPS
    points: 5,
    description: "Headline procurement target — 80% of TMPS with Empowering Suppliers.",
  },
  {
    id: "2.1.2",
    label: "Spend with QSEs",
    target: 0.15,
    points: 3,
    description: "Qualifying Small Enterprises (turnover R10m–R50m).",
  },
  {
    id: "2.1.3",
    label: "Spend with EMEs",
    target: 0.15,
    points: 4,
    description: "Exempted Micro Enterprises (turnover < R10m).",
  },
  {
    id: "2.1.4",
    label: "Spend with ≥51% Black-owned suppliers",
    target: 0.4,
    points: 9,
    description: "Highest-weighted procurement sub-indicator.",
  },
  {
    id: "2.1.5",
    label: "Spend with ≥30% Black Women-owned suppliers",
    target: 0.12,
    points: 4,
    description: "Black Women-owned supplier recognition.",
  },
] as const;

export const PP_TOTAL_POINTS = 25; // 5 + 3 + 4 + 9 + 4 = 25

// B-BBEE Recognition Levels — Schedule 1, B-BBEE Codes.
// Used to compute Recognised Procurement Spend in Statement 400.
export const PROCUREMENT_MULTIPLIER: Record<string, number> = {
  "1": 1.35,
  "2": 1.25,
  "3": 1.10,
  "4": 1.00,
  "5": 0.80,
  "6": 0.60,
  "7": 0.50,
  "8": 0.10,
  non_compliant: 0,
};

// ---------- Default input values ----------

export const DEFAULTS = {
  payroll: 50_000_000,
  headcount: 200,
  blackEmployeePercent: 60,
  industry: "generic" as const,
  totalSpendPercent: 4, // % of leviable amount
  allocation: {
    general: 70,
    disability: 5,
    bursary: 15,
    learnership: 10,
  },
  unemployedLearnerPercent: 50,
  numberOfLearners: 10,
  absorptionRate: 0, // decimal (e.g. 0.05 = 5%); 0 by default until user models it
  isAccredited: true,
  supplierLevel: "4" as const,
  // Supplier ownership profile — defaults match Melsoft (100% Black Women-owned EME)
  supplierSize: "eme" as const,
  supplierBlackOwned: true,        // ≥51% Black-owned
  supplierBlackWomenOwned: true,   // ≥30% Black Women-owned
  supplierYouthOwned: true,        // Designated Group — informational only (Stmt 500/sector)
};
