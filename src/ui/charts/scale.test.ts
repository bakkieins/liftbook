import { describe, expect, test } from 'vitest';
import { formatTick, linear, niceTicks } from './scale';

describe('Chart scales', () => {
  test('clean ticks for a zero-based volume axis', () => {
    expect(niceTicks(0, 3870, 4)).toEqual([0, 1000, 2000, 3000, 4000]);
  });

  test('clean ticks around weights, covering min and max', () => {
    const ticks = niceTicks(77.5, 85, 4);
    expect(ticks[0]).toBeLessThanOrEqual(77.5);
    expect(ticks.at(-1)).toBeGreaterThanOrEqual(85);
    expect(ticks.length).toBeLessThanOrEqual(5);
    const steps = new Set(ticks.slice(1).map((v, i) => Math.round((v - ticks[i]!) * 1000)));
    expect(steps.size).toBe(1);
  });

  test('flat series and a single point still get a range', () => {
    const ticks = niceTicks(80, 80, 4);
    expect(ticks[0]).toBeLessThan(80);
    expect(ticks.at(-1)).toBeGreaterThan(80);
    const zero = niceTicks(0, 0, 4);
    expect([zero[0], zero.at(-1)]).toEqual([0, 1]);
  });

  test('linear maps the domain onto the range, also for a zero-width domain', () => {
    const y = linear([0, 100], [200, 0]);
    expect([y(0), y(50), y(100)]).toEqual([200, 100, 0]);
    expect(linear([5, 5], [0, 300])(5)).toBe(150);
  });

  test('tick labels: full under 10,000, compact above', () => {
    expect([formatTick(0), formatTick(77.5), formatTick(4000), formatTick(12000)]).toEqual(['0', '77.5', '4,000', '12K']);
  });
});
