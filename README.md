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

## Learn More

- Architecture guide for agents & contributors: [AGENTS.md](AGENTS.md)

