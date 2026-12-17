import { describe, expect, test, vi } from 'vitest';
import { HANDOFF_TIMEOUT_MS, runShortcut, type ShortcutDeps } from './shortcut';

const handoff = { url: 'shortcuts://run-shortcut?name=X&input=text&text=Push%20A', clipboard_text: '{"backup":true}' };

function fakeDeps(overrides: Partial<ShortcutDeps> = {}) {
  let hiddenListener: (() => void) | null = null;
  let timer: (() => void) | null = null;
  const deps: ShortcutDeps = {
    writeClipboard: vi.fn(async () => undefined),
    open: vi.fn(),
    onHidden: (cb) => {
      hiddenListener = cb;
      return () => { hiddenListener = null; };
    },
    setTimer: (cb, ms) => {
      expect(ms).toBe(HANDOFF_TIMEOUT_MS);
      timer = cb;
      return () => { timer = null; };
    },
    ...overrides,
  };
  return { deps, hide: () => hiddenListener?.(), fire: () => timer?.() };
}

describe('Requirement: Export via shortcut on finish', () => {
  test('Scenario: Finish with shortcut export: clipboard first, then the link; hidden = opened', async () => {
    const { deps, hide } = fakeDeps();
    const result = runShortcut(handoff, deps);
    await Promise.resolve();
    await Promise.resolve();
    expect(deps.writeClipboard).toHaveBeenCalledWith(handoff.clipboard_text);
    expect(deps.open).toHaveBeenCalledWith(handoff.url);
    hide();
    expect(await result).toBe('opened');
  });
});

describe('Requirement: Failed shortcut hand-off', () => {
  test('Scenario: Clipboard not writable', async () => {
    const { deps } = fakeDeps({ writeClipboard: vi.fn(async () => Promise.reject(new Error('denied'))) });
    expect(await runShortcut(handoff, deps)).toBe('clipboard_failed');
    expect(deps.open).not.toHaveBeenCalled();
  });

  test('a throwing clipboard counts as not writable', async () => {
    const { deps } = fakeDeps({ writeClipboard: () => { throw new Error('no clipboard'); } });
    expect(await runShortcut(handoff, deps)).toBe('clipboard_failed');
    expect(deps.open).not.toHaveBeenCalled();
  });

  test('Scenario: Shortcut does not open', async () => {
    const { deps, fire, hide } = fakeDeps();
    const result = runShortcut(handoff, deps);
    await Promise.resolve();
    await Promise.resolve();
    fire();
    hide(); // too late: already settled
    expect(await result).toBe('not_opened');
  });
});
