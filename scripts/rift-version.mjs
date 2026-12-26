import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/**
 * The Rift version these docs describe. astro.config.mjs exposes it to components as
 * `__RIFT_VERSION__`. Keep it out of generated files, or every new commit in Rift changes them all.
 */
export function riftVersion() {
  if (process.env.RIFT_REF) return process.env.RIFT_REF;
  const riftRoot = process.env.RIFT_ROOT ? path.resolve(process.env.RIFT_ROOT) : path.resolve(docsRoot, '..');
  try {
    return execFileSync('git', ['-C', riftRoot, 'describe', '--tags', '--always'], {
      encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
}
