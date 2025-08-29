#!/usr/bin/env node
import { Command } from "commander";
import axios from "axios";

const program = new Command();
program.name("ff").description("Fantasy Football CLI — top performers by team").version("1.0.0");

program.command("top")
  .description("Show top performers for a team in a given season/week")
  .requiredOption("-t, --team <team>", "Team (abbr or name), e.g. KC or 'Kansas City Chiefs'")
  .option("-s, --season <season>", "Season", "2024")
  .option("-w, --week <week>", "Week number", "1")
  .option("-l, --limit <n>", "Number of players to show", "5")
  .option("--scoring <preset>", "Scoring: ppr | standard", "ppr")
  .option("--api <url>", "API base URL", "http://localhost:3000")
  .action(async ({ team, season, week, limit, scoring, api }) => {
    try {
      const url = `${api}/teams/${encodeURIComponent(team)}/top`;
      const { data } = await axios.get(url, { params: { season, week, limit, scoring } });
      const rows = data?.results || [];

      if (!rows.length) {
        console.log("No results. Try a different week/season or check team spelling.");
        process.exit(0);
      }

      console.log(`\nTop performers for ${team} — Season ${season}, Week ${week} (${scoring.toUpperCase()})`);
      console.log("=".repeat(72));

      rows.forEach((r, i) => {
        const p = r.line?.pass || {}, ru = r.line?.rush || {}, re = r.line?.rec || {};
        const parts = [
          `Pass: ${p.yds||0}y / ${p.td||0}TD / ${p.int||0}INT`,
          `Rush: ${ru.yds||0}y / ${ru.td||0}TD`,
          `Rec: ${re.yds||0}y / ${re.td||0}TD / ${re.rec||0}rec`
        ];
        console.log(`${String(i+1).padStart(2," ")}. ${r.player} (${r.position})  FP: ${r.fantasy_points.toFixed(2)}  |  ${parts.join("  |  ")}`);
      });

      console.log();
    } catch (err) {
      console.error("Error:", err.response?.data?.error || err.message);
      process.exit(1);
    }
  });

program.parse();
