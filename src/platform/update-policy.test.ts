// Spec: app-shell "No reload of the open app for an update" and "No reload during a workout".
import { describe, expect, it } from 'vitest';
import { shouldApplyUpdate } from './update-policy';

describe('No reload of the open app for an update', () => {
  it('Update found right after opening: no reload while the app is visible', () => {
    expect(shouldApplyUpdate({ pending: true, hidden: false, running: false })).toBe(false);
  });

  it('Update applied in the background', () => {
    expect(shouldApplyUpdate({ pending: true, hidden: true, running: false })).toBe(true);
  });

  it('Update pending during a workout: no reload in the background either', () => {
    expect(shouldApplyUpdate({ pending: true, hidden: true, running: true })).toBe(false);
  });

  it('Nothing to apply without a pending update', () => {
    expect(shouldApplyUpdate({ pending: false, hidden: true, running: false })).toBe(false);
  });
});
