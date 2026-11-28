import { describe, expect, test, vi } from 'vitest';
import { shareText } from './files';

describe('Requirement: Share or copy the summary', () => {
  test('Scenario: Share to Notes', async () => {
    const share = vi.fn(async () => undefined);
    const writeText = vi.fn(async () => undefined);
    expect(await shareText('Push A', { share, clipboard: { writeText } })).toBe('shared');
    expect(share).toHaveBeenCalledWith({ text: 'Push A' });
    expect(writeText).not.toHaveBeenCalled();
  });

  test('Scenario: No share sheet', async () => {
    const writeText = vi.fn(async () => undefined);
    expect(await shareText('Push A', { clipboard: { writeText } })).toBe('copied');
    expect(writeText).toHaveBeenCalledWith('Push A');
  });

  test('Scenario: Share cancelled', async () => {
    const writeText = vi.fn(async () => undefined);
    const share = async () => {
      throw new DOMException('cancelled', 'AbortError');
    };
    expect(await shareText('Push A', { share, clipboard: { writeText } })).toBe('cancelled');
    expect(writeText).not.toHaveBeenCalled();
  });

  test('share failure falls back to copy; no clipboard reports failure', async () => {
    const share = async () => {
      throw new DOMException('denied', 'NotAllowedError');
    };
    const writeText = vi.fn(async () => undefined);
    expect(await shareText('x', { share, clipboard: { writeText } })).toBe('copied');
    expect(await shareText('x', {})).toBe('failed');
    expect(await shareText('x', { clipboard: { writeText: async () => Promise.reject(new Error('no')) } })).toBe('failed');
  });
});
