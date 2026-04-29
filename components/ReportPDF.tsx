"use client";

import React from "react";
import {
  Document,
  Line,
  Page,
  Rect,
  StyleSheet,
  Svg,
  Text,
  View,
} from "@react-pdf/renderer";
import type {
  CalculatorInput,
  ProcurementResult,
  ScenarioResult,
  SkillsDevelopmentResult,
} from "@/lib/types";

const NAVY = "#1a2b4a";
const MAROON = "#7a1f2b";
const ORANGE = "#e87722";
const PURPLE = "#5b3c88";
const BORDER = "#e2e5ec";
const MUTED = "#f4f5f7";
const GREY = "#555";
const GREY_LIGHT = "#888";
const GREEN = "#2e7d32";

const styles = StyleSheet.create({
  page: {
    paddingTop: 26,
    paddingBottom: 22,
    paddingHorizontal: 30,
    fontSize: 9,
    color: NAVY,
    fontFamily: "Helvetica",
    lineHeight: 1.35,
  },
  // Header
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 6 },
  crown: { width: 16, height: 16, backgroundColor: NAVY, borderRadius: 2 },
  brandName: { fontSize: 11, fontFamily: "Helvetica-Bold", color: NAVY },
  title: {
    fontSize: 15,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    marginTop: 3,
  },
  generated: { fontSize: 7, color: GREY, textAlign: "right" },

  // Section header
  sectionLabel: {
    fontSize: 7,
    color: PURPLE,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  sectionLabelMaroon: {
    fontSize: 7,
    color: MAROON,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 4,
  },
  block: { marginBottom: 14 },

  // Inputs strip (compact horizontal)
  inputStrip: {
    flexDirection: "row",
    flexWrap: "wrap",
    border: `0.5pt solid ${BORDER}`,
    borderRadius: 3,
    padding: 6,
  },
  inputCell: {
    width: "16.66%",
    paddingHorizontal: 4,
    paddingVertical: 2,
  },
  inputLabel: { fontSize: 6, color: GREY, marginBottom: 1 },
  inputValue: {
    fontSize: 9,
    color: NAVY,
    fontFamily: "Helvetica-Bold",
  },

  // Results row
  resultsRow: { flexDirection: "row", gap: 10 },
  resultCard: {
    flex: 1,
    border: `0.5pt solid ${BORDER}`,
    borderRadius: 4,
    padding: 9,
  },
  cardHeading: {
    fontSize: 7,
    color: GREY,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 3,
  },

  // SD reframe (headroom-first)
  sdHeadlineRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 6,
  },
  sdToday: { fontSize: 20, fontFamily: "Helvetica-Bold", color: NAVY },
  sdTodayLabel: { fontSize: 7, color: GREY, marginTop: 1 },
  sdHeadroom: { textAlign: "right" },
  sdHeadroomBig: {
    fontSize: 14,
    fontFamily: "Helvetica-Bold",
    color: ORANGE,
  },
  sdHeadroomLabel: { fontSize: 7, color: GREY, marginTop: 1 },
  sdNote: {
    fontSize: 8,
    color: NAVY,
    marginTop: 4,
    marginBottom: 4,
  },
  unclaimedRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 1.5,
    borderTop: `0.5pt solid ${BORDER}`,
  },
  unclaimedLabel: { fontSize: 8, color: NAVY, flex: 1, paddingRight: 4 },
  unclaimedValue: { fontSize: 8, fontFamily: "Helvetica-Bold", color: ORANGE },
  sdReallocate: {
    fontSize: 8,
    color: NAVY,
    marginTop: 6,
    fontStyle: "italic",
  },
  sdNearMax: {
    fontSize: 9,
    color: GREEN,
    fontFamily: "Helvetica-Bold",
    marginTop: 4,
  },

  // Procurement
  bigNumber: {
    fontSize: 20,
    fontFamily: "Helvetica-Bold",
    color: NAVY,
    marginVertical: 2,
  },
  cardSub: { fontSize: 8, color: GREY },
  triggeredHeadline: {
    marginTop: 6,
    fontSize: 8,
    color: NAVY,
    fontFamily: "Helvetica-Bold",
  },
  subIndRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 1.5,
    borderTop: `0.5pt solid ${BORDER}`,
  },
  subIndLabel: { fontSize: 8, color: NAVY, flex: 1, paddingRight: 4 },
  subIndPts: { fontSize: 8, fontFamily: "Helvetica-Bold", color: NAVY },
  reconcileNote: {
    fontSize: 7,
    color: GREY,
    fontStyle: "italic",
    marginTop: 5,
    lineHeight: 1.4,
  },

  // ESD bonus block
  esdBlock: {
    border: `0.5pt solid ${BORDER}`,
    borderLeft: `2pt solid ${MAROON}`,
    backgroundColor: "#fbf6f7",
    padding: 8,
    borderRadius: 3,
  },
  esdBody: { fontSize: 8.5, color: NAVY, marginTop: 2, lineHeight: 1.4 },
  esdEmphasis: { fontSize: 8, color: NAVY, marginTop: 4, fontStyle: "italic" },

  // Scenario table
  scenarioTable: {
    border: `0.5pt solid ${BORDER}`,
    borderRadius: 3,
  },
  scenarioHeader: {
    flexDirection: "row",
    backgroundColor: MUTED,
    paddingVertical: 4,
    paddingHorizontal: 6,
  },
  scenarioRow: {
    flexDirection: "row",
    paddingVertical: 5,
    paddingHorizontal: 6,
    borderTop: `0.5pt solid ${BORDER}`,
    alignItems: "center",
  },
  scHeaderCell: {
    fontSize: 6.5,
    color: GREY,
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
  },
  scCell: { fontSize: 8, color: NAVY },
  scCol1: { width: "30%" },
  scCol2: { width: "34%" },
  scCol3: { width: "16%", textAlign: "right" },
  scCol4: { width: "12%", textAlign: "right" },
  scCol5: { width: "8%", textAlign: "right" },
  highlight: { backgroundColor: "#fff3e6" },

  // Pill badges
  badgeRow: { flexDirection: "row", flexWrap: "wrap", gap: 3 },
  badge: {
    paddingHorizontal: 4,
    paddingVertical: 1.5,
    borderRadius: 8,
    fontSize: 6.5,
  },
  badgeOwnership: {
    backgroundColor: "#fff3e6",
    color: MAROON,
    border: `0.5pt solid ${ORANGE}`,
  },
  badgeSize: {
    backgroundColor: "#eef2fb",
    color: NAVY,
    border: `0.5pt solid ${NAVY}`,
  },
  badgeLevel: {
    backgroundColor: "#f4f0fb",
    color: PURPLE,
    border: `0.5pt solid ${PURPLE}`,
  },
  accredLine: { fontSize: 6.5, color: GREY_LIGHT, marginTop: 2 },

  // How the math works
  mathBody: {
    fontSize: 8.5,
    color: NAVY,
    lineHeight: 1.5,
  },

  // Chart
  chartCaption: {
    fontSize: 7,
    color: GREY,
    fontStyle: "italic",
    marginTop: 4,
    textAlign: "center",
  },

  // Insight
  insight: {
    backgroundColor: MAROON,
    color: "white",
    padding: 9,
    borderRadius: 4,
  },
  insightLabel: {
    fontSize: 6.5,
    color: "#ffd9b3",
    fontFamily: "Helvetica-Bold",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 3,
  },
  insightBody: { color: "white", fontSize: 8.5, lineHeight: 1.4 },

  // What this means
  meansBlock: {},
  meansHeading: {
    fontSize: 8,
    color: NAVY,
    fontFamily: "Helvetica-Bold",
    marginTop: 4,
  },
  meansBody: { fontSize: 8.5, color: NAVY, lineHeight: 1.4 },

  // Path to 25
  pathBox: {
    border: `0.5pt solid ${BORDER}`,
    backgroundColor: MUTED,
    padding: 8,
    borderRadius: 3,
  },
  pathBullet: {
    flexDirection: "row",
    fontSize: 8,
    color: NAVY,
    marginVertical: 1,
  },

  // CTA
  ctaBox: {
    backgroundColor: NAVY,
    color: "white",
    padding: 9,
    borderRadius: 4,
  },
  ctaBody: { color: "white", fontSize: 8.5, lineHeight: 1.4 },
  ctaLink: {
    color: ORANGE,
    fontFamily: "Helvetica-Bold",
    marginTop: 4,
    fontSize: 9,
  },

  // Footer
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    borderTop: `0.5pt solid ${BORDER}`,
    paddingTop: 6,
    marginTop: 8,
  },
  footerText: { fontSize: 6.5, color: GREY, lineHeight: 1.4, flex: 1 },
  footerPage: { fontSize: 6.5, color: GREY, textAlign: "right" },
});

