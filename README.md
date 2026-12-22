# Darsbar · v0.2.0

A Persian RTL landing page built with Next.js App Router, React, strict TypeScript and Tailwind CSS. Use Node.js 24 and npm on Linux. No credentials or external services are needed.

## Local development

Run `npm ci`, then `npm run dev`. Open http://localhost:3000/. Edit `src/app/page.tsx` to change the page. The npm scripts disable Next.js telemetry.

## Production check

Run `npm run typecheck`, then `npm run build` and `npm start -- --hostname 127.0.0.1`. Visit the same URL and stop the server with Ctrl+C. This checks local Node startup only.

See [architecture](ARCHITECTURE.md) and [decisions](docs/agents.md/Decisions.md). The static v0.1.0 demo remains in the archive at `eae007c426d3fff111a31d1854a1d50abb530683`.
