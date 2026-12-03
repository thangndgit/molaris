#!/usr/bin/env node
/**
 * Smoke-check the built IIFE: literals are minified, and evaluating the bundle
 * registers core custom elements (Playwright Chromium).
 */
import { readFileSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const iifePath = resolve(root, 'dist/molaris.js');

if (!existsSync(iifePath)) {
  console.error('[dist-smoke] missing dist/molaris.js — run build:lib first');
  process.exit(1);
}

const code = readFileSync(iifePath, 'utf8');
if (code.includes('\n  :host {') || code.includes('\n    display:')) {
  console.error('[dist-smoke] dist still has indented CSS/HTML template padding');
  process.exit(1);
}
if (code.length < 50_000) {
  console.error('[dist-smoke] dist/molaris.js unexpectedly small');
  process.exit(1);
}

const channel = process.env.MOLARIS_TEST_CHANNEL;
const browser = await chromium.launch(channel ? { channel } : undefined);
const page = await browser.newPage();
await page.setContent('<!doctype html><html><body></body></html>');
await page.addScriptTag({ content: code });
const tags = await page.evaluate(`
  ['m-banner', 'm-checkbox', 'm-color-field', 'm-search-field'].map((t) => [
    t,
    Boolean(customElements.get(t)),
  ])
`);

await browser.close();

const missing = tags.filter(([, ok]) => !ok).map(([t]) => t);
if (missing.length) {
  console.error('[dist-smoke] missing custom elements:', missing.join(', '));
  process.exit(1);
}

console.log('[dist-smoke] ok — minified literals +', tags.map(([t]) => t).join(', '));