interface Props {
  input: CalculatorInput;
  sd: SkillsDevelopmentResult;
  procurement: ProcurementResult;
  scenarios: ScenarioResult[];
  generatedAt: Date;
}

function formatRand(n: number): string {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(n);
}

function formatTimestamp(d: Date): string {
  // Try local timezone with short tz name; fall back to SAST.
  try {
    const fmt = new Intl.DateTimeFormat("en-ZA", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
      timeZoneName: "short",
    });
    const parts = fmt.formatToParts(d);
    const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
    const day = get("day");
    const month = get("month");
    const year = get("year");
    const hour = get("hour");
    const minute = get("minute");
    const tz = get("timeZoneName") || "SAST";
    return `Generated ${day} ${month} ${year} at ${hour}:${minute} ${tz}`;
  } catch {
    return `Generated ${d.toDateString()} SAST`;
  }
}

function levelLabel(level: string): string {
  return level === "non_compliant" ? "Non-Compliant" : `Level ${level}`;
}

/**
 * Build up to 3 pill badges for a scenario, ordered ownership > size > level.
 * Defensive against duplicates that produced "Large Level 4Large · Level 4"
 * earlier — we build from atomic flags, not by parsing the profile string.
 */
function scenarioBadges(s: ScenarioResult): Array<{
  label: string;
  kind: "ownership" | "size" | "level";
}> {
  // The ScenarioResult only has supplierProfile (string) and supplierLevel.
  // Parse the profile string into stable tokens.
  const parts = s.supplierProfile.split(" · ").map((p) => p.trim());
  const tokens = new Set(parts);

  const badges: Array<{ label: string; kind: "ownership" | "size" | "level" }> = [];

  // Ownership (highest priority — most differentiating)
  if (tokens.has("Black Women-owned")) {
    badges.push({ label: "Black Women-owned", kind: "ownership" });
  } else if (tokens.has("Black-owned")) {
    badges.push({ label: "Black-owned", kind: "ownership" });
  }

  // Size
  if (tokens.has("EME")) badges.push({ label: "EME", kind: "size" });
  else if (tokens.has("QSE")) badges.push({ label: "QSE", kind: "size" });
  else if (tokens.has("Large")) badges.push({ label: "Large", kind: "size" });

  // Level (always include if not non-compliant; differentiating last)
  if (s.supplierLevel === "non_compliant") {
    badges.push({ label: "Non-Compliant", kind: "level" });
  } else {
    badges.push({ label: `Level ${s.supplierLevel}`, kind: "level" });
  }

  return badges.slice(0, 3);
}

