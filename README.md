cat > README.md <<'EOF'
# Fantasy API CLI (NFL) 🏈

A tiny **Express HTTP API** + **Node CLI** that fetches NFL box scores from public ESPN endpoints, normalizes player stats, and computes **fantasy points** (PPR or Standard). Zero API keys required.

![node >=18](https://img.shields.io/badge/node-%3E%3D18-brightgreen)
![express](https://img.shields.io/badge/server-express-blue)
![cli-commander](https://img.shields.io/badge/cli-commander-ff7f50)

---

## Features
- **HTTP API**: `GET /teams/:team/top` returns top scorers for a team by week.
- **CLI**: `ff top --team "KC" --season 2024 --week 1 --limit 5 --scoring ppr`.
- **Scoring presets**: PPR and Standard in one place (`src/scoring.js`).
- **Provider**: ESPN JSON (team lookup, events by week, game summaries).
- **No API key** required. ES modules throughout.

---

## Project structure
fantasy-api-cli/
├─ api/
│ └─ server.js # Express server (HTTP API)
├─ cli/
│ └─ ff.js # Node CLI (commander)
├─ src/
│ ├─ scoring.js # PPR/Standard fantasy scoring
│ └─ providers/
│ └─ espn.js # ESPN provider (public JSON)
├─ package.json
└─ .gitignore


---

## Quick start

```bash
# 0) prerequisites
node -v   # >= 18
npm -v

# 1) install deps
npm install

# 2) dev server (auto-restart with nodemon)
npm run dev:api
# API listening on http://localhost:3000

# 3) in a second terminal, run the CLI
npm run ff -- top -t KC -s 2024 -w 1 -l 5 --scoring ppr

# or hit the API directly:
curl "http://localhost:3000/teams/KC/top?season=2024&week=1&limit=5&scoring=ppr"

{
  "dev:api": "nodemon api/server.js",
  "api": "node api/server.js",
  "ff": "node cli/ff.js"
}

API
GET /health

Returns { "ok": true }.

GET /teams/:team/top

Query params:

season (number, default 2024)

week (number, default 1)

limit (number, default 5)

scoring (ppr | standard, default ppr)

Example
/teams/KC/top?season=2024&week=1&limit=5&scoring=ppr

Response:
{
  "team": "KC",
  "season": 2024,
  "week": 1,
  "scoring": "ppr",
  "count": 5,
  "results": [
    {
      "player": "Patrick Mahomes",
      "position": "QB",
      "team": "KC",
      "season": 2024,
      "week": 1,
      "fantasy_points": 25.40,
      "line": {
        "pass": { "yds": 291, "td": 1, "int": 1 },
        "rush": { "yds": 3, "td": 0 },
        "rec":  { "yds": 2, "td": 0, "rec": 1 }
      }
    }
  ]
}

CLI
Install & run

Local:
# already in package.json
npm run ff -- top -t "Buffalo Bills" -s 2024 -w 1 -l 5 --scoring ppr

Flags:

-t, --team <team>: team abbr or name (e.g., KC, "Kansas City Chiefs") required

-s, --season <season>: default 2024

-w, --week <week>: default 1

-l, --limit <n>: default 5

--scoring <preset>: ppr | standard (default ppr)

--api <url>: base URL (default http://localhost:3000)

Scoring:

Defined in src/scoring.js.

Standard

Pass Yds: 1 / 25

Pass TD: 4

INT: –2

Rush/Rec Yds: 1 / 10

Rush/Rec TD: 6

Reception: 0

PPR

Same as Standard, plus +1 per reception

Notes & caveats:

ESPN JSON endpoints are unofficial and may change.

Some game summaries omit explicit positions for athletes; you can infer positions from the stat line if desired.

For browser apps, add CORS middleware (not needed for CLI).

Roadmap

--position filter (e.g., only WR)

Season-to-date aggregation (--week all)

Pretty CLI tables (cli-table3)

Response caching

Unit tests for scoring & normalization

License

MIT © 2025