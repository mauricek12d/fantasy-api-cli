# Fantasy API CLI (NFL) 🏈

A tiny **Express HTTP API** + **Node CLI** that fetches NFL box scores from public ESPN endpoints, normalizes player stats, and computes **fantasy points** (PPR or Standard). No API keys.

## Features
- HTTP API: `GET /teams/:team/top` (query by season/week, choose scoring)
- CLI: `ff top -t "KC" -s 2024 -w 1 -l 5 --scoring ppr`
- Scoring presets in `src/scoring.js`
- ESPN provider in `src/providers/espn.js`

## Quick start
```bash
npm install
npm run dev:api   # API on http://localhost:3000
npm run ff -- top -t KC -s 2024 -w 1 -l 5 --scoring ppr
# or:
curl "http://localhost:3000/teams/KC/top?season=2024&week=1&limit=5&scoring=ppr"

API

GET /health → { "ok": true }

GET /teams/:team/top?season=&week=&limit=&scoring=ppr|standard
api/server.js       # Express server
cli/ff.js           # CLI (commander)
src/scoring.js      # scoring rules
src/providers/espn.js
Notes

ESPN endpoints are unofficial and may change.

Add CORS if you call from a browser app. 
