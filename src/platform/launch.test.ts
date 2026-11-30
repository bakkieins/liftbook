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
