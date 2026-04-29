"use client";

import { useEffect, useRef, useState } from "react";
import { track } from "@/lib/format";

const ASSUMPTIONS = [
  "This calculator uses the 2019 Amended Generic Codes only — sector-specific codes (FS, ICT, etc.) are not applied",
  "All learners are assumed to be black and enrolled on registered occupational qualifications",
  "Bursaries are assumed to fund accredited HEI programmes (NQF-aligned formal qualifications)",
  "Non-accredited training is modelled at 25% effective recognition as a conservative planning assumption",
  "The absorption bonus is calculated proportionally against the 2019 Codes 5% target. Set your actual absorption rate in Advanced options for an accurate score; otherwise it defaults to 0.",
  "The same Rand cannot be claimed under more than one sub-category (no double-counting)",
  "For audit-grade calculation, consult a SANAS-accredited Verification Agency",
];

export function Methodology() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open || !ref.current) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          track("assumptions_panel_viewed");
          obs.disconnect();
        }
      },
      { threshold: 0.5 },
    );
    obs.observe(ref.current);
    return () => obs.disconnect();
  }, [open]);

  return (
    <section className="border border-[var(--border)] rounded-lg overflow-hidden">
      <button
        type="button"
        className="w-full flex items-center justify-between px-5 py-3.5 bg-white hover:bg-[var(--muted)]"
        onClick={() => {
          setOpen((v) => {
            if (!v) track("methodology_opened");
            return !v;
          });
        }}
        aria-expanded={open}
      >
        <span className="text-base font-medium text-[var(--navy)]">
          <span className="text-[var(--purple)] mr-2">ⓘ</span>
          How this is calculated and what we assume
        </span>
        <span className="text-[var(--purple)] text-xl">{open ? "−" : "+"}</span>
      </button>

      {open ? (
        <div
          ref={ref}
          className="px-5 py-5 space-y-5 text-sm text-gray-700 leading-relaxed bg-white border-t border-[var(--border)]"
        >
          <div>
            <h4 className="font-semibold text-[var(--navy)] mb-2 text-base">
              Assumptions
            </h4>
            <ul className="space-y-1.5">
              {ASSUMPTIONS.map((a) => (
                <li key={a} className="flex gap-2">
                  <span className="text-[var(--orange)] mt-0.5">•</span>
                  <span>{a}</span>
                </li>
              ))}
            </ul>
            <p className="mt-2 text-xs italic text-gray-500">
              This tool is for strategic planning, not for verification.
            </p>
          </div>

          <p>
            All calculations follow the <strong>Amended Generic Codes of
            Good Practice</strong> issued by the dtic, gazetted December 2018
            and effective December 2019.
          </p>

          <div>
            <h4 className="font-semibold text-[var(--navy)] mb-2 text-base">
              Statement 300 — Skills Development scorecard
            </h4>
            <table className="w-full text-sm border border-[var(--border)]">
              <thead className="bg-[var(--muted)]">
                <tr>
                  <th className="text-left p-2">Indicator</th>
                  <th className="text-left p-2">Target</th>
                  <th className="text-right p-2">Points</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[var(--border)]">
                  <td className="p-2">2.1.1 General SD spend on black people</td>
                  <td className="p-2">3.5% of leviable amount</td>
                  <td className="p-2 text-right">6</td>
                </tr>
                <tr className="border-t border-[var(--border)]">
                  <td className="p-2">2.1.2.1 SD spend on black people with disabilities</td>
                  <td className="p-2">0.3%</td>
                  <td className="p-2 text-right">4</td>
                </tr>
                <tr className="border-t border-[var(--border)]">
                  <td className="p-2">2.1.2.2 Bursaries for black students at HEIs</td>
                  <td className="p-2">2.5%</td>
                  <td className="p-2 text-right">4</td>
                </tr>
                <tr className="border-t border-[var(--border)]">
                  <td className="p-2">2.2 Learnerships, apprenticeships, internships</td>
                  <td className="p-2">5% of headcount</td>
                  <td className="p-2 text-right">6</td>
                </tr>
                <tr className="border-t border-[var(--border)] bg-amber-50/40">
                  <td className="p-2">2.3 Bonus: absorption of unemployed learners</td>
                  <td className="p-2">Absorption rate</td>
                  <td className="p-2 text-right">5</td>
                </tr>
                <tr className="border-t border-[var(--border)] font-semibold">
                  <td className="p-2">Total</td>
                  <td className="p-2">20 base + 5 bonus</td>
                  <td className="p-2 text-right">25</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div>
            <h4 className="font-semibold text-[var(--navy)] mb-2 text-base">
              Non-accredited training (conservative approximation)
            </h4>
            <p>
              The 2019 Amended Codes cap informal (non-accredited) training at
              25% of the total recognised qualifying Skills Development spend
              pool. This calculator approximates that cap by applying a 25%
              effective-recognition factor to non-accredited spend on
              indicators 2.1.1 and 2.1.2.1 for planning purposes. In practice,
              verification agencies assess this against the total spend pool
              composition. For audit-grade calculation, consult a
              SANAS-accredited Verification Agency.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-[var(--navy)] mb-2 text-base">
              Statement 400 — Preferential Procurement multiplier
            </h4>
            <p>
              Recognised procurement spend = total spend × supplier multiplier.
              Multipliers per Schedule 1: Level 1 135% · Level 2 125% · Level 3
              110% · Level 4 100% · Level 5 80% · Level 6 60% · Level 7 50% ·
              Level 8 10% · Non-Compliant 0%. This calculator does not compute
              overall Preferential Procurement points — that requires total
              measurable procurement spend across all suppliers, which is
              outside scope.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-[var(--navy)] mb-2 text-base">
              Statement 400 — sub-indicators (the empowerment stack)
            </h4>
            <p className="mb-2">
              Statement 400 is structured as five sub-indicators, each scored
              against the buyer&apos;s Total Measured Procurement Spend (TMPS).
              The same Rand spent with one supplier can trigger multiple
              sub-indicators simultaneously — that is the supplier-side moat
              this calculator surfaces.
            </p>
            <table className="w-full text-sm border border-[var(--border)]">
              <thead className="bg-[var(--muted)]">
                <tr>
                  <th className="text-left p-2">Indicator</th>
                  <th className="text-left p-2">Target (% of TMPS)</th>
                  <th className="text-right p-2">Pts</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-[var(--border)]">
                  <td className="p-2">2.1.1 Empowering Suppliers</td>
                  <td className="p-2">80%</td>
                  <td className="p-2 text-right">5</td>
                </tr>
                <tr className="border-t border-[var(--border)]">
                  <td className="p-2">2.1.2 QSEs</td>
                  <td className="p-2">15%</td>
                  <td className="p-2 text-right">3</td>
                </tr>
                <tr className="border-t border-[var(--border)]">
                  <td className="p-2">2.1.3 EMEs</td>
                  <td className="p-2">15%</td>
                  <td className="p-2 text-right">4</td>
                </tr>
                <tr className="border-t border-[var(--border)]">
                  <td className="p-2">2.1.4 ≥51% Black-owned</td>
                  <td className="p-2">40%</td>
                  <td className="p-2 text-right">9</td>
                </tr>
                <tr className="border-t border-[var(--border)]">
                  <td className="p-2">2.1.5 ≥30% Black Women-owned</td>
                  <td className="p-2">12%</td>
                  <td className="p-2 text-right">4</td>
                </tr>
              </tbody>
            </table>
            <p className="mt-2 text-xs">
              EME and QSE are mutually exclusive (turnover-based), so the
              maximum sub-indicators a single supplier can trigger is four.
              Empowering Supplier deeming: under the 2019 Codes, all EMEs and
              ≥51% Black-owned QSEs are auto-deemed Empowering Suppliers.
              Larger entities must meet ≥3 of 6 criteria; this calculator
              approximates by treating any Level 1–7 supplier as an Empowering
              Supplier, which the verification call should confirm.
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-[var(--navy)] mb-2 text-base">
              Designated Group recognition (Statement 500 / sector codes)
            </h4>
            <p>
              Black youth-owned, disability-owned, and rural / military
              veteran ownership are recognised under Statement 500 (Enterprise
              and Supplier Development) and several sector codes — not
              directly under Statement 400 Generic. The calculator flags
              Designated Group status as an informational note rather than
              scoring it in the Statement 400 stack.
            </p>
          </div>

          <div className="bg-[var(--muted)] p-4 rounded">
            <strong className="text-[var(--navy)]">Disclaimer.</strong> This
            calculator uses the 2019 Amended Generic Codes. Sector-specific
            codes (FS Sector Code, ICT Sector Code, etc.) have different
            weightings and are not modelled. Allocation assumptions are
            user-controlled and the calculator&apos;s output is only as
            accurate as those allocations. The non-accredited cap and
            non-accredited cap is a conservative planning approximation. For an
            audit-ready calculation, consult a SANAS-accredited B-BBEE
            Verification Agency. This tool is for strategic planning, not for
            verification.
          </div>

          <p className="text-xs text-gray-500">
            Last reviewed: 2026-04-29 ·{" "}
            <a
              href="https://www.thedtic.gov.za/sectors-and-services-2/industrial-development/b-bbee/"
              className="underline"
              target="_blank"
              rel="noopener noreferrer"
            >
              Official dtic Codes page
            </a>
          </p>
          <p className="text-xs text-gray-500 italic">
            Verified by [name], [B-BBEE Verification Agency], [date] — to be
            filled in after verification call before public launch. Verifier
            should specifically check the Statement 400 sub-indicator
            interaction logic (EME/QSE classification, Empowering Supplier
            auto-deeming, ≥51% Black-owned and ≥30% Black Women-owned
            recognition) against the gazette text — the points and targets
            are documented, but the stacking interaction is where consultants
            disagree.
          </p>
        </div>
      ) : null}
    </section>
  );
}
