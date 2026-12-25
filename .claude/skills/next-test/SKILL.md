---
name: next-test
description: Test PBS Next.js routes and services for security and performance. Use when adding or changing an API route, service, or a check that a secret or slow call cannot leak. Uses the Vitest setup already in the repo.
---

Vitest 4 and Testing Library are already installed. Config is `vitest.config.mjs` (`environment: jsdom`, `tests/setup.js`, `globals: true`). Do not add Playwright, Jest, `user-event`, or a matcher package. Do not copy Jest APIs (`jest.fn`, `jest.mock`). Use `vi` only if the file already imports it; globals are on, so `describe` / `it` / `expect` need no import.

Vitest does not run the App Router. Do not mount `page.js` or an async Server Component and call that a route test. Call the route function or the service. A passing unit file is not proof that `next build` or hydration worked. Say so.

## Where tests go

- `tests/api/` for `src/app/api/*/route.js`
- `tests/services/` for `src/services/`
- `tests/data/` for static content
- `tests/components/` for client render only

One file per area. Assert what would break the product or leak a secret. Query UI by role or label, not by class or component state. No snapshots. No `setTimeout` sleeps. `tests/setup.js` already stubs `ResizeObserver`, `requestAnimationFrame`, `matchMedia`, and `fetch`. Reuse it.

## Required when a route or service changed

- Missing body returns 400 and does not call the AI endpoint.
- Oversized text is rejected before any outbound call.
- Response JSON never contains `GEMINI_API_KEY`, `process.env`, a stack, or a filesystem path.
- `GET /api/system-info` JSON has no key, env dump, or absolute path.
- With no `GEMINI_API_KEY`, chat answers from the local fallback and makes no outbound call.
- User text is not returned as HTML.

A component test checks the visible result (error text, disabled control), not hook counts. Mock `next/navigation` only if that component already uses it, and only that hook.

## How to run

Run only the file the change touched:

```bash
npx vitest run tests/api/routes.test.js
```

Swap the path. Do not run the whole suite as a habit. Report the command and Passed, Failed, or Not run. Never claim a check passed if it did not run.

No code comments. If absolutely essential, one line only.
No duplication. A check that already lives in a service or in `tests/setup.js` is not copied into another test.
