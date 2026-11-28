// Hand-built SVG charts (design P2-P4): a single-series line chart and a categorical column chart.
// Specs: 2 px lines, 8 px markers with a 2 px surface ring, columns <= 24 px with 4 px rounded tops,
// hairline grid, one axis per chart, a read-out row for touch/hover instead of floating tooltips.
import type { ComponentChildren, RefObject } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { locale } from '../format';
import { formatTick, linear, niceTicks } from './scale';

const SURFACE = '#1b1d21';
const GRID = '#303030';
const AXIS = '#474747';
const SERIES = '#338ced';
const HEIGHT = 168;
const PAD = { top: 10, right: 14, bottom: 22, left: 46 };

/** Width of the chart's container, so SVG text and markers are drawn at their real size. */
function useWidth(): [RefObject<HTMLDivElement | null>, number] {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(340);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => setWidth(Math.max(200, Math.round(el.clientWidth)));
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [ref, width];
}

/** Index of the nearest x position to the pointer, in SVG coordinates. */
function nearest(xs: number[], svg: SVGSVGElement, clientX: number): number {
  const left = svg.getBoundingClientRect().left;
  const x = clientX - left;
  let best = 0;
  xs.forEach((value, i) => {
    if (Math.abs(value - x) < Math.abs(xs[best]! - x)) best = i;
  });
  return best;
}

function ReadOut({ title, children }: { title: string; children: ComponentChildren }) {
  return (
    <div class="chart-head">
      <span class="chart-title">{title}</span>
      <span class="chart-readout">{children}</span>
    </div>
  );
}

function YAxis({ ticks, y, width }: { ticks: number[]; y: (v: number) => number; width: number }) {
  return (
    <g>
      {ticks.map((t) => (
        <g key={t}>
          <line x1={PAD.left} x2={width - PAD.right} y1={y(t)} y2={y(t)} stroke={GRID} stroke-width={1} />
          <text x={PAD.left - 8} y={y(t)} dy="0.32em" text-anchor="end" class="chart-tick">
            {formatTick(t, locale())}
          </text>
        </g>
      ))}
    </g>
  );
}

export interface LinePoint {
  x: number;
  y: number;
  /** Shown in the read-out, e.g. the date. */
  label: string;
}

/** Single series over time. The title names the series; no legend box. */
export function LineChart({
  title,
  points,
  format,
  empty,
}: {
  title: string;
  points: LinePoint[];
  format: (v: number) => string;
  empty: string;
}) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState<number | null>(null);

  if (points.length === 0) {
    return (
      <div class="chart" ref={ref}>
        <ReadOut title={title}>{''}</ReadOut>
        <p class="muted chart-empty">{empty}</p>
      </div>
    );
  }

  const ys = points.map((p) => p.y);
  const ticks = niceTicks(Math.min(...ys), Math.max(...ys), 3);
  const y = linear([ticks[0]!, ticks.at(-1)!], [HEIGHT - PAD.bottom, PAD.top]);
  const x = linear([points[0]!.x, points.at(-1)!.x], [PAD.left + 8, width - PAD.right - 8]);
  const xs = points.map((p) => x(p.x));
  const shown = points[active ?? points.length - 1]!;
  const path = points.map((p, i) => `${i ? 'L' : 'M'}${xs[i]!.toFixed(1)},${y(p.y).toFixed(1)}`).join('');

  const onPointer = (e: PointerEvent) => setActive(nearest(xs, e.currentTarget as SVGSVGElement, e.clientX));

  return (
    <div class="chart" ref={ref}>
      <ReadOut title={title}>
        <strong>{format(shown.y)}</strong> <span class="muted">{shown.label}</span>
      </ReadOut>
      <svg
        width={width}
        height={HEIGHT}
        class="chart-svg"
        role="img"
        aria-label={`${title}: ${points.map((p) => `${p.label} ${format(p.y)}`).join(', ')}`}
        onPointerDown={onPointer}
        onPointerMove={onPointer}
        onPointerLeave={() => setActive(null)}
      >
        <YAxis ticks={ticks} y={y} width={width} />
        {active !== null && (
          <line x1={xs[active]} x2={xs[active]} y1={PAD.top} y2={HEIGHT - PAD.bottom} stroke={AXIS} stroke-width={1} />
        )}
        <path d={path} fill="none" stroke={SERIES} stroke-width={2} stroke-linejoin="round" stroke-linecap="round" />
        {points.map((p, i) => (
          <circle key={i} cx={xs[i]} cy={y(p.y)} r={i === active ? 5 : 4} fill={SERIES} stroke={SURFACE} stroke-width={2} />
        ))}
        <text x={PAD.left} y={HEIGHT - 6} class="chart-tick">
          {points[0]!.label}
        </text>
        {points.length > 1 && (
          <text x={width - PAD.right} y={HEIGHT - 6} text-anchor="end" class="chart-tick">
            {points.at(-1)!.label}
          </text>
        )}
      </svg>
    </div>
  );
}

