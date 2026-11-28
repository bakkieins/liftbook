// Small scale helpers for the hand-built SVG charts (design P2/P3).

/** A step of 1, 2, 2.5 or 5 times a power of ten. */
function niceStep(rough: number): number {
  const power = 10 ** Math.floor(Math.log10(rough));
  const f = rough / power;
  const nice = f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10;
  return nice * power;
}

/** Evenly spaced clean ticks covering [min, max]; never a zero-width range. */
export function niceTicks(min: number, max: number, count = 4): number[] {
  let lo = min;
  let hi = max;
  if (hi === lo) {
    const pad = lo === 0 ? 1 : Math.abs(lo) * 0.05;
    if (lo === 0) hi = 1;
    else {
      lo -= pad;
      hi += pad;
    }
  }
  // Grow the step until the ticks fit into count + 1 labels.
  let step = niceStep((hi - lo) / Math.max(1, count));
  let start = Math.floor(lo / step + 1e-9) * step;
  let end = Math.ceil(hi / step - 1e-9) * step;
  while (Math.round((end - start) / step) > count) {
    step = niceStep(step * 1.01);
    start = Math.floor(lo / step + 1e-9) * step;
    end = Math.ceil(hi / step - 1e-9) * step;
  }
  const ticks: number[] = [];
  for (let v = start; v <= end + step / 2; v += step) ticks.push(Math.round(v * 1000) / 1000);
  return ticks;
}

/** Linear map from domain to range; a zero-width domain maps to the middle of the range. */
export function linear([d0, d1]: [number, number], [r0, r1]: [number, number]): (v: number) => number {
  if (d1 === d0) return () => (r0 + r1) / 2;
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

/** Axis labels: in full under 10,000, compact (12K) above. */
export function formatTick(v: number, locale = 'en-US'): string {
  if (Math.abs(v) >= 10_000) return `${Math.round(v / 1000)}K`;
  return v.toLocaleString(locale, { maximumFractionDigits: 1 });
}