function badgeStyle(kind: "ownership" | "size" | "level") {
  if (kind === "ownership") return [styles.badge, styles.badgeOwnership];
  if (kind === "size") return [styles.badge, styles.badgeSize];
  return [styles.badge, styles.badgeLevel];
}

export function ReportPDF({
  input,
  sd,
  procurement,
  scenarios,
  generatedAt,
}: Props) {
  const spendRand = (input.payroll * input.totalSpendPercent) / 100;
  const sdScore = sd.totalPoints;
  const sdHeadroom = Math.max(0, 25 - sdScore);
  const isNearMax = sdScore >= 22;
  const showPathTo25 = sdScore < 22;

  // Sub-indicators earning < 80% of available — surface as "unclaimed"
  const allSdRows: Array<{
    id: string;
    label: string;
    earned: number;
    available: number;
  }> = [
    ...sd.indicators.map((i) => ({
      id: i.id,
      label: i.label,
      earned: i.pointsEarned,
      available: i.pointsAvailable,
    })),
    {
      id: sd.bonus.id,
      label: "Absorption bonus",
      earned: sd.bonus.pointsEarned,
      available: sd.bonus.pointsAvailable,
    },
  ];
  const unclaimedRows = allSdRows.filter(
    (r) => r.earned < 0.8 * r.available,
  );

  const scenarioD = scenarios.find((s) => s.id === "D");
  const reallocPoints = scenarioD?.sdPoints ?? 0;

  const isMelsoftProfile =
    input.supplierLevel === "1" &&
    input.supplierSize === "eme" &&
    input.supplierBlackOwned &&
    input.supplierBlackWomenOwned &&
    input.isAccredited;
  const isOptimised = sdScore >= 22;

  const insightCopy = `On R${(input.payroll / 1_000_000).toFixed(
    0,
  )}m payroll at ${input.totalSpendPercent.toFixed(
    1,
  )}% Skills Development spend, accreditation drives your SD points and supplier ownership profile drives how many Procurement gates each Rand opens. Most CHROs treat "Level 1" as the answer. The 2019 Codes treat the supplier's empowerment stack — EME/QSE/Large × Black-owned × Black Women-owned — as five separate sub-indicators on Statement 400. Same Rand, different stacks.`;

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View>
            <View style={styles.brand}>
              <View style={styles.crown} />
              <Text style={styles.brandName}>Melsoft</Text>
            </View>
            <Text style={styles.title}>B-BBEE Scorecard Impact Report</Text>
          </View>
          <Text style={styles.generated}>{formatTimestamp(generatedAt)}</Text>
        </View>

        {/* Inputs (single horizontal strip) */}
        <View style={styles.block}>
          <Text style={styles.sectionLabel}>Inputs</Text>
          <View style={styles.inputStrip}>
            <View style={styles.inputCell}>
              <Text style={styles.inputLabel}>Payroll</Text>
              <Text style={styles.inputValue}>{formatRand(input.payroll)}</Text>
            </View>
            <View style={styles.inputCell}>
              <Text style={styles.inputLabel}>Headcount</Text>
              <Text style={styles.inputValue}>{input.headcount}</Text>
            </View>
            <View style={styles.inputCell}>
              <Text style={styles.inputLabel}>SD spend</Text>
              <Text style={styles.inputValue}>
                {input.totalSpendPercent.toFixed(1)}%
              </Text>
            </View>
            <View style={styles.inputCell}>
              <Text style={styles.inputLabel}>= Spend</Text>
              <Text style={styles.inputValue}>{formatRand(spendRand)}</Text>
            </View>
            <View style={styles.inputCell}>
              <Text style={styles.inputLabel}>Accreditation</Text>
              <Text style={styles.inputValue}>
                {input.isAccredited ? "QCTO/SETA" : "Not accredited"}
              </Text>
            </View>
            <View style={styles.inputCell}>
              <Text style={styles.inputLabel}>Supplier</Text>
              <Text style={styles.inputValue}>
                {levelLabel(input.supplierLevel)}
              </Text>
            </View>
          </View>
        </View>

        {/* Results — SD (headroom-first) | Procurement */}
        <View style={[styles.block, styles.resultsRow]}>
          {/* Skills Development */}
          <View style={styles.resultCard}>
            <Text style={styles.cardHeading}>
              Statement 300 — Skills Development
            </Text>
            <View style={styles.sdHeadlineRow}>
              <View>
                <Text style={styles.sdToday}>{sdScore.toFixed(1)} / 25</Text>
                <Text style={styles.sdTodayLabel}>today</Text>
              </View>
              {isNearMax ? (
                <View style={styles.sdHeadroom}>
                  <Text style={styles.sdNearMax}>Near maximum</Text>
                  <Text style={styles.sdHeadroomLabel}>
                    scorecard impact achieved
                  </Text>
                </View>
              ) : (
                <View style={styles.sdHeadroom}>
                  <Text style={styles.sdHeadroomBig}>
                    +{sdHeadroom.toFixed(1)} pts
                  </Text>
                  <Text style={styles.sdHeadroomLabel}>
                    available within current spend
                  </Text>
                </View>
              )}
            </View>

            {!isNearMax && unclaimedRows.length > 0 ? (
              <>
                <Text style={styles.sdNote}>
                  Unclaimed points (earning &lt;80% of target):
                </Text>
                {unclaimedRows.map((r) => {
                  const unclaimed = r.available - r.earned;
                  return (
                    <View key={r.id} style={styles.unclaimedRow}>
                      <Text style={styles.unclaimedLabel}>{r.label}</Text>
                      <Text style={styles.unclaimedValue}>
                        {unclaimed.toFixed(1)} / {r.available} unclaimed
                      </Text>
                    </View>
                  );
                })}
                {scenarioD ? (
                  <Text style={styles.sdReallocate}>
                    Same {formatRand(spendRand)}, reallocated, would earn{" "}
                    {reallocPoints.toFixed(1)} points — see Scenario{" "}
                    {scenarioD.id} below.
                  </Text>
                ) : null}
              </>
            ) : null}
          </View>

          {/* Procurement */}
          <View style={styles.resultCard}>
            <Text style={styles.cardHeading}>
              Statement 400 — Preferential Procurement
            </Text>
            <Text style={styles.bigNumber}>
              {formatRand(procurement.recognisedValue)}
            </Text>
            <Text style={styles.cardSub}>
              {formatRand(procurement.totalSpend)} ×{" "}
              {procurement.multiplierLabel}
            </Text>

            <Text style={styles.triggeredHeadline}>
              {procurement.triggeredCount} of 5 sub-indicators triggered ·{" "}
              {procurement.triggeredPointsAvailable} pts available
            </Text>
            {procurement.subIndicators.map((s) => (
              <View key={s.id} style={styles.subIndRow}>
                <Text style={styles.subIndLabel}>
                  {s.triggered ? "✓" : "✗"} {s.id} {s.label}
                </Text>
                <Text style={styles.subIndPts}>{s.pointsAvailable}p</Text>
              </View>
            ))}
            <Text style={styles.reconcileNote}>
              Statement 400 has 25 base points across 5 sub-indicators.{" "}
              {isMelsoftProfile ? "Melsoft" : "This supplier"} triggers{" "}
              {procurement.triggeredCount} of 5 — EME and QSE are mutually
              exclusive (a supplier is one or the other, never both). Maximum
              achievable on Statement 400 with a single supplier: 22 points.
            </Text>
          </View>
        </View>

        {/* Statement 500 / ESD bonus recognition */}
        {procurement.designatedGroup ? (
          <View style={styles.block}>
            <Text style={styles.sectionLabelMaroon}>
              Bonus recognition — Statement 500 / Enterprise & Supplier
              Development
            </Text>
            <View style={styles.esdBlock}>
              <Text style={styles.esdBody}>
                Melsoft&apos;s 100% Black Youth ownership qualifies the buyer
                for additional recognition under Statement 500 (Enterprise &amp;
                Supplier Development) and applicable sector codes that reward
                procurement from Designated Group Suppliers.
              </Text>
              <Text style={styles.esdEmphasis}>
                This is recognition a generic Level 1 supplier — even one
                that&apos;s Black-owned — typically cannot deliver. It&apos;s
                earned by ownership profile, not B-BBEE level.
              </Text>
            </View>
          </View>
        ) : null}

        {/* Scenario comparison */}
        <View style={styles.block}>
          <Text style={styles.sectionLabel}>Scenario comparison</Text>
          <View style={styles.scenarioTable}>
            <View style={styles.scenarioHeader}>
              <Text style={[styles.scHeaderCell, styles.scCol1]}>Scenario</Text>
              <Text style={[styles.scHeaderCell, styles.scCol2]}>Profile</Text>
              <Text style={[styles.scHeaderCell, styles.scCol3]}>Procurement</Text>
              <Text style={[styles.scHeaderCell, styles.scCol4]}>SD /25</Text>
              <Text style={[styles.scHeaderCell, styles.scCol5]}>Sub.</Text>
            </View>
            {scenarios.map((s) => {
              const badges = scenarioBadges(s);
              return (
                <View
                  key={s.id}
                  style={[
                    styles.scenarioRow,
                    s.id === "C" ? styles.highlight : {},
                  ]}
                >
                  <View style={styles.scCol1}>
                    <Text style={[styles.scCell, { fontFamily: "Helvetica-Bold" }]}>
                      {s.id} — {s.label}
                      {s.id === "C" ? "  ★" : ""}
                    </Text>
                  </View>
                  <View style={styles.scCol2}>
                    <View style={styles.badgeRow}>
                      {badges.map((b, i) => (
                        <Text key={i} style={badgeStyle(b.kind)}>
                          {b.label}
                        </Text>
                      ))}
                    </View>
                    <Text style={styles.accredLine}>{s.accreditation}</Text>
                  </View>
                  <Text style={[styles.scCell, styles.scCol3]}>
                    {formatRand(s.procurementRecognised)}
                  </Text>
                  <Text style={[styles.scCell, styles.scCol4]}>
                    {s.sdPoints.toFixed(1)}
                  </Text>
                  <Text
                    style={[
                      styles.scCell,
                      styles.scCol5,
                      { color: ORANGE, fontFamily: "Helvetica-Bold" },
                    ]}
                  >
                    {s.triggeredCount}/5
                  </Text>
                </View>
              );
            })}
          </View>
        </View>

        {/* Insight callout */}
        <View style={[styles.block, styles.insight]}>
          <Text style={styles.insightLabel}>The insight</Text>
          <Text style={styles.insightBody}>{insightCopy}</Text>
        </View>

        {/* How the math works — explanatory paragraph */}
        <View style={styles.block}>
          <Text style={styles.sectionLabel}>How the math works</Text>
          <Text style={styles.mathBody}>
            Two scorecards, one decision. Accreditation is the biggest lever
            on Skills Development — non-accredited spend is conservatively
            recognised at 25% under the 2019 Codes. On Procurement, supplier
            B-BBEE level sets the multiplier (135% at Level 1 versus 100% at
            Level 4), but the bigger story is the empowerment stack: the 2019
            Codes structure Statement 400 as five sub-indicators, and the
            same Rand can trigger up to four of them at once. A 100% Black
            Women-owned EME at Level 1 — Melsoft&apos;s profile — hits the
            headline Empowering Supplier indicator, the EME indicator, the
            ≥51% Black-owned indicator, and the ≥30% Black Women-owned
            indicator simultaneously. A generic Level 1 supplier hits one.
            Same Rand, four times the scorecard reach.
          </Text>
        </View>

        {/* Comparison chart (native SVG) */}
        <View style={styles.block}>
          <ScenarioChart scenarios={scenarios} />
          <Text style={styles.chartCaption}>
            Same {formatRand(spendRand)} across four supplier profiles. Skills
            Development moves with accreditation and structure. Procurement
            moves with empowerment stack.
          </Text>
        </View>

        {/* What this means — action-oriented */}
        <View style={styles.block}>
          <Text style={styles.sectionLabel}>What this means for your scorecard</Text>
          <View style={styles.meansBlock}>
            <Text style={styles.meansHeading}>Procurement</Text>
            <Text style={styles.meansBody}>
              You&apos;re triggering {procurement.triggeredCount} of 5
              Statement 400 sub-indicators — the structural maximum a buyer can
              earn from a single supplier under the 2019 Codes. Same Rand,
              {" "}{procurement.triggeredCount}{" "}gates opened.
            </Text>
            <Text style={styles.meansHeading}>Skills Development</Text>
            {isOptimised ? (
              <Text style={styles.meansBody}>
                Near-maximum scorecard impact already achieved at this spend
                level. Marginal gains available through absorption tracking —
                see methodology.
              </Text>
            ) : (
              <Text style={styles.meansBody}>
                Real headroom of {sdHeadroom.toFixed(1)} points within your
                existing budget envelope. Reallocating from general training
                (where you&apos;re maxed out) into bursaries, learnerships,
                and disability-focused programmes would move{" "}
                {sdScore.toFixed(1)} → {reallocPoints.toFixed(1)}. Scenario{" "}
                {scenarioD?.id ?? "D"} shows the math.
              </Text>
            )}
            <Text style={styles.meansHeading}>Recommended next step</Text>
            <Text style={styles.meansBody}>
              Pressure-test these assumptions against your actual cohort plan
              and Bankseta funding pathway.
            </Text>
          </View>
        </View>

        {/* Path to 25 — only when score < 22. Dynamic recipe from user inputs. */}
        {showPathTo25 ? (
          <View style={styles.block}>
            <Text style={styles.sectionLabel}>Path to 25 / 25</Text>
            <View style={styles.pathBox}>
              <Text style={{ fontSize: 8.5, color: NAVY, marginBottom: 4 }}>
                Hitting full Skills Development points under the 2019 Codes
                requires a specific commitment profile. For a company at your
                payroll and headcount ({formatRand(input.payroll)},{" "}
                {input.headcount} employees), the minimum configuration is:
              </Text>
              <PathBullet>
                <Text style={{ fontFamily: "Helvetica-Bold" }}>
                  Total SD spend:
                </Text>{" "}
                6.3%+ of payroll = {formatRand(input.payroll * 0.063)}+
              </PathBullet>
              <PathBullet>
                <Text style={{ fontFamily: "Helvetica-Bold" }}>
                  Spend allocation:
                </Text>{" "}
                44% general · 5% disability · 35% bursaries · 16% learnerships
              </PathBullet>
              <PathBullet>
                <Text style={{ fontFamily: "Helvetica-Bold" }}>
                  Active learners:
                </Text>{" "}
                5%+ of headcount = {Math.ceil(input.headcount * 0.05)} minimum
              </PathBullet>
              <PathBullet>
                <Text style={{ fontFamily: "Helvetica-Bold" }}>
                  Absorption rate:
                </Text>{" "}
                5%+ of unemployed learners → permanent roles
              </PathBullet>
              <PathBullet>
                <Text style={{ fontFamily: "Helvetica-Bold" }}>
                  Provider accreditation:
                </Text>{" "}
                QCTO or SETA (mandatory)
              </PathBullet>
              <Text
                style={{
                  fontSize: 7.5,
                  color: GREY,
                  marginTop: 5,
                  fontStyle: "italic",
                  lineHeight: 1.4,
                }}
              >
                Most JSE-listed corporates score 18–22. Hitting 25 requires
                multi-year planning with absorption tied to headcount strategy.
                Worth modelling against your 2027 transformation targets.
              </Text>
            </View>
          </View>
        ) : null}

        {/* CTA */}
        <View style={[styles.block, styles.ctaBox]}>
          <Text style={styles.ctaBody}>
            This report shows the planning view. To pressure-test these
            assumptions against your actual cohort plan, B-BBEE certificate
            position, and Bankseta funding pathway, our team can run a
            30-minute review. Bring your latest scorecard.
          </Text>
          <Text style={styles.ctaLink}>
            Book a call: calendly.com/melsoft/strategy
          </Text>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Built on the 2019 Amended Generic Codes. Conservative planning
            assumptions apply — methodology at melsoft.org/tools/scorecard ·
            QCTO-accredited training partner · Level 1 B-BBEE
          </Text>
          <Text style={styles.footerPage}>Page 1 of 1</Text>
        </View>
      </Page>
    </Document>
  );
}

