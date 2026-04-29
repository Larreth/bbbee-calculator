"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ScenarioResult } from "@/lib/types";
import { formatPoints, formatRandFull, track } from "@/lib/format";

interface Props {
  scenarios: ScenarioResult[];
}

export function ScenarioComparison({ scenarios }: Props) {
  const chartData = scenarios.map((s) => ({
    name: `${s.id}`,
    label: s.label,
    "SD Points": Number(s.sdPoints.toFixed(2)),
    "Procurement (R'm)": Number((s.procurementRecognised / 1_000_000).toFixed(2)),
  }));

  return (
    <section className="bg-white border border-[var(--border)] rounded-lg p-6">
      <h3 className="text-xl font-display text-[var(--navy)] mb-1">
        Scenario comparison
      </h3>
      <p className="text-sm text-gray-600 mb-5">
        Same spend, four different decisions. Skills Development moves with
        accreditation and structure; Procurement moves with supplier level.
      </p>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs uppercase tracking-wide text-gray-500">
              <th className="py-2">Scenario</th>
              <th className="py-2">Supplier profile</th>
              <th className="py-2 text-right">SD /25</th>
              <th className="py-2 text-right">Procurement</th>
              <th className="py-2 text-right">Sub-ind. triggered</th>
            </tr>
          </thead>
          <tbody>
            {scenarios.map((s) => {
              const highlight = s.id === "C" || s.id === "D";
              return (
                <tr
                  key={s.id}
                  className={`border-t border-[var(--border)] ${
                    highlight ? "bg-orange-50/60" : ""
                  }`}
                  onMouseEnter={() =>
                    track("scenario_compared", { scenario: s.id })
                  }
                >
                  <td className="py-2.5 align-top">
                    <div className="font-semibold text-[var(--navy)]">
                      {s.id} — {s.label}
                    </div>
                    {s.id === "C" ? (
                      <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-[var(--orange)] text-white">
                        Melsoft sits here
                      </span>
                    ) : null}
                  </td>
                  <td className="py-2.5 align-top text-xs text-gray-600">
                    {s.supplierProfile}
                    <span className="block text-gray-400">
                      {s.accreditation}
                    </span>
                  </td>
                  <td className="py-2.5 text-right font-semibold tabular-nums align-top">
                    {formatPoints(s.sdPoints)}
                  </td>
                  <td className="py-2.5 text-right font-semibold tabular-nums align-top">
                    {formatRandFull(s.procurementRecognised)}
                  </td>
                  <td className="py-2.5 text-right font-semibold tabular-nums align-top">
                    <span className="text-[var(--orange)]">
                      {s.triggeredCount}
                    </span>
                    <span className="text-gray-400 text-xs"> / 5</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="mt-6 h-72 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e5ec" />
            <XAxis dataKey="name" stroke="#1a2b4a" />
            <YAxis yAxisId="left" stroke="#1a2b4a" />
            <YAxis yAxisId="right" orientation="right" stroke="#7a1f2b" />
            <Tooltip />
            <Legend />
            <Bar yAxisId="left" dataKey="SD Points" fill="#1a2b4a" />
            <Bar
              yAxisId="right"
              dataKey="Procurement (R'm)"
              fill="#e87722"
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
