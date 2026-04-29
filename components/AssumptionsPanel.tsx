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

export function AssumptionsPanel({
  collapsibleOnMobile = false,
}: {
  collapsibleOnMobile?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(true);

  useEffect(() => {
    if (!ref.current) return;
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
  }, []);

  return (
    <aside
      ref={ref}
      className="border border-[var(--border)] bg-[var(--muted)] rounded-lg p-5"
    >
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-semibold text-[var(--navy)] uppercase tracking-wide">
          Assumptions in this calculation
        </h3>
        {collapsibleOnMobile ? (
          <button
            className="md:hidden text-xs text-[var(--purple)] underline"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? "Hide" : "Show"}
          </button>
        ) : null}
      </div>
      <div className={`${open ? "block" : "hidden md:block"} mt-3`}>
        <ul className="space-y-2 text-sm text-gray-700">
          {ASSUMPTIONS.map((a) => (
            <li key={a} className="flex gap-2">
              <span className="text-[var(--orange)] mt-0.5">•</span>
              <span>{a}</span>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-xs italic text-gray-500">
          This tool is for strategic planning, not for verification.
        </p>
      </div>
    </aside>
  );
}
