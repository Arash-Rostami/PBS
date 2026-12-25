---
name: next-architecture
description: Next.js 16 App Router architecture for PBS. Use when adding a page, route, service, component, or deciding where code lives. Not a React SPA skill. Generic community Next.js advice yields to AGENTS.md.
---

PBS is Next.js 16 App Router, plain JavaScript, Tailwind CSS 4 (`@import "tailwindcss"` already in `src/styles/globals.css`). Read `AGENTS.md` first. Check resolved versions in `package-lock.json` before using a version-sensitive API. Never upgrade, downgrade, or add a dependency as cleanup.

## Where code lives

1. One page: `src/app/page.js` mounts `App`. Views switch inside `src/App.jsx`. Do not add `app/` routes for views, and do not add `features/`, `lib/server/`, or a types folder.
2. API routes stay thin. `src/app/api/*/route.js` parses, rejects a bad body, and calls `src/services/`. That services folder is the data layer. Do not add Server Actions, `proxy.ts`, `middleware.ts`, or `import 'server-only'` unless the task asks for them.
3. `"use client"` stays at the top of `App.jsx` only. Do not split islands. This repo chose one client root on purpose.
4. Client code never imports `src/services/` or `@google/genai`. Server code never imports a view. Pass only the fields the client needs. Never pass the Gemini client, env, or a raw third-party object into a component.
5. `window`, `document`, `navigator`, `localStorage`, and `performance` are render-unsafe. Touch them inside `useEffect`, or guard with `typeof x !== "undefined"`. No side effects during render.
6. A server function calls `src/services/` directly. It does not HTTP-call this app's own `/api/*` routes.
7. Independent server work runs together (`Promise.all`). Await in sequence only when the next call needs the previous result.
8. Theming stays CSS variables on `data-color-theme` in `src/styles/globals.css`, plus an entry in `src/data/colorThemes.js`. Tailwind v4 only: no `@tailwind` v3 directives, no `tailwind.config.js`, no `bg-${color}` class strings. Use a full static class or an existing `--theme-*` variable.
9. No new dependency for a one-off. No Zod, Playwright, Jest, Redis, or OpenTelemetry unless asked. Vitest and Testing Library are already installed.
10. No code comments. If absolutely essential, one line only.
11. Cardinal: one source of truth for the whole app. Reuse existing components. Nothing is repeated. Code, once written, is refactored severely, not mildly, and kept performant. A second copy is a defect.

## Boundaries that are not in this app

Do not invent auth, tenants, a database, uploads, or webhooks. If a task adds one, validate on the server, keep secrets out of the client, and scope any cache to that user. Until then, those checks are not applicable.
