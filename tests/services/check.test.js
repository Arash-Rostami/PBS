// @vitest-environment node
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { describe, it, expect } from 'vitest';

const run = (env) => {
  const cwd = mkdtempSync(join(tmpdir(), 'pbs-check-'));
  const result = spawnSync(process.execPath, [resolve('scripts/check.mjs')], {
    cwd,
    env: { SystemRoot: process.env.SystemRoot, DATA_DIR: cwd, PORT: '1', ...env },
    encoding: 'utf8',
    timeout: 30000,
  });
  rmSync(cwd, { recursive: true, force: true });
  return result;
};

describe('server health check', () => {
  it('fails without the admin key and names what is missing', () => {
    const { stdout, status } = run({});
    expect(status).toBe(1);
    expect(stdout).toContain('admin panel: missing ADMIN_KEY');
    expect(stdout).toContain('data folder writable');
  });

  it('passes with the key set and never prints a secret', () => {
    const { stdout, status } = run({ ADMIN_KEY: 'top-secret-value' });
    expect(status).toBe(0);
    expect(stdout).not.toContain('top-secret-value');
  });
});
