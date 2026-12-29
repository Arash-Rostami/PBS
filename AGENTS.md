<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

# PBS agent guide

Guide for AI agents and developers working in this repository. Read this before making changes.

## What this project is

PBS is the customer-facing web experience of **Persol Business Solutions** (persolbs.com) — a futuristic, terminal-style single-page portal with an embedded AI assistant. Persian-first (RTL), with English mode. All plain JavaScript.

## Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 16 (App Router, Turbopack) |
| UI | React 19, Tailwind CSS 4, lucide-react, Motion, Recharts |
| AI | OpenAI-compatible endpoint from `.env.local` (server-side only) |
| Language | Plain JS (`.js` / `.jsx`) — no TypeScript anywhere |

## Map — where things live

```
src/
├── app/                      # Next.js App Router — the only place with routes
│   ├── layout.js             # Root layout: lang=fa dir=rtl, fonts, metadata
│   ├── page.js               # Mounts the SPA (<App />)
│   └── api/                  # Backend — one folder per endpoint
│       ├── chat/route.js         # POST  AI chat with short history (falls back to knowledge base)
│       ├── proposal/route.js     # POST  Lead: proposal, message or meeting booking
│       ├── booking/route.js      # GET   Taken meeting slots
│       ├── catalog/route.js      # POST  Catalog download
│       ├── admin/route.js        # Table reads behind ADMIN_KEY
│       └── system-info/route.js  # GET   Server telemetry
├── components/               # Reusable UI components (all client-side)
├── views/                    # Page-level views (HomeView, ContactView, …) —
│                             #   switched inside App.jsx, NOT by the router
├── data/                     # Static content: navigation, colorThemes,
│                             #   backgroundPatterns, persolContent, products
│   └── business.md           # Business decisions; the AI assistant reads it (record new ones here)
├── hooks/                    # Shared hooks (useAnimatedPresence, useEscapeKey, useLeadForm, usePreference: saved only when the user chooses)
├── lang/                     # All fa/en text (fa.json, en.json) and blog articles (articles.*.json)
├── lib/                      # Shared helpers: lang (t, digits), option (contacts, holidays), ui (buttons), validation
├── services/                 # Server-side logic used by app/api routes
│   ├── ChatService.js        # AI call + Persian fallback answers
│   ├── SeoService.js         # Metadata, structured data, sitemap, robots, manifest, llms.txt
│   ├── RequestService.js     # JSON body parsing, size limit and rate limit for POST routes
│   ├── AdminService.js       # ADMIN_KEY check and table reads for /?admin
│   ├── ContactService.js     # Lead validation and saving
│   ├── MailService.js        # Email alert for new leads (nodemailer, MAIL_* env)
│   ├── DatabaseService.js    # SQLite access for the app (storage/pbs.db)
│   └── TelemetryService.js   # OS metrics + cached geo lookup
└── styles/globals.css        # Global styles + theme variables ([data-color-theme], light/dark)
```

## Architecture rules

1. **The router has exactly one page.** Navigation between "views" is state inside `src/App.jsx` (animated, terminal-style). Do not add routes under `app/` for views.
2. **API routes stay thin.** Business logic goes in `src/services/`. A route file only parses the request and delegates.
3. **Browser APIs are render-unsafe.** Next prerenders `/` on the server. Any `window`/`document`/`navigator`/`performance` access must live inside `useEffect` or be guarded with `typeof x !== "undefined"` (see SystemResourceMonitor.jsx for the pattern).
4. **`"use client"` lives at the top of App.jsx only** — it marks the client boundary; everything it imports is client code automatically.
5. **No relative imports crossing app/api ↔ client code.** API routes import from `../services` (relative — the `@/` alias is not used here); client code never imports API routes.
6. **Theming is CSS-variable driven** — `data-color-theme` attribute + `[data-color-theme="…"]` blocks in globals.css. New themes: add the CSS block + entry in `data/colorThemes.js`.
7. **Plain JS only.** Never add TypeScript, tsconfig, or type syntax.
8. **No code comments.** If absolutely essential, one line only.
9. **One source of truth.** Reuse existing components. Nothing is repeated. Code, once written, is refactored severely, not mildly, and kept performant.

## Shared pieces (use these, do not restyle)

