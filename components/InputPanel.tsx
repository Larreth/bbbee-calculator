"use client";

import { useEffect, useRef, useState } from "react";
import type {
  CalculatorInput,
  Industry,
  SupplierLevel,
  SupplierSize,
} from "@/lib/types";
import { AllocationControl } from "./AllocationControl";
import { formatRandFull } from "@/lib/format";

interface Props {
  value: CalculatorInput;
  onChange: (next: CalculatorInput) => void;
}

export function InputPanel({ value, onChange }: Props) {
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const absorptionRef = useRef<HTMLDivElement>(null);
  const set = <K extends keyof CalculatorInput>(k: K, v: CalculatorInput[K]) =>
    onChange({ ...value, [k]: v });

  // Cross-component shortcut: SD card asks us to open Advanced and reveal
  // the absorption slider. Dispatched from SkillsDevelopmentCard.
  useEffect(() => {
    const handler = () => {
      setAdvancedOpen(true);
      // Scroll after expansion animation has a frame to render
      requestAnimationFrame(() => {
        absorptionRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      });
    };
    window.addEventListener("open-advanced-absorption", handler);
    return () => window.removeEventListener("open-advanced-absorption", handler);
  }, []);

  const spendRand = (value.payroll * value.totalSpendPercent) / 100;

  return (
    <div className="space-y-5">
      <Field
        label="Total annual payroll (Leviable Amount)"
        help="Total payroll subject to the Skills Development Levy."
      >
        <div className="flex items-center gap-3">
          <input
            type="number"
            step={1_000_000}
            min={0}
            className="input"
            value={value.payroll}
            onChange={(e) => set("payroll", Number(e.target.value) || 0)}
          />
          <span className="text-sm text-gray-500 w-32 text-right tabular-nums">
            {formatRandFull(value.payroll)}
          </span>
        </div>
      </Field>

      <Field label="Total headcount">
        <input
          type="number"
          min={1}
          className="input"
          value={value.headcount}
          onChange={(e) =>
            set("headcount", Math.max(1, Number(e.target.value) || 1))
          }
        />
      </Field>

      <Field
        label={`Skills Development spend — ${value.totalSpendPercent.toFixed(1)}% of payroll`}
      >
        <input
          type="range"
          min={0}
          max={8}
          step={0.1}
          className="w-full"
          value={value.totalSpendPercent}
          onChange={(e) => set("totalSpendPercent", Number(e.target.value))}
        />
        <p className="text-xs text-gray-500 mt-1 tabular-nums">
          = {formatRandFull(spendRand)}
        </p>
      </Field>

      <Field label="Training provider accreditation">
        <div className="grid grid-cols-2 gap-2">
          <label
            className={`flex items-center gap-2 p-2.5 border rounded-md cursor-pointer text-sm ${
              value.isAccredited
                ? "border-[var(--navy)] bg-[var(--muted)]"
                : "border-[var(--border)]"
            }`}
          >
            <input
              type="radio"
              name="accreditation"
              checked={value.isAccredited}
              onChange={() => set("isAccredited", true)}
            />
            <span className="font-medium">QCTO/SETA accredited</span>
          </label>
          <label
            className={`flex items-center gap-2 p-2.5 border rounded-md cursor-pointer text-sm ${
              !value.isAccredited
                ? "border-[var(--navy)] bg-[var(--muted)]"
                : "border-[var(--border)]"
            }`}
          >
            <input
              type="radio"
              name="accreditation"
              checked={!value.isAccredited}
              onChange={() => set("isAccredited", false)}
            />
            <span className="font-medium">Not accredited</span>
          </label>
        </div>
      </Field>

      <Field label="Training provider B-BBEE level">
        <select
          className="input"
          value={value.supplierLevel}
          onChange={(e) =>
            set("supplierLevel", e.target.value as SupplierLevel)
          }
        >
          <option value="1">Level 1 (135%)</option>
          <option value="2">Level 2 (125%)</option>
          <option value="3">Level 3 (110%)</option>
          <option value="4">Level 4 (100%)</option>
          <option value="5">Level 5 (80%)</option>
          <option value="6">Level 6 (60%)</option>
          <option value="7">Level 7 (50%)</option>
          <option value="8">Level 8 (10%)</option>
          <option value="non_compliant">Non-Compliant (0%)</option>
        </select>
      </Field>

      <button
        type="button"
        onClick={() => setAdvancedOpen((v) => !v)}
        className="flex items-center gap-2 text-sm font-medium text-[var(--purple)] hover:text-[var(--navy)] pt-1"
        aria-expanded={advancedOpen}
      >
        <span className="text-base">{advancedOpen ? "▾" : "▸"}</span>
        {advancedOpen ? "Hide advanced options" : "Show advanced options"}
      </button>

      {advancedOpen ? (
        <div className="space-y-5 pt-2 border-t border-[var(--border)]">
          <Field label="Industry">
            <select
              className="input"
              value={value.industry}
              onChange={(e) => set("industry", e.target.value as Industry)}
            >
              <option value="generic">Generic Codes</option>
              <option value="fs">Financial Services (FS Sector Code)</option>
              <option value="ict">ICT Sector Code</option>
              <option value="other">Other (uses Generic)</option>
            </select>
            <p className="text-xs italic text-gray-500 mt-1.5">
              Sector-specific codes are not applied — results reflect Generic
              Codes only.
            </p>
          </Field>

          <Field
            label={`Black employees as % of headcount — ${value.blackEmployeePercent}%`}
          >
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              className="w-full"
              value={value.blackEmployeePercent}
              onChange={(e) =>
                set("blackEmployeePercent", Number(e.target.value))
              }
            />
          </Field>

          <AllocationControl
            value={value.allocation}
            onChange={(allocation) => set("allocation", allocation)}
          />

          <Field
            label={`Of learnership spend, % on unemployed learners — ${value.unemployedLearnerPercent}%`}
            help="Unemployed learners earn the bonus absorption point if absorbed into permanent employment."
          >
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              className="w-full"
              value={value.unemployedLearnerPercent}
              onChange={(e) =>
                set("unemployedLearnerPercent", Number(e.target.value))
              }
            />
          </Field>

          <Field
            label="Number of learners on learnerships / apprenticeships / internships"
            help={`Headcount target is 5% of total employees (${Math.ceil(
              value.headcount * 0.05,
            )} learners for ${value.headcount} employees).`}
          >
            <input
              type="number"
              min={0}
              className="input"
              value={value.numberOfLearners}
              onChange={(e) =>
                set(
                  "numberOfLearners",
                  Math.max(0, Number(e.target.value) || 0),
                )
              }
            />
          </Field>

          <div ref={absorptionRef}>
            <Field
              label={`Absorption rate — ${(value.absorptionRate * 100).toFixed(1)}% of unemployed learners absorbed into permanent employment in the past year`}
              help="The 2019 Codes target is 5% absorption for full bonus points. This is the % of your unemployed learners (from learnerships, internships, apprenticeships) who were hired into permanent roles within 12 months of completion."
            >
              <input
                type="range"
                min={0}
                max={0.10}
                step={0.005}
                className="w-full"
                value={value.absorptionRate}
                onChange={(e) =>
                  set("absorptionRate", Number(e.target.value))
                }
              />
            </Field>
          </div>

          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                const headcount = value.headcount;
                tweenInputs(
                  value,
                  {
                    totalSpendPercent: 8,
                    allocation: {
                      general: 44,
                      disability: 5,
                      bursary: 35,
                      learnership: 16,
                    },
                    numberOfLearners: Math.ceil(headcount * 0.05),
                    absorptionRate: 0.05,
                    isAccredited: true,
                  },
                  onChange,
                );
                // Pulse + scroll to results after animation lands
                setTimeout(() => {
                  window.dispatchEvent(new CustomEvent("recipe-applied"));
                  document
                    .getElementById("results")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 650);
              }}
              className="inline-flex items-center px-4 py-2 border border-[var(--orange)] text-[var(--orange)] rounded-md text-sm font-medium hover:bg-[var(--orange)] hover:text-white transition"
            >
              Show me the recipe for 25/25
            </button>
            <p className="text-xs text-gray-500 mt-2">
              Sets all inputs to the minimum configuration that hits 25/25.
              You can adjust any input afterwards to see what you&apos;d lose.
            </p>
          </div>

          <div className="pt-3 border-t border-[var(--border)]">
            <p className="text-sm font-medium text-[var(--navy)] mb-1">
              Supplier ownership profile
            </p>
            <p className="text-xs text-gray-500 mb-3">
              Determines which Statement 400 sub-indicators your spend
              triggers on the buyer&apos;s scorecard.
            </p>

            <Field label="Supplier enterprise size">
              <div className="grid grid-cols-3 gap-2">
                {(["eme", "qse", "large"] as SupplierSize[]).map((size) => (
                  <label
                    key={size}
                    className={`flex items-center justify-center gap-2 p-2 border rounded-md cursor-pointer text-sm ${
                      value.supplierSize === size
                        ? "border-[var(--navy)] bg-[var(--muted)]"
                        : "border-[var(--border)]"
                    }`}
                  >
                    <input
                      type="radio"
                      name="supplierSize"
                      checked={value.supplierSize === size}
                      onChange={() => set("supplierSize", size)}
                    />
                    <span className="font-medium">
                      {size === "eme"
                        ? "EME"
                        : size === "qse"
                          ? "QSE"
                          : "Large"}
                    </span>
                  </label>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1.5">
                EME &lt; R10m turnover · QSE R10m–R50m · Large &gt; R50m
              </p>
            </Field>

            <div className="space-y-2 mt-3">
              <label className="flex items-start gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={value.supplierBlackOwned}
                  onChange={(e) =>
                    set("supplierBlackOwned", e.target.checked)
                  }
                />
                <span>
                  Supplier is <strong>≥51% Black-owned</strong>
                  <span className="block text-xs text-gray-500">
                    Triggers Statement 400 indicator 2.1.4 (9 points to the buyer).
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={value.supplierBlackWomenOwned}
                  onChange={(e) =>
                    set("supplierBlackWomenOwned", e.target.checked)
                  }
                />
                <span>
                  Supplier is <strong>≥30% Black Women-owned</strong>
                  <span className="block text-xs text-gray-500">
                    Triggers Statement 400 indicator 2.1.5 (4 points).
                  </span>
                </span>
              </label>

              <label className="flex items-start gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  className="mt-1"
                  checked={value.supplierYouthOwned}
                  onChange={(e) =>
                    set("supplierYouthOwned", e.target.checked)
                  }
                />
                <span>
                  Supplier is <strong>Black youth-owned</strong> (Designated Group)
                  <span className="block text-xs text-gray-500">
                    Recognised under Statement 500 (ESD) and some sector codes
                    — informational here.
                  </span>
                </span>
              </label>
            </div>
          </div>
        </div>
      ) : null}

      <style jsx>{`
        .input {
          width: 100%;
          padding: 0.5rem 0.75rem;
          border: 1px solid var(--border);
          border-radius: 0.375rem;
          font-size: 0.95rem;
          background: white;
        }
        .input:focus {
          outline: 2px solid var(--orange);
          outline-offset: 1px;
        }
      `}</style>
    </div>
  );
}

function Field({
  label,
  help,
  children,
}: {
  label: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium mb-1.5 text-[var(--navy)]">
        {label}
      </label>
      {children}
      {help ? <p className="text-xs text-gray-500 mt-1">{help}</p> : null}
    </div>
  );
}

/**
 * Tween a subset of CalculatorInput fields to target values over `duration`ms.
 * Slider-driven numeric fields interpolate via requestAnimationFrame so the
 * user sees the slider thumb move. Allocation values lerp + round each frame
 * with the learnership bucket absorbing rounding drift to keep the sum at 100
 * (preventing the "sum != 100" warning from flashing during transitions).
 */
function tweenInputs(
  current: CalculatorInput,
  target: Partial<CalculatorInput> & { allocation?: CalculatorInput["allocation"] },
  apply: (next: CalculatorInput) => void,
  duration = 600,
) {
  const start = current;
  const t0 = performance.now();
  // ease-out cubic
  const ease = (t: number) => 1 - Math.pow(1 - t, 3);

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  function frame(now: number) {
    const t = Math.min(1, (now - t0) / duration);
    const e = ease(t);

    const next: CalculatorInput = { ...start };
    if (target.totalSpendPercent !== undefined) {
      next.totalSpendPercent = +lerp(
        start.totalSpendPercent,
        target.totalSpendPercent,
        e,
      ).toFixed(1);
    }
    if (target.absorptionRate !== undefined) {
      next.absorptionRate = +lerp(
        start.absorptionRate,
        target.absorptionRate,
        e,
      ).toFixed(4);
    }
    if (target.numberOfLearners !== undefined) {
      next.numberOfLearners = Math.round(
        lerp(start.numberOfLearners, target.numberOfLearners, e),
      );
    }
    if (target.allocation) {
      const sa = start.allocation;
      const ta = target.allocation;
      const g = Math.round(lerp(sa.general, ta.general, e));
      const d = Math.round(lerp(sa.disability, ta.disability, e));
      const b = Math.round(lerp(sa.bursary, ta.bursary, e));
      const l = Math.max(0, 100 - g - d - b);
      next.allocation = { general: g, disability: d, bursary: b, learnership: l };
    }
    if (t === 1 && target.isAccredited !== undefined) {
      next.isAccredited = target.isAccredited;
    }

    apply(next);

    if (t < 1) {
      requestAnimationFrame(frame);
    } else {
      // Final snap to exact target values
      const final: CalculatorInput = { ...next };
      if (target.totalSpendPercent !== undefined) {
        final.totalSpendPercent = target.totalSpendPercent;
      }
      if (target.absorptionRate !== undefined) {
        final.absorptionRate = target.absorptionRate;
      }
      if (target.numberOfLearners !== undefined) {
        final.numberOfLearners = target.numberOfLearners;
      }
      if (target.allocation) {
        final.allocation = { ...target.allocation };
      }
      if (target.isAccredited !== undefined) {
        final.isAccredited = target.isAccredited;
      }
      apply(final);
    }
  }

  requestAnimationFrame(frame);
}
