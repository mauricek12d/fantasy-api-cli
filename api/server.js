import express from "express";
import { fetchTeamWeekStats } from "../src/providers/espn.js";
import { calcFantasyPoints } from "../src/scoring.js";

const app = express();
const PORT = process.env.PORT || 3000;

app.get("/health", (_, res) => res.json({ ok: true }));

app.get("/teams/:team/top", async (req, res) => {
  try {
    const { team: teamQuery } = req.params;
    const { season = 2024, week = 1, limit = 5, scoring = "ppr" } = req.query;

    const { team, rows } = await fetchTeamWeekStats({ teamQuery, season, week });

    const withPoints = rows.map(r => ({ ...r, fantasy_points: calcFantasyPoints(r, scoring) }))
                           .sort((a,b) => b.fantasy_points - a.fantasy_points);

    const top = withPoints.slice(0, Number(limit)).map(r => ({
      player: r.player, position: r.position, team: r.team,
      season: r.season, week: r.week, fantasy_points: r.fantasy_points,
      line: {
        pass: { yds: +r.pass_yds, td: +r.pass_td, int: +r.ints },
        rush: { yds: +r.rush_yds, td: +r.rush_td },
        rec:  { yds: +r.rec_yds,  td: +r.rec_td,  rec: +r.receptions }
      }
    }));

    res.json({ team: team.abbr, season: Number(season), week: Number(week), scoring, count: top.length, results: top });
  } catch (err) {
    res.status(500).json({ error: err?.message || "Unable to fetch stats. Check team and week." });
  }
});

app.listen(PORT, () => console.log(`API listening on http://localhost:${PORT}`));
