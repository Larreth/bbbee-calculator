"use client";

import type { Allocation } from "@/lib/types";

interface Props {
  value: Allocation;
  onChange: (next: Allocation) => void;
}

const ITEMS: Array<{
  key: keyof Allocation;
  label: string;
  tooltip?: string;
}> = [
  {
    key: "general",
    label: "General training for black employees (2.1.1)",
  },
  {
    key: "disability",
    label: "Training for black employees with disabilities (2.1.2.1)",
  },
  {
    key: "bursary",
    label: "Bursaries for black students at HEIs (2.1.2.2)",
    tooltip:
      "Bursaries must fund accredited HEI programmes (NQF-aligned formal qualifications) to be recognised under indicator 2.1.2.2.",
  },
  {
    key: "learnership",
    label: "Learnerships / apprenticeships / internships (2.2)",
  },
];

export function AllocationControl({ value, onChange }: Props) {
  const sum =
    value.general + value.disability + value.bursary + value.learnership;
  const remaining = 100 - sum;
  const valid = Math.abs(remaining) < 0.001;

  const update = (k: keyof Allocation, v: number) => {
    onChange({ ...value, [k]: v });
  };

  const normalise = () => {
    if (sum === 0) return;
    const factor = 100 / sum;
    onChange({
      general: Math.round(value.general * factor),
      disability: Math.round(value.disability * factor),
      bursary: Math.round(value.bursary * factor),
      learnership:
        100 -
        Math.round(value.general * factor) -
        Math.round(value.disability * factor) -
        Math.round(value.bursary * factor),
    });
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <label className="block text-sm font-medium text-[var(--navy)]">
          Allocation across categories (must sum to 100%)
        </label>
        <span
          className={`text-xs font-medium tabular-nums ${
            valid ? "text-green-700" : "text-[var(--maroon)]"
          }`}
        >
          {valid ? "✓ 100% allocated" : `${sum}% allocated · ${remaining > 0 ? "+" : ""}${remaining}%`}
        </span>
      </div>
      <div className="space-y-3 p-4 bg-[var(--muted)] rounded-md">
        {ITEMS.map(({ key, label, tooltip }) => (
          <div key={key}>
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm" title={tooltip}>
                {label}
                {tooltip ? (
                  <span className="ml-1 text-[var(--purple)] cursor-help">ⓘ</span>
                ) : null}
              </span>
              <span className="text-sm font-medium tabular-nums w-12 text-right">
                {value[key]}%
              </span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              step={1}
              className="w-full"
              value={value[key]}
              onChange={(e) => update(key, Number(e.target.value))}
            />
          </div>
        ))}
        {!valid ? (
          <button
            type="button"
            onClick={normalise}
            className="text-xs text-[var(--purple)] underline hover:no-underline"
          >
            Normalise to 100%
          </button>
        ) : null}
      </div>
    </div>
  );
}
