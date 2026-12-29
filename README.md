# Underpage *(RoastWebAI v2)*

**X-ray your web page.** Underpage is an AI-powered website audit tool that inspects live page HTML using `cheerio` and generates structured, evidence-grounded critiques across **UI/UX**, **SEO**, **clarity**, **performance**, and **mobile friendliness**, complete with animated score cards, scan history, and copy-paste fixes.

## Tech Stack
- **Frontend (`RoastWeb/`):** React 19, Vite 7, Tailwind CSS v4, React Router 7, Framer Motion, React Circular Progressbar, React Icons
- **Backend (`WebServer/`):** Node.js, Express 5, `cheerio` (HTML evidence parsing), `express-rate-limit`, `cors`, `dotenv`
- **AI Inference:** `meta-llama/llama-3.1-8b-instruct` via Hugging Face Router (`router.huggingface.co`)

## Key Features
- **Evidence-Grounded Audits (`/api/roast`):** Evaluates real HTML parsed with `cheerio` instead of relying on URL strings alone.
- **Structured Scoring & Fixes:** Breaks feedback down across UI/UX, SEO, clarity, performance, and mobile friendliness with actionable, copy-paste recommendations.
- **Modern UI & Scan History:** Animated score cards, results dashboard (`/result`), and client-side scan history.
- **Built-in API Protection:** Rate limited via `express-rate-limit` (10 requests per 15 minutes), `10kb` JSON request body cap (`express.json({ limit: '10kb' })`), and configurable CORS (defaults to `http://localhost:5173`).

## Project Structure
```text
Underpage/
├── RoastWeb/    # React 19 + Vite + Tailwind CSS v4 frontend
├── WebServer/   # Express 5 API server (`server.js`, `/api/roast`, cheerio)
├── LICENSE      # MIT License
└── README.md
```

## Local Setup

### 1. Backend (`WebServer/`)
```bash
cd WebServer
npm install
cp .env.example ../.env
npm run dev
```
By default, the Express server runs on `PORT` or `3000` and allows CORS from `http://localhost:5173`.

### 2. Frontend (`RoastWeb/`)
```bash
cd RoastWeb
npm install
npm run dev
```

## Environment Variables
Create a `.env` file at the repo root (or copy `WebServer/.env.example`):
- `PORT` — Backend port (defaults to `3000`)
- `HF_API_KEY` — Hugging Face API key for LLM inference
- Add any additional variables referenced in `WebServer/.env.example` (note: `mongoose` is still present in `WebServer/package.json`, though `server.js` currently mounts only `/api/roast`).

## License
MIT
