"use client";

import { useEffect, useState } from "react";
import type { SkillsDevelopmentResult } from "@/lib/types";
import { formatPoints } from "@/lib/format";

interface Props {
  result: SkillsDevelopmentResult;
  totalSpendPercent: number;
  ceiling: number;
}

const SPEND_FLOOR = 6.3;

export function SkillsDevelopmentCard({
  result,
  totalSpendPercent,
  ceiling,
}: Props) {
  const [open, setOpen] = useState(false);
  const [pulse, setPulse] = useState(false);
  const pct = (result.totalPoints / result.maxPoints) * 100;

  // Listen for recipe-applied event to highlight the card briefly.
  useEffect(() => {
    const handler = () => {
      setPulse(true);
      const t = setTimeout(() => setPulse(false), 1500);
      return () => clearTimeout(t);
    };
    window.addEventListener("recipe-applied", handler);
    return () => window.removeEventListener("recipe-applied", handler);
  }, []);

  const score = result.totalPoints;
  const headroom = Math.max(0, 25 - score);

  // State decision: structural ceiling > near-max > headroom
  const showStructural =
    totalSpendPercent < SPEND_FLOOR && score < ceiling - 1;
  const showNearMax = !showStructural && score >= 22;
  const showHeadroom = !showStructural && !showNearMax;

  return (
    <article
      className={`border rounded-lg p-5 bg-white transition-shadow ${
        pulse
          ? "border-[var(--orange)] shadow-[0_0_0_4px_rgba(232,119,34,0.25)]"
          : "border-[var(--border)]"
      }`}
    >
      <header className="mb-3">
        <p className="text-xs uppercase tracking-wider text-[var(--purple)] font-semibold">
          Statement 300
        </p>
        <h3 className="text-xl font-display text-[var(--navy)] mt-0.5">
          Skills Development Score
        </h3>
      </header>

      <div className="mb-3">
        <div className="flex items-baseline gap-2">
          <span className="text-5xl font-display text-[var(--navy)] tabular-nums">
            {formatPoints(score)}
          </span>
          <span className="text-lg text-gray-500">/ {result.maxPoints}</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2 mt-2.5 overflow-hidden">
          <div
            className="h-full bg-[var(--orange)] transition-all"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {/* Three-state coaching layer */}
      {showStructural ? (
        <div
          className="rounded-md text-sm text-[var(--navy)] px-3 py-2.5 leading-relaxed"
          style={{ background: "rgba(122, 31, 43, 0.06)" }}
        >
          <span className="text-[var(--maroon)] mr-1.5">ⓘ</span>
          At your current <strong>{totalSpendPercent.toFixed(1)}%</strong>{" "}
          Skills Development spend, the maximum reachable is{" "}
          <strong>{ceiling.toFixed(1)} / 25</strong>. To unlock the full
          scorecard, total spend must be at least <strong>6.3%</strong> of
          payroll — the floor required to fund all three spend-driven
          indicators (3.5% general + 0.3% disability + 2.5% bursaries) at
          target.
        </div>
      ) : null}

      {showHeadroom ? (
        <p className="text-sm text-gray-700">
          <strong className="text-[var(--orange)]">
            +{headroom.toFixed(1)} points
          </strong>{" "}
          available within your current spend — see breakdown below for what&apos;s
          unclaimed.
        </p>
      ) : null}

      {showNearMax ? (
        <p className="text-sm font-semibold" style={{ color: "#2e7d32" }}>
          Near-maximum scorecard impact achieved.
        </p>
      ) : null}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="mt-3 text-sm text-[var(--purple)] underline hover:no-underline"
      >
        {open ? "Hide" : "Show"} indicator breakdown
      </button>

      {open ? (
        <div className="mt-3 space-y-2">
          {result.indicators.map((ind) => (
            <Row
              key={ind.id}
              id={ind.id}
              label={ind.label}
              points={ind.pointsEarned}
              max={ind.pointsAvailable}
              description={ind.description}
            />
          ))}
          <Row
            id={result.bonus.id}
            label={result.bonus.label}
            points={result.bonus.pointsEarned}
            max={result.bonus.pointsAvailable}
            description={result.bonus.description}
            highlight
            descriptionLink={
              result.bonus.pointsEarned === 0
                ? {
                    matchText: "Set your absorption rate in Advanced options",
                    onClick: () => {
                      window.dispatchEvent(
                        new CustomEvent("open-advanced-absorption"),
                      );
                    },
                  }
                : undefined
            }
          />
        </div>
      ) : null}

      <p className="mt-4 text-xs text-gray-600 italic border-t border-[var(--border)] pt-3">
        Supplier B-BBEE level does not affect Skills Development points.
        Accreditation status does.
      </p>
    </article>
  );
}

function Row({
  id,
  label,
  points,
  max,
  description,
  highlight,
  descriptionLink,
}: {
  id: string;
  label: string;
  points: number;
  max: number;
  description: string;
  highlight?: boolean;
  descriptionLink?: { matchText: string; onClick: () => void };
}) {
  let descriptionContent: React.ReactNode = description;
  if (descriptionLink && description.includes(descriptionLink.matchText)) {
    const [before, after] = description.split(descriptionLink.matchText);
    descriptionContent = (
      <>
        {before}
        <button
          type="button"
          onClick={descriptionLink.onClick}
          className="underline text-[var(--maroon)] hover:no-underline"
        >
          {descriptionLink.matchText}
        </button>
        {after}
      </>
    );
  }

  return (
    <div
      className={`flex items-start justify-between gap-3 py-1.5 border-t border-[var(--border)] ${
        highlight ? "bg-amber-50/40 -mx-1 px-1 rounded" : ""
      }`}
    >
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-gray-500">{id}</span>
          <span className="text-sm font-medium text-[var(--navy)]">
            {label}
          </span>
        </div>
        <p className="text-xs text-gray-500 mt-0.5">{descriptionContent}</p>
      </div>
      <div className="text-right whitespace-nowrap">
        <span className="text-sm font-semibold tabular-nums text-[var(--navy)]">
          {formatPoints(points)}
        </span>
        <span className="text-xs text-gray-400"> / {max}</span>
      </div>
    </div>
  );
}
