import { describe, expect, test } from 'vitest';
import { importMedia, isAcceptedMedia, memoryMediaStore, removeAllMedia } from './media-store';

const file = (name: string, type: string, bytes = 10) => new File([new Uint8Array(bytes)], name, { type });
const NOW = Date.parse('2026-12-17T18:00:00Z');

describe('Accepted types', () => {
  test('animated images and videos are accepted, still images and other files are not', () => {
    for (const f of [file('a.gif', 'image/gif'), file('a.webp', 'image/webp'), file('a.png', 'image/png'), file('a.mp4', 'video/mp4'), file('a.mov', 'video/quicktime')]) {
      expect(isAcceptedMedia(f)).toBe(true);
    }
    for (const f of [file('a.jpg', 'image/jpeg'), file('a.heic', 'image/heic'), file('a.json', 'application/json'), file('a.txt', 'text/plain')]) {
      expect(isAcceptedMedia(f)).toBe(false);
    }
  });

  test('an empty type falls back to the file extension', () => {
    expect(isAcceptedMedia(file('giphy.GIF', ''))).toBe(true);
    expect(isAcceptedMedia(file('photo.jpeg', ''))).toBe(false);
  });
});

describe('Requirement: Add media from the sheet', () => {
  test('Scenario: Add from the sheet', async () => {
    const store = memoryMediaStore();
    expect(await importMedia(store, 'face-pull', file('giphy-3.gif', 'image/gif'), NOW)).toBe('ok');
    const saved = await store.get('face-pull');
    expect([saved?.file_name, saved?.type, saved?.imported_at, saved?.blob.size]).toEqual(['giphy-3.gif', 'image/gif', '2026-12-17T18:00:00.000Z', 10]);
    expect(await store.ids()).toEqual(['face-pull']);
  });

  test('Scenario: Not a media file', async () => {
    const store = memoryMediaStore();
    expect(await importMedia(store, 'face-pull', file('IMG_1.jpg', 'image/jpeg'), NOW)).toBe('unsupported');
    expect(await store.ids()).toEqual([]);
  });

  test('importing again replaces the file of that entry', async () => {
    const store = memoryMediaStore();
    await importMedia(store, 'face-pull', file('old.gif', 'image/gif'), NOW);
    await importMedia(store, 'face-pull', file('new.mp4', 'video/mp4'), NOW);
    expect((await store.get('face-pull'))?.file_name).toBe('new.mp4');
    expect(await store.ids()).toEqual(['face-pull']);
  });
});

describe('Requirement: Media stays on the device', () => {
  test('Scenario: Storage full', async () => {
    const store = memoryMediaStore({ quotaBytes: 15 });
    expect(await importMedia(store, 'face-pull', file('a.gif', 'image/gif', 10), NOW)).toBe('ok');
    expect(await importMedia(store, 'pull-up', file('b.gif', 'image/gif', 10), NOW)).toBe('storage_full');
    expect(await store.ids()).toEqual(['face-pull']);
    expect((await store.get('face-pull'))?.file_name).toBe('a.gif');
  });

  test('remove all', async () => {
    const store = memoryMediaStore();
    await importMedia(store, 'face-pull', file('a.gif', 'image/gif'), NOW);
    await importMedia(store, 'pull-up', file('b.gif', 'image/gif'), NOW);
    await removeAllMedia(store);
    expect(await store.ids()).toEqual([]);
  });
});
