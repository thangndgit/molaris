#!/usr/bin/env node
/**
 * Reports gzip sizes for dist bundles. Fails CI when the full IIFE grows >10%
 * vs the committed baseline without a changeset note (Phase 5 wires Changesets).
 *
 * Phase 2: baseline is created when missing; growth gate applies afterward.
 */
import { gzipSync } from 'node:zlib';
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const baselinePath = resolve(root, 'scripts/size-baseline.json');
const targets = [
  { id: 'molaris.js', path: 'dist/molaris.js' },
  { id: 'esm/index.js', path: 'dist/esm/index.js' },
];

function gzipSize(buf) {
  return gzipSync(buf).byteLength;
}

function hasChangesetNote() {
  const dir = resolve(root, '.changeset');
  if (!existsSync(dir)) return false;
  return readdirSync(dir).some((f) => f.endsWith('.md') && f !== 'README.md');
}

const report = {};
for (const t of targets) {
  const abs = resolve(root, t.path);
  if (!existsSync(abs)) {
    console.error(`[size] missing ${t.path} — run build:lib first`);
    process.exit(1);
  }
  const raw = readFileSync(abs);
  report[t.id] = { bytes: raw.byteLength, gzip: gzipSize(raw) };
  console.log(`[size] ${t.id}: ${report[t.id].bytes} B raw / ${report[t.id].gzip} B gzip`);
}

if (!existsSync(baselinePath)) {
  writeFileSync(baselinePath, `${JSON.stringify(report, null, 2)}\n`);
  console.log('[size] wrote initial baseline scripts/size-baseline.json');
  process.exit(0);
}

const baseline = JSON.parse(readFileSync(baselinePath, 'utf8'));
const fullId = 'molaris.js';
const prev = baseline[fullId]?.gzip;
const next = report[fullId]?.gzip;
if (typeof prev === 'number' && typeof next === 'number' && prev > 0) {
  const growth = (next - prev) / prev;
  if (growth > 0.1) {
    if (!hasChangesetNote()) {
      console.error(
        `[size] ${fullId} gzip grew ${(growth * 100).toFixed(1)}% (${prev} → ${next}) without a changeset note`,
      );
      process.exit(1);
    }
    console.warn(
      `[size] ${fullId} gzip grew ${(growth * 100).toFixed(1)}% but a changeset note is present`,
    );
  }
}

writeFileSync(baselinePath, `${JSON.stringify(report, null, 2)}\n`);
