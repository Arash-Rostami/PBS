// @vitest-environment node
import { readFileSync, readdirSync } from 'node:fs';
import { builtinModules } from 'node:module';
import { describe, it, expect } from 'vitest';

const read = (path) => readFileSync(path, 'utf8');
const { dependencies, devDependencies } = JSON.parse(read('package.json'));
const declared = { ...dependencies, ...devDependencies };

describe('project scripts', () => {
  it('only import packages that package.json lists', () => {
    const missing = readdirSync('scripts').flatMap((file) => [...read(`scripts/${file}`).matchAll(/(?:\bfrom\s+|^@?import\s+)["']([^"'./][^"']*)["']/gm)]
      .map(([, spec]) => spec.split('/').slice(0, spec.startsWith('@') ? 2 : 1).join('/'))
      .filter((name) => !name.startsWith('node:') && !builtinModules.includes(name) && !declared[name])
      .map((name) => `${file}: ${name}`));
    expect(missing).toEqual([]);
  });
});
