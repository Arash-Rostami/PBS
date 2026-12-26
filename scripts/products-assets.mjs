import { readFile, writeFile, rm } from 'node:fs/promises';
import postcss from 'postcss';
import tailwind from '@tailwindcss/postcss';
import { build } from 'rolldown';

const V3 = {
  'slate-50': '#f8fafc', 'slate-100': '#f1f5f9', 'slate-200': '#e2e8f0', 'slate-300': '#cbd5e1', 'slate-400': '#94a3b8',
  'slate-500': '#64748b', 'slate-600': '#475569', 'slate-700': '#334155', 'slate-800': '#1e293b', 'slate-900': '#0f172a',
  'red-100': '#fee2e2', 'red-400': '#f87171', 'red-600': '#dc2626', 'amber-300': '#fcd34d', 'emerald-300': '#6ee7b7', 'rose-300': '#fda4af',
};

for (const id of ['dataterra', 'porterra', 'winterra']) {
  const html = await readFile(`public/products/${id}.html`, 'utf8');
  const config = html.match(/<script type="application\/tailwind-config">\s*tailwind\.config =([\s\S]*?)<\/script>/)[1];
  const { colors, fontFamily } = new Function(`return ${config}`)().theme.extend;
  const vars = [
    ...Object.entries({ ...V3, ...colors }).map(([name, value]) => `--color-${name}: ${value};`),
    ...Object.entries(fontFamily).map(([name, list]) => `--font-${name}: ${list.join(', ')};`),
    '--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05);', '--blur-sm: 4px;', '--radius-sm: 0.125rem;',
  ];
  const input = `@import "tailwindcss/theme.css";
@import "tailwindcss/preflight.css";
@import "./products-compat.css";
@import "tailwindcss/utilities.css" source(none);
@source "../public/products/${id}.html";
@source "../public/products/${id}/*.js";
@theme { ${vars.join(' ')} }`;
  const { css } = await postcss([tailwind({ optimize: { minify: true } })]).process(input, { from: 'scripts/products.css' });
  await writeFile(`public/products/shared/${id}.css`, css.replaceAll('(in oklab', '(in srgb').replaceAll(' in oklab', '').replaceAll('calc(infinity*1px)', '9999px'));
}

await writeFile('scripts/react-entry.mjs', `import React from 'react';\nexport { createRoot } from 'react-dom/client';\nexport default React;\n`);
await build({
  input: 'scripts/react-entry.mjs',
  transform: { define: { 'process.env.NODE_ENV': '"production"' } },
  output: { file: 'public/vendor/react.js', format: 'esm', minify: true },
});
await rm('scripts/react-entry.mjs');
