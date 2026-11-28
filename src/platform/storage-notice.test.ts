import { describe, expect, test } from 'vitest';
import { storageNotice } from './storage-notice';

describe('Requirement: Persistence warnings', () => {
  test('Scenario: Opened in a browser tab', () => {
    expect(storageNotice({ standalone: false, persisted: false })).toBe('banner_not_installed');
    expect(storageNotice({ standalone: false, persisted: true })).toBe('banner_not_installed');
  });

  test('Scenario: Installed but persistence denied', () => {
    expect(storageNotice({ standalone: true, persisted: false })).toBe('info_not_persisted');
  });

  test('installed and persisted needs no notice', () => {
    expect(storageNotice({ standalone: true, persisted: true })).toBeNull();
    expect(storageNotice(null)).toBeNull();
  });
});
