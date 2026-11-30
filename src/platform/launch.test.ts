// Spec: app-shell "Dark launch". The inline launch background must match the app background.
import { describe, expect, it } from 'vitest';
import html from '../../index.html?raw';
import css from '../ui/styles.css?raw';

describe('Dark launch', () => {
  it('Opening from the home screen: the page is dark before the stylesheet loads', () => {
    const bg = /--bg:\s*(#[0-9a-fA-F]{3,8})/.exec(css)?.[1];
    expect(bg).toBeDefined();
    const inline = /<style>([\s\S]*?)<\/style>/.exec(html)?.[1] ?? '';
    expect(inline).toContain(`background:${bg}`);
    expect(html).toContain('<meta name="color-scheme" content="dark" />');
  });
});

// iOS shows only exact-match startup images before the page exists (design F1).
describe('Dark launch: startup images', () => {
  const files = Object.keys(import.meta.glob('../../public/splash/*.png')).map((p) => p.split('/').pop());
  const links = [...html.matchAll(/<link rel="apple-touch-startup-image" href="\/liftbook\/splash\/([^"]+)" media="([^"]+)"/g)];

  it('Opening from the home screen: portrait iPhone sizes have a startup image', () => {
    expect(links.length).toBeGreaterThanOrEqual(11);
    expect(html).toContain('(device-width: 393px) and (device-height: 852px) and (-webkit-device-pixel-ratio: 3)');
  });

  it('every startup image exists and has CSS size × ratio pixels', () => {
    for (const [, file, media] of links) {
      const m = /\(device-width: (\d+)px\) and \(device-height: (\d+)px\) and \(-webkit-device-pixel-ratio: (\d)\) and \(orientation: portrait\)/.exec(media!);
      expect(m, media).not.toBeNull();
      const [, w, h, r] = m!.map(Number);
      expect(file).toBe(`splash-${w! * r!}x${h! * r!}.png`);
      expect(files).toContain(file);
    }
  });
});
