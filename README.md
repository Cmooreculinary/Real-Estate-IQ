# Expansion IQ

Expansion IQ is Blue Collar Apps Co.'s food-service real-estate intelligence application. It combines market comparisons, concept modeling, expansion sequencing, workstream tracking, and Gemini-backed export analysis in one full-stack React application.

## Application stack

- React 19, TypeScript, and Vite
- Express server with same-origin API routes
- Gemini API through the server-side `@google/genai` SDK
- D3, Recharts, Motion, and Lucide React

## Local development

Prerequisites: Node.js and npm.

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Set `GEMINI_API_KEY` in `.env.local` before using Expert Analysis or Expert Chat. Never commit the key.

The application runs at `http://localhost:3000`.

## Validation

```bash
npm run lint
npm run build
npm start
```

## Render deployment

- Build command: `npm ci && npm run build`
- Start command: `npm start`
- Required environment variable: `GEMINI_API_KEY`

The server honors Render's `PORT` environment variable and serves the compiled frontend and API routes from the same process.
