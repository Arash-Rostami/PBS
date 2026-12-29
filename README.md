# PBS — Persol Business Solutions

The customer-facing web portal of [Persol Business Solutions](https://persolbs.com/) — a futuristic, terminal-style single-page experience with an embedded AI assistant. Persian-first (RTL) with an English mode.

## Tech Stack

- **Next.js 16** (App Router) · **React 19**
- **Tailwind CSS 4** · **Motion** · **Recharts** · **lucide-react**
- **OpenAI-compatible AI endpoint** for the AI assistant (server-side, with a local knowledge-base fallback)
- Plain JavaScript — no TypeScript

## Getting Started

**Prerequisites:** Node.js 20+

```bash
# 1. Install dependencies
npm install

# 2. (Optional) add your AI key, model and endpoint
cp .env.example .env.local   # then fill in all three values

# 3. Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Without all three values, the AI assistant automatically answers from a built-in Persian knowledge base.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Create an optimized production build |
| `npm start` | Serve the production build |
| `npm run check` | Server health: settings, data, backup, home page, mail, AI |
| `npm test` | Run the test suite (Vitest + React Testing Library) |
| `npm run test:watch` | Re-run tests on file changes |
| `npm run clean` | Remove the `.next` build output |

## Testing

The suite covers the API routes, services, data modules, every component and view, and the App boot flow:

```bash
npm test
```

## Project Structure

```
src/
├── app/          # Routes & API — layout.js, page.js, globals.css, api/
├── components/   # Reusable UI components
├── views/        # Page-level views (switched inside App.jsx)
├── data/         # Content, themes, navigation
├── hooks/        # Custom React hooks
├── lang/         # Persian and English text, blog articles
├── lib/          # Shared helpers and styles
├── services/     # Server-side logic (chat, leads, SEO, database)
└── styles/       # Global styles & theme variables
```

## API Endpoints

| Method | Route | Description |
|---|---|---|
| POST | `/api/chat` | AI assistant chat (AI + fallback) |
| POST | `/api/proposal` | Register a proposal, message or meeting booking |
| GET | `/api/booking` | Taken meeting slots |
| POST | `/api/catalog` | Send catalog download link |
| GET | `/api/system-info` | Non-sensitive server telemetry |

## Deploy (Chabokan)

- Service: Chabokan "next" (managed; it installs, builds and runs `next start`). 1 CPU, 2 GB RAM, 5 GB disk, one instance. Do not set `output: 'standalone'`.
- Before the first deploy, add `storage` as a permanent path (مسیر دائمی): it holds the database and backups.
- Set in the dashboard, never in files: `ADMIN_KEY`, `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_BASE_URL`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`. Saving them can recreate the container.
- Deploy: `chabok deploy`, then `chabok service restart -s <service>` and `chabok service logs -s <service>`. If the first restart builds an empty default app, restart once more.
- Check in the container: `cd /app && npm run check`.
- Caching and gzip need no web server: `next.config.mjs` caches videos, images, fonts and `public/vendor` for a day; built assets for a year.
- Install shows `410 Gone`: retry, or `npm ci --registry=https://registry.npmjs.org`. The terminal blocks `free` and `df`; use the panel graphs.

## Learn More

- Architecture guide for agents & contributors: [AGENTS.md](AGENTS.md)