/**
 * Native @react-pdf/renderer bar chart. Two grouped series per scenario:
 * SD points (maroon, scale 0–25) and Procurement R'm (orange, scale 0–max).
 */
function ScenarioChart({ scenarios }: { scenarios: ScenarioResult[] }) {
  const W = 535;
  const H = 130;
  const padTop = 14;
  const padBottom = 22;
  const padLeft = 26;
  const padRight = 26;
  const innerW = W - padLeft - padRight;
  const innerH = H - padTop - padBottom;

  const SD_MAX = 25;
  const procMax = Math.max(
    1,
    ...scenarios.map((s) => s.procurementRecognised / 1_000_000),
  );

  const groupCount = scenarios.length;
  const groupW = innerW / groupCount;
  const barW = (groupW - 12) / 2; // two bars per group
  const innerPadding = 6;

  return (
    <Svg width={W} height={H} style={{ alignSelf: "center" }}>
      {/* Y axis line */}
      <Line
        x1={padLeft}
        y1={padTop}
        x2={padLeft}
        y2={padTop + innerH}
        strokeWidth={0.5}
        stroke={BORDER}
      />
      {/* X axis line */}
      <Line
        x1={padLeft}
        y1={padTop + innerH}
        x2={padLeft + innerW}
        y2={padTop + innerH}
        strokeWidth={0.5}
        stroke={BORDER}
      />
      {/* Horizontal gridlines (4) */}
      {[0.25, 0.5, 0.75, 1].map((frac, i) => (
        <Line
          key={i}
          x1={padLeft}
          y1={padTop + innerH - frac * innerH}
          x2={padLeft + innerW}
          y2={padTop + innerH - frac * innerH}
          strokeWidth={0.3}
          stroke={BORDER}
        />
      ))}

      {/* Bars */}
      {scenarios.map((s, idx) => {
        const groupX = padLeft + idx * groupW + innerPadding;
        const sdH = (s.sdPoints / SD_MAX) * innerH;
        const procH = (s.procurementRecognised / 1_000_000 / procMax) * innerH;
        const sdX = groupX;
        const procX = groupX + barW + 2;
        return (
          <React.Fragment key={s.id}>
            {/* SD bar */}
            <Rect
              x={sdX}
              y={padTop + innerH - sdH}
              width={barW}
              height={sdH}
              fill={MAROON}
            />
            {/* SD value label */}
            <Text
              x={sdX + barW / 2}
              y={padTop + innerH - sdH - 3}
              style={{
                fontSize: 6,
                fontFamily: "Helvetica-Bold",
                textAnchor: "middle",
                fill: NAVY,
              }}
            >
              {s.sdPoints.toFixed(1)}
            </Text>

            {/* Procurement bar */}
            <Rect
              x={procX}
              y={padTop + innerH - procH}
              width={barW}
              height={procH}
              fill={ORANGE}
            />
            {/* Proc value label */}
            <Text
              x={procX + barW / 2}
              y={padTop + innerH - procH - 3}
              style={{
                fontSize: 6,
                fontFamily: "Helvetica-Bold",
                textAnchor: "middle",
                fill: NAVY,
              }}
            >
              R{(s.procurementRecognised / 1_000_000).toFixed(1)}m
            </Text>

            {/* Scenario label */}
            <Text
              x={groupX + barW + 1}
              y={padTop + innerH + 12}
              style={{
                fontSize: 7,
                fontFamily: "Helvetica-Bold",
                textAnchor: "middle",
                fill: NAVY,
              }}
            >
              {s.id}
            </Text>
          </React.Fragment>
        );
      })}

      {/* Legend */}
      <Rect x={padLeft} y={2} width={6} height={6} fill={MAROON} />
      <Text
        x={padLeft + 9}
        y={8}
        style={{ fontSize: 6.5, fill: NAVY }}
      >
        SD Points (/25)
      </Text>
      <Rect x={padLeft + 78} y={2} width={6} height={6} fill={ORANGE} />
      <Text
        x={padLeft + 87}
        y={8}
        style={{ fontSize: 6.5, fill: NAVY }}
      >
        Procurement (R&apos;m)
      </Text>
    </Svg>
  );
}

function PathBullet({ children }: { children: React.ReactNode }) {
  return (
    <View style={styles.pathBullet}>
      <Text style={{ width: 10, color: ORANGE }}>•</Text>
      <Text style={{ flex: 1 }}>{children}</Text>
    </View>
  );
}

export function buildFileName(d: Date): string {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `Melsoft-BBBEE-Scorecard-Report-${yyyy}-${mm}-${dd}.pdf`;
}
