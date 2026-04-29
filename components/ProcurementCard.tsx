"use client";

import { useState } from "react";
import type { ProcurementResult } from "@/lib/types";
import { formatRandFull } from "@/lib/format";

const TABLE: Array<[string, string]> = [
  ["Level 1", "135%"],
  ["Level 2", "125%"],
  ["Level 3", "110%"],
  ["Level 4", "100%"],
  ["Level 5", "80%"],
  ["Level 6", "60%"],
  ["Level 7", "50%"],
  ["Level 8", "10%"],
  ["Non-Compliant", "0%"],
];

export function ProcurementCard({ result }: { result: ProcurementResult }) {
  const [showTable, setShowTable] = useState(false);

  return (
    <article className="border border-[var(--border)] rounded-lg p-5 bg-white">
      <header className="mb-3">
        <p className="text-xs uppercase tracking-wider text-[var(--purple)] font-semibold">
          Statement 400
        </p>
        <h3 className="text-xl font-display text-[var(--navy)] mt-0.5">
          Preferential Procurement
        </h3>
      </header>

      <div className="mb-4">
        <div className="text-5xl font-display text-[var(--navy)] tabular-nums">
          {formatRandFull(result.recognisedValue)}
        </div>
        <p className="text-sm text-gray-600 mt-2">
          {formatRandFull(result.totalSpend)} ×{" "}
          <span className="font-semibold">{result.multiplierLabel}</span>
        </p>
      </div>

      <div className="border-t border-[var(--border)] pt-3">
        <div className="flex items-baseline justify-between mb-2">
          <p className="text-sm font-semibold text-[var(--navy)]">
            Sub-indicators triggered
          </p>
          <p className="text-sm tabular-nums text-[var(--orange)] font-bold">
            {result.triggeredCount} of 5 ·{" "}
            <span className="text-[var(--navy)] font-normal">
              {result.triggeredPointsAvailable} pts available
            </span>
          </p>
        </div>
        <ul className="space-y-1.5">
          {result.subIndicators.map((s) => (
            <li
              key={s.id}
              className="flex items-start gap-2 text-sm"
              title={s.reason}
            >
              <span
                className={`mt-0.5 w-4 text-center font-bold ${
                  s.triggered ? "text-green-700" : "text-gray-300"
                }`}
              >
                {s.triggered ? "✓" : "✗"}
              </span>
              <span className="flex-1">
                <span className="font-mono text-xs text-gray-500 mr-1.5">
                  {s.id}
                </span>
                <span
                  className={
                    s.triggered ? "text-[var(--navy)]" : "text-gray-400"
                  }
                >
                  {s.label}
                </span>
                <span className="text-xs text-gray-500 ml-1">
                  ({s.pointsAvailable} pts)
                </span>
              </span>
            </li>
          ))}
        </ul>
        {result.designatedGroup ? (
          <p className="text-xs text-[var(--purple)] mt-2 italic">
            + Designated Group supplier (Black youth-owned) — additional
            recognition under Statement 500 / sector codes.
          </p>
        ) : null}
      </div>

      <button
        type="button"
        onClick={() => setShowTable((v) => !v)}
        className="mt-3 text-sm text-[var(--purple)] underline hover:no-underline"
      >
        {showTable ? "Hide" : "Show"} multiplier table
      </button>
      {showTable ? (
        <table className="mt-2 w-full text-sm">
          <tbody>
            {TABLE.map(([level, mult]) => (
              <tr key={level} className="border-t border-[var(--border)]">
                <td className="py-1.5 text-gray-700">{level}</td>
                <td className="py-1.5 text-right font-mono tabular-nums">
                  {mult}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : null}

      <p className="mt-4 text-xs text-gray-600 italic border-t border-[var(--border)] pt-3">
        Sub-indicator points shown are what the buyer can earn on each
        indicator against their full procurement basket. This calculator does
        not model the buyer&apos;s TMPS — it surfaces which gates this Rand
        opens.
      </p>
    </article>
  );
}