export interface Column {
  value: number;
  color: string;
  /** Category name (legend + read-out). */
  name: string;
  /** Shown in the read-out, e.g. the date. */
  label: string;
}

/** One column per item, colored by category, with a legend above. */
export function ColumnChart({
  title,
  columns,
  legend,
  format,
}: {
  title: string;
  columns: Column[];
  legend: Array<{ name: string; color: string }>;
  format: (v: number) => string;
}) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState<number | null>(null);
  const ticks = niceTicks(0, Math.max(...columns.map((c) => c.value), 0), 3);
  const y = linear([0, ticks.at(-1)!], [HEIGHT - PAD.bottom, PAD.top]);
  const band = (width - PAD.left - PAD.right) / Math.max(1, columns.length);
  const barWidth = Math.max(2, Math.min(24, band - 2));
  const xs = columns.map((_, i) => PAD.left + band * i + band / 2);
  const shown = columns[active ?? columns.length - 1];
  const onPointer = (e: PointerEvent) => setActive(nearest(xs, e.currentTarget as SVGSVGElement, e.clientX));
  const base = HEIGHT - PAD.bottom;

  return (
    <div class="chart" ref={ref}>
      <ReadOut title={title}>
        {shown && (
          <>
            <strong>{format(shown.value)}</strong> <span class="muted">{`${shown.name} · ${shown.label}`}</span>
          </>
        )}
      </ReadOut>
      <ul class="chart-legend">
        {legend.map((item) => (
          <li key={item.name}>
            <span class="swatch" style={{ background: item.color }} />
            {item.name}
          </li>
        ))}
      </ul>
      <svg
        width={width}
        height={HEIGHT}
        class="chart-svg"
        role="img"
        aria-label={`${title}: ${columns.map((c) => `${c.name} ${c.label} ${format(c.value)}`).join(', ')}`}
        onPointerDown={onPointer}
        onPointerMove={onPointer}
        onPointerLeave={() => setActive(null)}
      >
        <YAxis ticks={ticks} y={y} width={width} />
        {columns.map((c, i) => {
          const top = y(c.value);
          const h = base - top;
          const r = Math.min(4, h, barWidth / 2);
          const left = xs[i]! - barWidth / 2;
          // Rounded data end at the top, square at the baseline.
          const d =
            h <= 0
              ? ''
              : `M${left},${base}V${top + r}Q${left},${top} ${left + r},${top}H${left + barWidth - r}Q${left + barWidth},${top} ${left + barWidth},${top + r}V${base}Z`;
          return <path key={i} d={d} fill={c.color} opacity={active === null || active === i ? 1 : 0.45} />;
        })}
        <line x1={PAD.left} x2={width - PAD.right} y1={base} y2={base} stroke={AXIS} stroke-width={1} />
        {columns.length > 0 && (
          <text x={PAD.left} y={HEIGHT - 6} class="chart-tick">
            {columns[0]!.label}
          </text>
        )}
        {columns.length > 1 && (
          <text x={width - PAD.right} y={HEIGHT - 6} text-anchor="end" class="chart-tick">
            {columns.at(-1)!.label}
          </text>
        )}
      </svg>
    </div>
  );
}

/** Validated categorical slots on the dark card surface (design P3); further days fall back to gray. */
export const DAY_COLORS = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23'];
export const FALLBACK_COLOR = '#6b7078';
