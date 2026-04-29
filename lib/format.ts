export function formatRand(value: number): string {
  if (!isFinite(value)) return "R0";
  if (Math.abs(value) >= 1_000_000) {
    return `R${(value / 1_000_000).toFixed(2)}m`;
  }
  if (Math.abs(value) >= 1_000) {
    return `R${(value / 1_000).toFixed(0)}k`;
  }
  return `R${value.toFixed(0)}`;
}

export function formatRandFull(value: number): string {
  return new Intl.NumberFormat("en-ZA", {
    style: "currency",
    currency: "ZAR",
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatPoints(value: number): string {
  return value.toFixed(2);
}

export function formatPercent(value: number, digits = 1): string {
  return `${(value * 100).toFixed(digits)}%`;
}

export function track(event: string, props?: Record<string, string | number>) {
  if (typeof window === "undefined") return;
  const w = window as unknown as {
    plausible?: (e: string, opts?: { props?: Record<string, unknown> }) => void;
  };
  if (typeof w.plausible === "function") {
    w.plausible(event, props ? { props } : undefined);
  }
}
