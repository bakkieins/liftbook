import { describe, expect, test, vi } from 'vitest';
import { vibrateRestOver } from './vibrate';

describe('Requirement: Vibration at the end of rest', () => {
  test('Scenario: Rest over on Android', () => {
    const vibrate = vi.fn(() => true);
    expect(vibrateRestOver({ vibrate })).toBe(true);
    expect(vibrate).toHaveBeenCalledWith([200, 100, 200]);
  });

  test('Scenario: Rest over on iPhone', () => {
    expect(vibrateRestOver({})).toBe(false);
    expect(vibrateRestOver(undefined)).toBe(false);
    expect(vibrateRestOver({ vibrate: () => { throw new Error('blocked'); } })).toBe(false);
  });
});
