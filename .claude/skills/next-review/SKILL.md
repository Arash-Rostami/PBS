---
name: next-review
description: Adversarial review of PBS Next.js changes for security and performance. Use before reporting done, and when the user asks for a review, audit, or security check.
---

Review the diff as if someone else wrote it. Call the route directly in your head, not only the button that triggers it. Report blockers. Park polish. Do not suggest a React SPA rewrite, TypeScript, a new folder tree, or a dependency.

A hidden control is not a security check. A passing build is not evidence the change is safe.

## Try to break it

- Logged-out or direct `POST`/`GET` to the route, with no UI.
- Missing body, empty string, oversized text, deeply nested JSON.
- User text that contains HTML, a path, or a URL.
- A second click or a retried request on an expensive call (Gemini).
- One failed panel or outbound call taking down the whole page.

If the change does not add auth, tenants, uploads, or a database, do not file findings for their absence.

## Security — fail these, do not assume them

- `GEMINI_API_KEY` is read only in `src/services/ChatService.js`. It never appears in a client file, a `NEXT_PUBLIC_` name, a response, a log, a test fixture, or `system-info`.
- `GET /api/system-info` stays non-sensitive: no env, no filesystem paths, no keys.
- Every POST (`chat`, `proposal`, `catalog`) rejects a missing body and an oversized body before any outbound call. A GET does not mutate.
- User text never reaches `fs`, `child_process`, a shell, or `dangerouslySetInnerHTML`. Model text is text, not HTML.
- A user-supplied URL, if one is fetched, is allowlisted. No loopback, link-local, or metadata host.
- Module scope may hold the lazy Gemini client. It may not hold one user's message, reply, or headers.
- A shared cache (telemetry geo lookup or any new cache) holds only data that is safe for every visitor. No cookie, no message, no key in that entry.
- Error JSON tells the user what to fix. It does not include a stack, env, or the upstream body.
- The diff adds no secret, no `.env` value, and no debug log of a request body.

## Performance — fail these

- A waterfall: two independent awaits in sequence.
- Heavy work left inside a route file instead of `src/services/`.
- `@google/genai`, `recharts`, or `motion` imported from a route, `layout.js`, or a new client island. The client root stays `App.jsx`.
- A fetch during render, or the server calling its own `/api/*` over HTTP.
- An unbounded list, log, or Gemini prompt.
- A new dependency or a dynamic Tailwind class (`bg-${x}`) that will not exist in the built CSS.

Do not claim Core Web Vitals, bundle size, or a speedup you did not measure. Say "not measured".

## Report

One of: clean, or blockers.

For each blocker: file, what input breaks it, what the user would see, the smallest fix. No severity theatre. No "fully secure".

No code comments. If absolutely essential, one line only.
Cardinal: one source of truth. A new component that copies an existing one is a blocker. A mild tidy is a blocker. Shared home, copy deleted, and the result stays fast.
