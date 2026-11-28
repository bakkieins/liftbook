import { describe, expect, test } from 'vitest';
import { detectPlatform, installNotice } from './platform';

const IPHONE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const IPAD = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Safari/605.1.15';
const ANDROID = 'Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const DESKTOP = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';

describe('Requirement: Install guidance per platform', () => {
  test('platform detection', () => {
    expect(detectPlatform({ userAgent: IPHONE, maxTouchPoints: 5 })).toBe('ios');
    expect(detectPlatform({ userAgent: IPAD, maxTouchPoints: 5 })).toBe('ios');
    expect(detectPlatform({ userAgent: IPAD, maxTouchPoints: 0 })).toBe('other'); // a Mac
    expect(detectPlatform({ userAgent: ANDROID, maxTouchPoints: 5 })).toBe('android');
    expect(detectPlatform({ userAgent: DESKTOP, maxTouchPoints: 0 })).toBe('other');
  });

  test('Scenario: iPhone in Safari', () => {
    expect(installNotice('ios', false)).toBe('ios');
  });

  test('Scenario: Android with install offer', () => {
    expect(installNotice('android', true)).toBe('android_prompt');
  });

  test('Scenario: Android without install offer', () => {
    expect(installNotice('android', false)).toBe('android_menu');
  });

  test('Scenario: Other platform', () => {
    expect(installNotice('other', true)).toBe('other');
    expect(installNotice('other', false)).toBe('other');
  });
});