| Need | Use |
|---|---|
| Main buttons | `PRIMARY_BUTTON`, `SMALL_BUTTON`, `SUBMIT`, `COMPACT_BUTTON`, `SEND_BUTTON` in `lib/ui.js` |
| Dark buttons | `SECONDARY_BUTTON`, `GHOST_BUTTON` in `lib/ui.js` |
| Selected / idle toggle | `SELECTED` with `TAB_IDLE` or `CHOICE_IDLE` |
| Dialog panel | `MODAL_PANEL` |
| Proposal + contact pair | `CtaButtons`, `CtaBand` |
| Tick-list line | `CheckItem` |
| Card top line and hover | `CardLine`, `CARD_HOVER`; showcase grids use `CARD_SHEEN`, sequence/technical grids `CARD_SCAN` (both in `lib/ui.js`) |
| Slide headline | `SlideHero` (its h1 decodes on hover via `DecodeTitle`) |
| Live status dot | `StatusLed`, only next to live data (clock) |
| Automatic polish | scroll progress line in `SlideCarousel`, ticker pause on hover/focus (`.edge-ticker`), AI thinking caret (`.ai-caret`) |
| Tabs inside a slide | `IconTabs`, `TabPanels`, `Panels` |
| Scrolling strip | `Ticker`, `FeatureTicker` |
| Phone, email, LinkedIn | `CONTACT`, `LINKEDIN_URL` in `lib/option.js` |
| Days without meetings | `isDayOff` (Thursday, Friday, fixed solar holidays) |
| Note under a form | `PrivacyNote` |
| Short confirmation | `notify(text)` from `lib/toast.js`, shown by `Toaster` |
| Sliding selected highlight | `Glide` inside a `relative` group whose chosen item has `aria-pressed` or `aria-current` |

Corners are `rounded-lg`. Glows use `rgba(var(--theme-glow-rgb),…)`, never fixed white.

## Blog

An article is an entry in `BLOG_POSTS` (newest first), its title and summary under `content.posts`, its text in both `articles.*.json` (sections start with `#### `), and its drawings in `components/ArticleArt.jsx`.

## Commands

```bash
npm run dev      # dev server  → http://localhost:3000
npm run build    # production build (also validates everything compiles)
npm start        # serve the production build
npm run check    # server health: settings, data folder, database, backup, home page, mail, AI
npm test         # full suite (routes, services, data, components, views, App)
npm run clean    # rm -rf .next
```

## Testing

- Vitest + React Testing Library, jsdom environment — config in `vitest.config.mjs`, mocks in `tests/setup.js` (ResizeObserver, requestAnimationFrame, matchMedia, fetch stub).
- Tests mirror the structure: `tests/api/`, `tests/services/`, `tests/data/`, `tests/components/`.
- Smoke tests render each component/view with minimal props; the App test waits out the real boot sequence (~2s).
- Gotchas baked into tests: digits are localized to Persian in fa mode (۰۲۱), modals render nothing when closed (`isOpen` drives `useAnimatedPresence`), SlideCarousel shows only the active slide.
- When adding an API route: add a matching test in `tests/api/`. When adding a component: add a smoke render test in `tests/components/`.

## Data

Leads, chats and catalog request contacts (`npm run db:catalogs`) live in `storage/pbs.db` (better-sqlite3; override the folder with `DATA_DIR`). On the server `storage/` must be a permanent path, with one running instance. Read with `npm run db:leads` / `db:chats`, a daily copy is kept in `storage/backups/` (14 days); also run `npm run db:backup` and copy the file off the server. To restore a backup: stop the app, copy it over `pbs.db`, delete `pbs.db-wal` and `pbs.db-shm`, start. Set `ADMIN_KEY` to read all tables at `/?admin`. Product landing pages are static files in `public/products/`.

## Environment

`.env.local` (optional):

```
GEMINI_API_KEY="..."   # without it, /api/chat answers from the local knowledge base
GEMINI_MODEL="..."     # all three are needed, no built-in defaults
GEMINI_BASE_URL="..."  # OpenAI-compatible endpoint, e.g. .../v1
```

## Verification before you report done

1. `npm test` — all tests pass.
2. `npm run build` passes.
3. `npm start` → `/` returns 200, `POST /api/chat` with `{"message":"hi"}` returns a reply.
4. If you touched services or API routes, re-test the affected endpoint with curl.
